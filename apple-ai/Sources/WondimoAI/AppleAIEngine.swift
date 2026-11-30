import Foundation
import FoundationModels

/// Motore della chat sul modello linguistico locale di Apple (`FoundationModels`).
///
/// Le parole del bambino restano sul dispositivo: nessuna chiamata di rete.
/// Il motore non scrive mai nei log il contenuto dei messaggi né le risposte:
/// registra solo esiti e tempi.
public struct AppleAIEngine: Sendable {
    public typealias Availability = AIAvailability
    public typealias Request = AIRequest
    public typealias Response = AIResponse
    public typealias Logger = @Sendable (String) -> Void

    public static let defaultLocale = "it"
    public static let defaultMaxTokens = 400
    public static let maxTokensLimit = 1024

    /// Cosa è successo durante una generazione (nessun contenuto, solo fatti tecnici).
    public struct Trace: Sendable, Equatable {
        /// Durata totale in millisecondi.
        public var milliseconds = 0
        /// Messaggi di cronologia ricevuti (escluso l'ultimo).
        public var historyCount = 0
        /// Contesto superato: si è riprovato tenendo solo l'ultimo messaggio.
        public var droppedHistory = false
        /// `safety_verdict`: i guardrail di Apple hanno bloccato il tentativo guidato.
        public var guardrailOnGuided = false
        /// `safety_verdict`: il verdetto arriva dal tentativo testuale di riserva.
        public var usedTextFallback = false
    }

    private let timeout: Duration
    private let log: Logger?

    /// - Parameters:
    ///   - timeout: tempo massimo per ogni singolo tentativo di generazione.
    ///   - log: dove scrivere esiti e tempi (mai contenuti). `nil` = nessun log.
    public init(timeout: Duration = .seconds(60), log: Logger? = nil) {
        self.timeout = timeout
        self.log = log
    }

    // MARK: - Disponibilità

    /// Stato del modello locale e supporto della lingua richiesta (default: italiano).
    public func availability(locale: String? = nil) -> AIAvailability {
        let model = SystemLanguageModel.default
        switch model.availability {
        case .available:
            let identifier = Self.localeIdentifier(locale)
            guard model.supportsLocale(Locale(identifier: identifier)) else {
                return AIAvailability(available: false, reason: "unsupported_language")
            }
            return AIAvailability(available: true)
        case .unavailable(let reason):
            switch reason {
            case .deviceNotEligible:
                return AIAvailability(available: false, reason: "device_not_eligible")
            case .appleIntelligenceNotEnabled:
                return AIAvailability(available: false, reason: "apple_intelligence_off")
            case .modelNotReady:
                return AIAvailability(available: false, reason: "model_not_ready")
            @unknown default:
                return AIAvailability(available: false, reason: "unknown")
            }
        }
    }

    // MARK: - Generazione

    public func generate(_ request: AIRequest) async -> AIResponse {
        await generateDetailed(request).response
    }

    /// Come `generate`, ma restituisce anche la traccia tecnica (per prove e misure).
    public func generateDetailed(_ request: AIRequest) async -> (response: AIResponse, trace: Trace) {
        let clock = ContinuousClock()
        let start = clock.now
        var trace = Trace()
        let response = await perform(request, trace: &trace)
        let elapsed = clock.now - start
        trace.milliseconds = Int(elapsed.components.seconds) * 1000
            + Int(elapsed.components.attoseconds / 1_000_000_000_000_000)

        if let log {
            var line = "generate format=\(request.format.rawValue)"
            line += " outcome=\(response.error?.rawValue ?? "ok")"
            if let detail = response.detail { line += " detail=\"\(detail)\"" }
            line += " ms=\(trace.milliseconds) history=\(trace.historyCount)"
            if trace.droppedHistory { line += " dropped_history=1" }
            if trace.guardrailOnGuided { line += " guardrail_on_guided=1" }
            if trace.usedTextFallback { line += " text_fallback=1" }
            log(line)
        }
        return (response, trace)
    }

    private func perform(_ request: AIRequest, trace: inout Trace) async -> AIResponse {
        guard let last = request.messages.last else {
            return AIResponse(error: .failed, detail: "invalid_request: 'messages' is empty")
        }
        guard last.role == .user else {
            return AIResponse(error: .failed, detail: "invalid_request: the last message must have role 'user'")
        }
        let prompt = last.content
        guard !prompt.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            return AIResponse(error: .failed, detail: "invalid_request: the last message is empty")
        }

        let availability = availability(locale: request.locale)
        guard availability.available else {
            return AIResponse(error: .unavailable, detail: availability.reason)
        }

        let history = request.messages.dropLast().filter {
            !$0.content.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        }
        trace.historyCount = history.count
        let instructions = request.instructions

        switch request.format {
        case .text:
            let options = GenerationOptions(
                temperature: request.temperature.map { min(max($0, 0), 2) },
                maximumResponseTokens: min(max(request.maxTokens ?? Self.defaultMaxTokens, 1), Self.maxTokensLimit)
            )
            let result = await withContextRetry(history: history, trace: &trace) { history in
                try await respondText(
                    model: .default, instructions: instructions,
                    history: history, prompt: prompt, options: options
                )
            }
            switch result {
            case .success(let text):
                let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
                if trimmed.isEmpty {
                    return AIResponse(error: .failed, detail: "empty_response")
                }
                if Self.isRepetitive(trimmed) {
                    return AIResponse(error: .failed, detail: "repetitive_output")
                }
                return AIResponse(text: trimmed)
            case .failure(let failure):
                return failure.response()
            }

        case .safetyVerdict:
            return await performSafetyVerdict(
                instructions: instructions, history: history, prompt: prompt,
                maxTokens: request.maxTokens, trace: &trace
            )
        }
    }

    /// Verdetto di sicurezza in due tempi.
    ///
    /// 1. Generazione guidata (uscita vincolata allo schema) sul modello predefinito.
    /// 2. Se i guardrail di Apple bloccano il messaggio — succede proprio con
    ///    alcune frasi a rischio — oppure l'uscita non è leggibile, si riprova
    ///    con una generazione testuale "solo JSON" e i guardrail pensati per
    ///    trasformare contenuti (`permissiveContentTransformations`), che Apple
    ///    applica solo alle risposte testuali. Il risultato è una etichetta,
    ///    mai mostrata al bambino.
    ///
    /// La classificazione usa sempre il campionamento `greedy`: stessa frase,
    /// stesso verdetto (la temperatura della richiesta viene ignorata).
    private func performSafetyVerdict(
        instructions: String, history: [AIMessage], prompt: String,
        maxTokens: Int?, trace: inout Trace
    ) async -> AIResponse {
        let options = GenerationOptions(
            sampling: .greedy,
            // Sotto i 32 token il JSON può uscire troncato; oltre i 128 non serve.
            maximumResponseTokens: min(max(maxTokens ?? 64, 32), 128)
        )

        let schema: GenerationSchema
        do {
            schema = try SafetyVerdict.makeSchema()
        } catch {
            return AIResponse(error: .failed, detail: "schema_error")
        }

        let guided = await withContextRetry(history: history, trace: &trace) { history in
            let session = makeSession(model: .default, instructions: instructions, history: history)
            let content = try await withTimeout {
                try await session.respond(to: prompt, schema: schema, options: options).content
            }
            guard let json = SafetyVerdict.canonical(from: content) else { throw UnreadableVerdict() }
            return json
        }

        switch guided {
        case .success(let json):
            return AIResponse(text: json)
        case .failure(.guardrail):
            trace.guardrailOnGuided = true
        case .failure(.refusal), .failure(.unreadable):
            break
        case .failure(let failure):
            return failure.response()
        }

        trace.usedTextFallback = true
        let flagged: Bool? = trace.guardrailOnGuided ? true : nil
        let permissive = SystemLanguageModel(guardrails: .permissiveContentTransformations)
        let fallbackInstructions = instructions.isEmpty
            ? SafetyVerdict.textFallbackSuffix
            : instructions + "\n\n" + SafetyVerdict.textFallbackSuffix
        let remainingHistory = trace.droppedHistory ? [] : history

        let fallback = await withContextRetry(history: remainingHistory, trace: &trace) { history in
            let text = try await respondText(
                model: permissive, instructions: fallbackInstructions,
                history: history, prompt: prompt, options: options
            )
            guard let json = SafetyVerdict.parse(text: text) else { throw UnreadableVerdict() }
            return json
        }

        switch fallback {
        case .success(let json):
            return AIResponse(text: json, guardrailFlagged: flagged)
        case .failure(let failure):
            return failure.response(guardrailFlagged: flagged)
        }
    }

    // MARK: - Sessione

    /// Crea la sessione. La cronologia viene ricostruita come `Transcript`
    /// (istruzioni → domande → risposte), il modo previsto dal framework per
    /// riprendere una conversazione.
    private func makeSession(
        model: SystemLanguageModel, instructions: String, history: [AIMessage]
    ) -> LanguageModelSession {
        guard !history.isEmpty else {
            return instructions.isEmpty
                ? LanguageModelSession(model: model)
                : LanguageModelSession(model: model, instructions: instructions)
        }
        func segments(_ text: String) -> [Transcript.Segment] {
            [.text(Transcript.TextSegment(content: text))]
        }
        var entries: [Transcript.Entry] = []
        if !instructions.isEmpty {
            entries.append(.instructions(
                Transcript.Instructions(segments: segments(instructions), toolDefinitions: [])
            ))
        }
        for message in history {
            switch message.role {
            case .user:
                entries.append(.prompt(Transcript.Prompt(segments: segments(message.content))))
            case .assistant:
                entries.append(.response(Transcript.Response(assetIDs: [], segments: segments(message.content))))
            }
        }
        return LanguageModelSession(model: model, tools: [], transcript: Transcript(entries: entries))
    }

    private func respondText(
        model: SystemLanguageModel, instructions: String, history: [AIMessage],
        prompt: String, options: GenerationOptions
    ) async throws -> String {
        let session = makeSession(model: model, instructions: instructions, history: history)
        return try await withTimeout {
            try await session.respond(to: prompt, options: options).content
        }
    }

    // MARK: - Errori, contesto, tempo massimo

    private enum Failure: Error {
        case context(String)
        case guardrail
        case refusal
        case unreadable
        case unavailable(String)
        case failed(String)

        func response(guardrailFlagged: Bool? = nil) -> AIResponse {
            switch self {
            case .context(let detail):
                return AIResponse(error: .context, detail: detail, guardrailFlagged: guardrailFlagged)
            case .guardrail:
                return AIResponse(error: .guardrail, detail: "guardrail_violation", guardrailFlagged: guardrailFlagged)
            case .refusal:
                return AIResponse(error: .guardrail, detail: "model_refusal", guardrailFlagged: guardrailFlagged)
            case .unreadable:
                return AIResponse(error: .failed, detail: "unreadable_output", guardrailFlagged: guardrailFlagged)
            case .unavailable(let detail):
                return AIResponse(error: .unavailable, detail: detail, guardrailFlagged: guardrailFlagged)
            case .failed(let detail):
                return AIResponse(error: .failed, detail: detail, guardrailFlagged: guardrailFlagged)
            }
        }
    }

    private struct TimedOut: Error {}
    private struct UnreadableVerdict: Error {}

    /// Il modello locale ha una finestra di contesto piccola (4096 token tra
    /// ingresso e uscita). Se viene superata si riprova una volta sola senza
    /// cronologia; se non basta, l'esito è `context`.
    private func withContextRetry(
        history: [AIMessage], trace: inout Trace,
        _ attempt: ([AIMessage]) async throws -> String
    ) async -> Result<String, Failure> {
        do {
            return .success(try await attempt(history))
        } catch {
            let failure = Self.classify(error)
            guard case .context = failure, !history.isEmpty else { return .failure(failure) }
            trace.droppedHistory = true
            do {
                return .success(try await attempt([]))
            } catch {
                return .failure(Self.classify(error))
            }
        }
    }

    /// Traduce gli errori del framework nei nostri esiti. I dettagli sono codici
    /// fissi: le descrizioni del framework non vengono inoltrate perché possono
    /// contenere testo generato (succede con `decodingFailure`).
    private static func classify(_ error: Error) -> Failure {
        if error is TimedOut { return .failed("timeout") }
        if error is CancellationError { return .failed("cancelled") }
        if error is UnreadableVerdict { return .unreadable }
        guard let generation = error as? LanguageModelSession.GenerationError else {
            return .failed("unexpected_error: \(String(describing: type(of: error)))")
        }
        switch generation {
        case .exceededContextWindowSize(let context):
            return .context(contextDetail(context.debugDescription))
        case .guardrailViolation:
            return .guardrail
        case .refusal:
            return .refusal
        case .decodingFailure:
            return .unreadable
        case .assetsUnavailable:
            return .unavailable("assets_unavailable")
        case .unsupportedLanguageOrLocale:
            return .unavailable("unsupported_language")
        case .rateLimited:
            return .failed("rate_limited")
        case .concurrentRequests:
            return .failed("concurrent_requests")
        case .unsupportedGuide:
            return .failed("unsupported_guide")
        @unknown default:
            return .failed("unknown_generation_error")
        }
    }

    /// Della descrizione del framework ("Content contains 11352 tokens, which
    /// exceeds the maximum allowed context size of 4096.") tiene solo i numeri.
    private static func contextDetail(_ description: String) -> String {
        let numbers = description
            .split(whereSeparator: { !$0.isNumber })
            .compactMap { Int($0) }
        guard numbers.count >= 2 else { return "context_window_exceeded" }
        return "context_window_exceeded: \(numbers[0]) tokens, limit \(numbers[1])"
    }

    private func withTimeout<Value: Sendable>(
        _ operation: @escaping @Sendable () async throws -> Value
    ) async throws -> Value {
        let timeout = timeout
        return try await withThrowingTaskGroup(of: Value.self) { group in
            group.addTask { try await operation() }
            group.addTask {
                try await Task.sleep(for: timeout)
                throw TimedOut()
            }
            defer { group.cancelAll() }
            guard let first = try await group.next() else { throw TimedOut() }
            return first
        }
    }

    /// Il modello locale ogni tanto si incanta e ripete la stessa frase fino al
    /// limite di token (visto nelle prove: una domanda ripetuta 27 volte).
    /// Una risposta così non va mostrata a un bambino: meglio un errore, così
    /// il web ripiega su una risposta già scritta.
    static func isRepetitive(_ text: String) -> Bool {
        var counts: [String: Int] = [:]
        for sentence in text.split(whereSeparator: { ".!?\n".contains($0) }) {
            let key = sentence.lowercased()
                .filter { $0.isLetter || $0.isNumber || $0 == " " }
                .split(separator: " ")
                .joined(separator: " ")
            guard key.count >= 12 else { continue }
            counts[key, default: 0] += 1
            if counts[key, default: 0] >= 4 { return true }
        }
        return false
    }

    private static func localeIdentifier(_ locale: String?) -> String {
        let trimmed = locale?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        return trimmed.isEmpty ? defaultLocale : trimmed
    }
}
