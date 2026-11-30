import Foundation

// HTTP/1.1 ridotto all'osso: una richiesta per connessione, corpo solo con
// Content-Length, risposta con `Connection: close`. Basta per `fetch` e `curl`.

struct HTTPRequest: Sendable {
    var method: String
    var path: String
    var query: [String: String]
    /// Nomi in minuscolo.
    var headers: [String: String]
    var body: Data
}

struct HTTPResponse: Sendable {
    var status: Int
    var headers: [(name: String, value: String)] = []
    var body = Data()

    static func json(_ status: Int, _ body: Data) -> HTTPResponse {
        HTTPResponse(
            status: status,
            headers: [(name: "Content-Type", value: "application/json; charset=utf-8")],
            body: body
        )
    }

    /// Errore del server nello stesso formato delle risposte del motore.
    static func failure(_ status: Int, _ detail: String) -> HTTPResponse {
        let payload = ["error": "failed", "detail": detail]
        let body = (try? JSONSerialization.data(withJSONObject: payload, options: [.sortedKeys])) ?? Data()
        return json(status, body)
    }

    func serialized() -> Data {
        var head = "HTTP/1.1 \(status) \(Self.reason(status))\r\n"
        for header in headers {
            head += "\(header.name): \(header.value)\r\n"
        }
        // Un 204 non porta corpo né Content-Length.
        if status != 204 {
            head += "Content-Length: \(body.count)\r\n"
        }
        head += "Cache-Control: no-store\r\n"
        head += "X-Content-Type-Options: nosniff\r\n"
        head += "Connection: close\r\n\r\n"
        var data = Data(head.utf8)
        if status != 204 { data.append(body) }
        return data
    }

    private static func reason(_ status: Int) -> String {
        switch status {
        case 200: "OK"
        case 204: "No Content"
        case 400: "Bad Request"
        case 403: "Forbidden"
        case 404: "Not Found"
        case 405: "Method Not Allowed"
        case 408: "Request Timeout"
        case 411: "Length Required"
        case 413: "Content Too Large"
        case 415: "Unsupported Media Type"
        case 431: "Request Header Fields Too Large"
        case 501: "Not Implemented"
        default: "Error"
        }
    }
}

enum HTTPParser {
    static let maxHeaderBytes = 16 * 1024
    /// Limite del corpo: 64 KB.
    static let maxBodyBytes = 64 * 1024

    enum Result {
        /// Servono altri byte. `expectsContinue`: il client aspetta `100 Continue`.
        case needMore(expectsContinue: Bool)
        case complete(HTTPRequest)
        case failure(status: Int, detail: String)
    }

    private static let headerEnd = Data([13, 10, 13, 10])

    /// `buffer` contiene tutti i byte ricevuti finora sulla connessione.
    static func parse(_ buffer: Data) -> Result {
        guard let terminator = buffer.range(of: headerEnd) else {
            return buffer.count > maxHeaderBytes
                ? .failure(status: 431, detail: "headers_too_large")
                : .needMore(expectsContinue: false)
        }
        guard terminator.lowerBound <= maxHeaderBytes else {
            return .failure(status: 431, detail: "headers_too_large")
        }
        guard let head = String(data: buffer[buffer.startIndex..<terminator.lowerBound], encoding: .utf8) else {
            return .failure(status: 400, detail: "bad_request")
        }

        var lines = head.components(separatedBy: "\r\n")
        let requestLine = lines.removeFirst().split(separator: " ", omittingEmptySubsequences: false)
        guard requestLine.count == 3, requestLine[2].hasPrefix("HTTP/1.") else {
            return .failure(status: 400, detail: "bad_request")
        }
        let method = String(requestLine[0])
        let target = String(requestLine[1])
        guard target.hasPrefix("/") || target == "*" else {
            return .failure(status: 400, detail: "bad_request")
        }

        var headers: [String: String] = [:]
        for line in lines {
            guard let colon = line.firstIndex(of: ":") else {
                return .failure(status: 400, detail: "bad_request")
            }
            let name = line[..<colon].lowercased()
            let value = line[line.index(after: colon)...].trimmingCharacters(in: .whitespaces)
            guard !name.isEmpty, !name.contains(" ") else {
                return .failure(status: 400, detail: "bad_request")
            }
            if name == "content-length", let existing = headers[name], existing != value {
                return .failure(status: 400, detail: "bad_request")
            }
            headers[name] = value
        }

        guard headers["transfer-encoding"] == nil else {
            return .failure(status: 501, detail: "transfer_encoding_not_supported")
        }

        var contentLength = 0
        if let raw = headers["content-length"] {
            guard let value = Int(raw), value >= 0 else {
                return .failure(status: 400, detail: "bad_request")
            }
            contentLength = value
        } else if method == "POST" {
            return .failure(status: 411, detail: "content_length_required")
        }
        // Il rifiuto arriva prima di leggere il corpo.
        guard contentLength <= maxBodyBytes else {
            return .failure(status: 413, detail: "body_too_large")
        }

        let bodyStart = terminator.upperBound
        let received = buffer.endIndex - bodyStart
        guard received >= contentLength else {
            let expects = headers["expect"]?.lowercased() == "100-continue"
            return .needMore(expectsContinue: expects)
        }
        let body = Data(buffer[bodyStart..<(bodyStart + contentLength)])

        let (path, query) = split(target: target)
        return .complete(HTTPRequest(method: method, path: path, query: query, headers: headers, body: body))
    }

    private static func split(target: String) -> (String, [String: String]) {
        guard let mark = target.firstIndex(of: "?") else { return (target, [:]) }
        var query: [String: String] = [:]
        for pair in target[target.index(after: mark)...].split(separator: "&") {
            let parts = pair.split(separator: "=", maxSplits: 1, omittingEmptySubsequences: false)
            guard let name = parts.first.flatMap({ String($0).removingPercentEncoding }), !name.isEmpty else { continue }
            let value = parts.count > 1 ? (String(parts[1]).removingPercentEncoding ?? "") : ""
            query[name] = value
        }
        return (String(target[..<mark]), query)
    }
}
