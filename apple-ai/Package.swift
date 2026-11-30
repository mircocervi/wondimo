// swift-tools-version: 6.2
import PackageDescription

// Wondimo: chat dei bambini con il modello linguistico locale di Apple
// (framework FoundationModels, Apple Intelligence). Nessuna dipendenza esterna.
let package = Package(
    name: "WondimoAI",
    platforms: [
        .macOS(.v26),
    ],
    products: [
        // Motore: disponibilità, generazione di testo, verdetto di sicurezza.
        .library(name: "WondimoAI", targets: ["WondimoAI"]),
        // Server HTTP locale (solo 127.0.0.1) per provare il web sul Mac.
        .executable(name: "wondimo-ai-bridge", targets: ["wondimo-ai-bridge"]),
    ],
    targets: [
        .target(name: "WondimoAI"),
        .executableTarget(
            name: "wondimo-ai-bridge",
            dependencies: ["WondimoAI"]
        ),
    ]
)
