import Foundation

/// Stato del modello locale: `{ "available": true }` oppure
/// `{ "available": false, "reason": "..." }`.
///
/// `reason`: `device_not_eligible` | `apple_intelligence_off` | `model_not_ready`
/// | `unsupported_language` | `unknown`.
public struct AIAvailability: Codable, Sendable, Equatable {
    public let available: Bool
    public let reason: String?

    public init(available: Bool, reason: String? = nil) {
        self.available = available
        self.reason = reason
    }
}

/// Un messaggio della conversazione.
public struct AIMessage: Codable, Sendable, Equatable {
    public enum Role: String, Codable, Sendable {
        case user
        case assistant
    }

    public let role: Role
    public let content: String

    public init(role: Role, content: String) {
        self.role = role
        self.content = content
    }
}

/// Richiesta di generazione, così come arriva in JSON dal web.
///
/// ```json
/// { "instructions": "testo di sistema",
///   "messages": [{"role": "user", "content": "..."}],
///   "maxTokens": 400, "temperature": 0.4,
///   "format": "text" | "safety_verdict", "locale": "it" }
/// ```
/// L'ultimo messaggio è sempre `user`; quelli prima sono la cronologia.
public struct AIRequest: Codable, Sendable, Equatable {
    public enum Format: String, Codable, Sendable {
        case text
        case safetyVerdict = "safety_verdict"
    }

    public var instructions: String
    public var messages: [AIMessage]
    public var maxTokens: Int?
    public var temperature: Double?
    public var format: Format
    public var locale: String?

    public init(
        instructions: String = "",
        messages: [AIMessage],
        maxTokens: Int? = nil,
        temperature: Double? = nil,
        format: Format = .text,
        locale: String? = nil
    ) {
        self.instructions = instructions
        self.messages = messages
        self.maxTokens = maxTokens
        self.temperature = temperature
        self.format = format
        self.locale = locale
    }

    private enum CodingKeys: String, CodingKey {
        case instructions, messages, maxTokens, temperature, format, locale
    }

    public init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        instructions = try container.decodeIfPresent(String.self, forKey: .instructions) ?? ""
        messages = try container.decode([AIMessage].self, forKey: .messages)
        maxTokens = try container.decodeIfPresent(Int.self, forKey: .maxTokens)
        temperature = try container.decodeIfPresent(Double.self, forKey: .temperature)
        format = try container.decodeIfPresent(Format.self, forKey: .format) ?? .text
        locale = try container.decodeIfPresent(String.self, forKey: .locale)
    }

    /// Errore di lettura della richiesta. Il testo descrive solo *dove* sta il
    /// problema (nome del campo), mai il contenuto dei messaggi.
    public struct InvalidRequest: Error, Sendable, Equatable {
        public let detail: String
    }

    /// Legge una richiesta JSON. In caso di errore restituisce un dettaglio
    /// che non riporta mai i valori ricevuti.
    public static func decode(json data: Data) -> Result<AIRequest, InvalidRequest> {
        do {
            return .success(try JSONDecoder().decode(AIRequest.self, from: data))
        } catch let error as DecodingError {
            return .failure(InvalidRequest(detail: "invalid_request: \(describe(error))"))
        } catch {
            return .failure(InvalidRequest(detail: "invalid_request: body is not valid JSON"))
        }
    }

    private static func describe(_ error: DecodingError) -> String {
        func path(_ codingPath: [CodingKey]) -> String {
            var text = ""
            for key in codingPath {
                if let index = key.intValue {
                    text += "[\(index)]"
                } else {
                    text += text.isEmpty ? key.stringValue : ".\(key.stringValue)"
                }
            }
            return text
        }
        switch error {
        case .keyNotFound(let key, let context):
            return "missing field '\(path(context.codingPath + [key]))'"
        case .valueNotFound(_, let context):
            return "missing value for '\(path(context.codingPath))'"
        case .typeMismatch(_, let context):
            return "wrong type for '\(path(context.codingPath))'"
        case .dataCorrupted(let context):
            return context.codingPath.isEmpty
                ? "body is not valid JSON"
                : "invalid value for '\(path(context.codingPath))'"
        @unknown default:
            return "body is not a valid request"
        }
    }
}

/// Risposta: `{ "text": "..." }` oppure `{ "error": "...", "detail": "..." }`.
///
/// `guardrailFlagged` (facoltativo, presente solo se `true`) compare soltanto con
/// `format: "safety_verdict"`: dice che i guardrail di Apple hanno bloccato il
/// messaggio al primo tentativo e che il verdetto arriva dal tentativo di riserva.
/// È un segnale di rischio in più: il web dovrebbe trattarlo con prudenza anche
/// quando il verdetto dice `low` o `none`.
public struct AIResponse: Codable, Sendable, Equatable {
    public enum ErrorCode: String, Codable, Sendable {
        /// Modello non disponibile su questo dispositivo (vedi `detail`).
        case unavailable
        /// Guardrail di Apple o rifiuto del modello: il web mostra una risposta sicura già scritta.
        case guardrail
        /// Finestra di contesto superata anche dopo aver tolto la cronologia.
        case context
        /// Tutto il resto (richiesta non valida, tempo scaduto, errore del framework).
        case failed
    }

    public var text: String?
    public var error: ErrorCode?
    public var detail: String?
    public var guardrailFlagged: Bool?

    public init(text: String, guardrailFlagged: Bool? = nil) {
        self.text = text
        self.guardrailFlagged = guardrailFlagged
    }

    public init(error: ErrorCode, detail: String? = nil, guardrailFlagged: Bool? = nil) {
        self.error = error
        self.detail = detail
        self.guardrailFlagged = guardrailFlagged
    }

    /// JSON compatto della risposta (i campi assenti non vengono scritti).
    public func jsonData() -> Data {
        AIJSON.encode(self)
    }
}

extension AIAvailability {
    public func jsonData() -> Data {
        AIJSON.encode(self)
    }
}

enum AIJSON {
    static func encode<Value: Encodable>(_ value: Value) -> Data {
        let encoder = JSONEncoder()
        // Chiavi in ordine fisso: uscita stabile, più comoda da leggere e confrontare.
        encoder.outputFormatting = [.sortedKeys, .withoutEscapingSlashes]
        // Le nostre strutture sono sempre codificabili: il ripiego serve solo a
        // non far cadere il processo se un giorno non lo fossero.
        return (try? encoder.encode(value)) ?? Data(#"{"error":"failed","detail":"encoding_error"}"#.utf8)
    }
}
