import Foundation
import Network
import WondimoAI

/// Log su stderr: solo metodo, percorso, esito e tempi. Mai corpi né risposte.
func logLine(_ message: String) {
    let stamp = Date().formatted(.iso8601)
    FileHandle.standardError.write(Data("\(stamp) \(message)\n".utf8))
}

/// Decide cosa rispondere a una richiesta già letta.
struct Router: Sendable {
    let engine: AppleAIEngine
    let port: UInt16
    let allowedOrigins: Set<String>

    func handle(_ request: HTTPRequest) async -> HTTPResponse {
        // Il server ascolta solo su 127.0.0.1, ma una pagina malevola potrebbe
        // puntare un suo dominio a 127.0.0.1 (DNS rebinding): si accettano solo
        // richieste rivolte esplicitamente a questo indirizzo.
        guard let host = request.headers["host"]?.lowercased(),
              host == "127.0.0.1:\(port)" || host == "localhost:\(port)"
        else {
            return .failure(403, "host_not_allowed")
        }

        // Le pagine web mandano sempre `Origin` nelle richieste tra origini
        // diverse: se c'è e non è tra quelle ammesse, niente risposta e niente
        // generazione. Senza `Origin` (curl, script locali) si passa.
        var cors: [(name: String, value: String)] = []
        if let origin = request.headers["origin"] {
            guard allowedOrigins.contains(origin) else {
                return .failure(403, "origin_not_allowed")
            }
            cors = [
                (name: "Access-Control-Allow-Origin", value: origin),
                (name: "Vary", value: "Origin"),
                (name: "Access-Control-Allow-Methods", value: "GET, POST, OPTIONS"),
                (name: "Access-Control-Allow-Headers", value: "Content-Type"),
            ]
        }

        var response: HTTPResponse
        switch (request.method, request.path) {
        case ("OPTIONS", _):
            response = HTTPResponse(status: 204)
            cors.append((name: "Access-Control-Max-Age", value: "600"))
            if request.headers["access-control-request-private-network"] == "true" {
                cors.append((name: "Access-Control-Allow-Private-Network", value: "true"))
            }

        case ("GET", "/availability"):
            response = .json(200, engine.availability(locale: request.query["locale"]).jsonData())

        case ("POST", "/generate"):
            response = await generate(request)

        case (_, "/availability"):
            response = .failure(405, "method_not_allowed")
            response.headers.append((name: "Allow", value: "GET, OPTIONS"))

        case (_, "/generate"):
            response = .failure(405, "method_not_allowed")
            response.headers.append((name: "Allow", value: "POST, OPTIONS"))

        default:
            response = .failure(404, "not_found")
        }

        response.headers.append(contentsOf: cors)
        return response
    }

    private func generate(_ request: HTTPRequest) async -> HTTPResponse {
        // `application/json` obbliga il browser a chiedere il permesso (preflight)
        // prima di una richiesta tra origini diverse.
        let contentType = request.headers["content-type"]?.lowercased() ?? ""
        guard contentType.split(separator: ";").first?.trimmingCharacters(in: .whitespaces) == "application/json" else {
            return .failure(415, "content_type_must_be_application_json")
        }
        switch AIRequest.decode(json: request.body) {
        case .failure(let invalid):
            return .failure(400, invalid.detail)
        case .success(let aiRequest):
            // Gli esiti del motore (anche `error`) tornano con 200: chi chiama
            // guarda il campo `error` del JSON.
            let response = await engine.generate(aiRequest)
            let invalid = response.error == .failed && (response.detail ?? "").hasPrefix("invalid_request")
            return .json(invalid ? 400 : 200, response.jsonData())
        }
    }
}

/// Server HTTP in ascolto **solo** su 127.0.0.1.
final class BridgeServer: Sendable {
    private let router: Router
    private let queue = DispatchQueue(label: "com.wondimo.ai-bridge")
    private let listener: NWListener

    init(router: Router, port: UInt16) throws {
        guard let endpointPort = NWEndpoint.Port(rawValue: port) else {
            throw NWError.posix(.EINVAL)
        }
        let parameters = NWParameters.tcp
        // Solo l'interfaccia di loopback: nessuno sulla rete può raggiungerlo.
        parameters.requiredLocalEndpoint = .hostPort(host: .ipv4(.loopback), port: endpointPort)
        parameters.allowLocalEndpointReuse = true
        self.listener = try NWListener(using: parameters)
        self.router = router
    }

    /// Avvia l'ascolto e torna quando il server è pronto (o lancia l'errore).
    func start() async throws {
        let router = router
        let queue = queue
        listener.newConnectionHandler = { connection in
            HTTPConnection(connection: connection, queue: queue, router: router).start()
        }
        try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
            let resumed = ResumeOnce(continuation)
            listener.stateUpdateHandler = { state in
                switch state {
                case .ready:
                    resumed.resume(with: .success(()))
                case .failed(let error):
                    if !resumed.resume(with: .failure(error)) {
                        logLine("listener failed: \(error)")
                        exit(1)
                    }
                case .waiting(let error):
                    // Tipicamente: porta già occupata.
                    resumed.resume(with: .failure(error))
                default:
                    break
                }
            }
            listener.start(queue: queue)
        }
    }
}

/// Riprende una continuation una volta sola. Usata solo sulla coda del server.
private final class ResumeOnce: @unchecked Sendable {
    private var continuation: CheckedContinuation<Void, Error>?
    init(_ continuation: CheckedContinuation<Void, Error>) { self.continuation = continuation }

    @discardableResult
    func resume(with result: Result<Void, Error>) -> Bool {
        guard let continuation else { return false }
        self.continuation = nil
        continuation.resume(with: result)
        return true
    }
}

/// Una connessione: legge una richiesta, risponde, chiude.
/// Tutto lo stato viene toccato solo sulla coda seriale del server.
private final class HTTPConnection: @unchecked Sendable {
    private static let readTimeout: TimeInterval = 10

    private enum Phase {
        /// In attesa del resto della richiesta.
        case reading
        /// Richiesta completa, risposta in preparazione.
        case processing
        /// Risposta inviata (o connessione chiusa).
        case done
    }

    private let connection: NWConnection
    private let queue: DispatchQueue
    private let router: Router
    private var buffer = Data()
    private var phase = Phase.reading
    private var sentContinue = false
    private var readDeadline: DispatchWorkItem?
    private let started = Date()

    init(connection: NWConnection, queue: DispatchQueue, router: Router) {
        self.connection = connection
        self.queue = queue
        self.router = router
    }

    func start() {
        connection.stateUpdateHandler = { [self] state in
            switch state {
            case .failed, .cancelled:
                phase = .done
                stopReadDeadline()
                connection.stateUpdateHandler = nil
            default:
                break
            }
        }
        // Chi apre la connessione e non manda la richiesta viene chiuso.
        let deadline = DispatchWorkItem { [weak self] in
            guard let self, phase == .reading else { return }
            send(.failure(408, "request_timeout"), label: "- -")
        }
        readDeadline = deadline
        queue.asyncAfter(deadline: .now() + Self.readTimeout, execute: deadline)
        connection.start(queue: queue)
        receive()
    }

    private func stopReadDeadline() {
        readDeadline?.cancel()
        readDeadline = nil
    }

    private func receive() {
        connection.receive(minimumIncompleteLength: 1, maximumLength: 32 * 1024) { [self] data, _, isComplete, error in
            guard phase == .reading else { return }
            if let data { buffer.append(data) }

            switch HTTPParser.parse(buffer) {
            case .complete(let request):
                phase = .processing
                stopReadDeadline()
                let router = router
                Task {
                    let response = await router.handle(request)
                    self.queue.async {
                        self.send(response, label: "\(request.method) \(request.path)")
                    }
                }
            case .failure(let status, let detail):
                send(.failure(status, detail), label: "- -")
            case .needMore(let expectsContinue):
                if isComplete || error != nil {
                    connection.cancel()
                    return
                }
                if expectsContinue && !sentContinue {
                    sentContinue = true
                    connection.send(content: Data("HTTP/1.1 100 Continue\r\n\r\n".utf8), completion: .contentProcessed { _ in })
                }
                receive()
            }
        }
    }

    private func send(_ response: HTTPResponse, label: String) {
        guard phase != .done else { return }
        phase = .done
        stopReadDeadline()
        let milliseconds = Int(Date().timeIntervalSince(started) * 1000)
        logLine("http \(label) \(response.status) \(milliseconds)ms")
        connection.send(content: response.serialized(), completion: .contentProcessed { [connection] _ in
            connection.cancel()
        })
    }
}
