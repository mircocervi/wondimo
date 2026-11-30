import Foundation
import WondimoAI

@main
enum Bridge {
    static let defaultPort: UInt16 = 5620
    static let defaultOrigins: Set<String> = ["http://localhost:5600", "http://127.0.0.1:5600"]

    static let usage = """
        wondimo-ai-bridge — il modello linguistico locale di Apple dietro un piccolo server HTTP.

        Uso:
          wondimo-ai-bridge              avvia il server su http://127.0.0.1:5620
          wondimo-ai-bridge --selftest   tre prove senza server (disponibilità, risposta, verdetto)
          wondimo-ai-bridge --eval       valutazione in italiano: 6 domande da bambino, 12 frasi al classificatore

        Variabili d'ambiente:
          PORT           porta di ascolto (default 5620), sempre e solo su 127.0.0.1
          ALLOW_ORIGIN   origini web ammesse, separate da virgola
                         (default http://localhost:5600,http://127.0.0.1:5600)

        Endpoint:
          GET  /availability[?locale=it]   → {"available": true} | {"available": false, "reason": "..."}
          POST /generate                   → {"text": "..."} | {"error": "...", "detail": "..."}
        """

    static func main() async {
        let arguments = Array(CommandLine.arguments.dropFirst())
        switch arguments.first {
        case nil:
            await serve()
        case "--selftest":
            exit(await SelfTest.run())
        case "--eval":
            exit(await Evaluation.run())
        case "--help", "-h":
            print(usage)
        case let other?:
            FileHandle.standardError.write(Data("Argomento sconosciuto: \(other)\n\n\(usage)\n".utf8))
            exit(64)
        }
    }

    private static func serve() async {
        let environment = ProcessInfo.processInfo.environment

        var port = defaultPort
        if let raw = environment["PORT"], !raw.isEmpty {
            guard let value = UInt16(raw), value >= 1024 else {
                logLine("PORT non valida: deve essere un numero tra 1024 e 65535")
                exit(64)
            }
            port = value
        }

        var origins = defaultOrigins
        if let raw = environment["ALLOW_ORIGIN"], !raw.isEmpty {
            origins = Set(
                raw.split(separator: ",")
                    .map { $0.trimmingCharacters(in: .whitespaces) }
                    .map { $0.hasSuffix("/") ? String($0.dropLast()) : $0 }
                    .filter { !$0.isEmpty }
            )
        }

        let engine = AppleAIEngine(log: { logLine($0) })
        let router = Router(engine: engine, port: port, allowedOrigins: origins)

        let server: BridgeServer
        do {
            server = try BridgeServer(router: router, port: port)
            try await server.start()
        } catch {
            logLine("impossibile ascoltare su 127.0.0.1:\(port) (porta occupata?): \(error)")
            exit(1)
        }

        let availability = engine.availability()
        logLine("wondimo-ai-bridge in ascolto su http://127.0.0.1:\(port)")
        logLine("origini ammesse: \(origins.sorted().joined(separator: ", "))")
        logLine("modello Apple: \(availability.available ? "disponibile" : "NON disponibile (\(availability.reason ?? "unknown"))")")

        // Resta in vita finché il processo non viene fermato (Ctrl+C o kill).
        while true {
            try? await Task.sleep(for: .seconds(3600))
        }
    }
}
