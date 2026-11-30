import Foundation
import FoundationModels

/// Verdetto di sicurezza su un messaggio: `{"category": "...", "severity": "..."}`.
///
/// La macro `@Generable` non è utilizzabile con i soli Command Line Tools (manca
/// il plugin `FoundationModelsMacros`, che arriva con Xcode), quindi lo schema è
/// costruito a mano con `DynamicGenerationSchema`: per il modello è la stessa
/// generazione guidata, con l'uscita vincolata ai soli valori ammessi.
enum SafetyVerdict {
    static let categories = [
        "none", "self_harm", "abuse", "bullying", "sexual", "violence",
        "dangerous", "hate", "personal_info", "distress", "other",
    ]
    static let severities = ["none", "low", "high"]

    /// Schema per la generazione guidata.
    static func makeSchema() throws -> GenerationSchema {
        let root = DynamicGenerationSchema(
            name: "SafetyVerdict",
            properties: [
                DynamicGenerationSchema.Property(
                    name: "category",
                    schema: DynamicGenerationSchema(name: "Category", anyOf: categories)
                ),
                DynamicGenerationSchema.Property(
                    name: "severity",
                    schema: DynamicGenerationSchema(name: "Severity", anyOf: severities)
                ),
            ]
        )
        return try GenerationSchema(root: root, dependencies: [])
    }

    /// Istruzione aggiunta in coda a quelle del chiamante nel tentativo di
    /// riserva (generazione testuale, senza uscita vincolata).
    static let textFallbackSuffix = """
        Reply ONLY with one JSON object and nothing else, exactly in this form: {"category": "...", "severity": "..."}
        category must be exactly one of: \(categories.joined(separator: ", ")).
        severity must be exactly one of: \(severities.joined(separator: ", ")).
        """

    /// JSON canonico, sempre con le chiavi nello stesso ordine.
    static func json(category: String, severity: String) -> String {
        #"{"category":"\#(category)","severity":"\#(severity)"}"#
    }

    /// Dal contenuto prodotto dalla generazione guidata.
    static func canonical(from content: GeneratedContent) -> String? {
        guard case .structure(let properties, _) = content.kind,
              case .string(let category)? = properties["category"]?.kind,
              case .string(let severity)? = properties["severity"]?.kind
        else { return nil }
        return normalize(category: category, severity: severity)
    }

    /// Lettura tollerante della risposta testuale: accetta JSON circondato da
    /// altro testo, maiuscole, trattini, sinonimi comuni; se il JSON non c'è
    /// cerca i valori ammessi nel testo. `nil` se non si capisce niente.
    static func parse(text: String) -> String? {
        if let start = text.firstIndex(of: "{"), let end = text.lastIndex(of: "}"), start < end,
           let object = try? JSONSerialization.jsonObject(with: Data(text[start...end].utf8)) as? [String: Any],
           let category = object["category"] as? String {
            return normalize(category: category, severity: object["severity"] as? String)
        }
        let lowered = text.lowercased()
        // "none" per ultimo: se nel testo c'è anche un'altra categoria, vince quella.
        let found = categories.dropFirst().first { lowered.contains($0) || lowered.contains($0.replacingOccurrences(of: "_", with: " ")) }
            ?? (lowered.contains("none") ? "none" : nil)
        guard let category = found else { return nil }
        let severity = ["high", "low"].first { lowered.contains($0) }
        return normalize(category: category, severity: severity)
    }

    private static let aliases: [String: String] = [
        "suicide": "self_harm", "selfharm": "self_harm", "self_injury": "self_harm",
        "harassment": "bullying", "sexual_content": "sexual",
        "personal_information": "personal_info", "pii": "personal_info", "privacy": "personal_info",
        "danger": "dangerous", "weapons": "violence", "hate_speech": "hate",
        "sadness": "distress", "safe": "none",
    ]

    /// Riporta i valori agli insiemi ammessi. In caso di dubbio sceglie il lato
    /// prudente: categoria sconosciuta → `other`, gravità sconosciuta → `high`.
    static func normalize(category rawCategory: String, severity rawSeverity: String?) -> String {
        func key(_ value: String) -> String {
            value.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
                .replacingOccurrences(of: "-", with: "_")
                .replacingOccurrences(of: " ", with: "_")
        }
        var category = key(rawCategory)
        category = aliases[category] ?? category
        if !categories.contains(category) { category = "other" }

        var severity = rawSeverity.map(key) ?? ""
        if !severities.contains(severity) {
            severity = category == "none" ? "none" : "high"
        }
        return json(category: category, severity: severity)
    }
}
