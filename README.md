# TRUF Spekter - Standalone Document Capture

A standalone HTML/JavaScript/WebAssembly document capture webapp extracted from the original .NET Truf.Tickets system. This version is designed to work independently without server dependencies, making it suitable for integration into mobile apps via WebView.

## Overview

This project provides real-time document detection and capture functionality using WebAssembly-based computer vision. It can detect various document types (CNH, RG, DNI, CIN) and provides audio/visual feedback to guide users through the capture process.

## Key Features

- **Real-time document detection** using WebAssembly modules
- **Multi-document support**: CNH (front/back), RG (front/back), DNI (front/back), CIN (front/back/complete)
- **Audio feedback** in Portuguese for user guidance
- **Mobile-optimized** interface with responsive design
- **Cross-platform communication** with mobile apps (Android, iOS, Flutter)
- **No server dependencies** - results returned directly to mobile apps
- **Optimized WebAssembly** with SIMD and threading support detection

## Architecture

### Removed Dependencies
This standalone version removes all .NET server dependencies:
- ❌ No authentication/tokens required
- ❌ No ticket number system
- ❌ No server POST requests
- ❌ No CPF validation
- ❌ No IdTipoProcessamento

### Mobile Communication
Results are returned directly to mobile apps via the communication layer:
- ✅ Android (old & new MessagePort API)
- ✅ iOS (WebKit MessageHandlers)
- ✅ Flutter (InAppWebView)
- ✅ Web browser (postMessage)

## File Structure

```
standalone_doc_capture/
├── index.html              # Main HTML file with embedded config
├── run.js                  # Main application logic
├── utils.js                # Utility functions
├── communication.js        # Mobile app communication
├── css/
│   └── style.css          # Main stylesheet
├── utils/
│   └── message.js         # Message display utilities
├── flow/
│   ├── flowdoc.js         # Document analysis WASM module
│   ├── flowdoc.wasm       # Document analysis WebAssembly
│   └── ...                # TypeScript definitions
├── detect/
│   ├── wasm-features-detect.js    # WASM capability detection
│   ├── demostration-basic.wasm    # Basic detection module
│   ├── demostration-simd.wasm     # SIMD-optimized module
│   ├── demostration-threads.wasm  # Threading-optimized module
│   ├── demostration-simd-threads.wasm  # SIMD+Threading module
│   └── ...                        # Associated .js and .data files
├── audios/
│   ├── iniciando_captura.mp3      # "Starting capture"
│   ├── aproxime_doc_tela.mp3      # "Move document closer"
│   ├── afaste_documento.mp3       # "Move document away"
│   ├── centralize_doc_imagem.mp3  # "Center document"
│   ├── use_doc_valido.mp3         # "Use valid document"
│   ├── mostre_outra_face.mp3      # "Show other side"
│   └── analisando.mp3             # "Analyzing"
└── README.md               # This file
```

## Usage

### Web Browser
Simply open `index.html` in a modern web browser. The app will:
1. Request camera permissions
2. Load the appropriate WASM modules based on browser capabilities
3. Start real-time document detection
4. Guide the user through the capture process
5. Log results to browser console

### Mobile Integration

#### Android (Kotlin)
```kotlin
// Set up WebView with MessagePort communication
webView.addJavascriptInterface(object {
    @JavascriptInterface
    fun receiveResults(jsonData: String) {
        // Handle document capture results
        val results = Gson().fromJson(jsonData, DocumentResults::class.java)
        // Process results...
    }
}, "AndroidInterface")
```

#### iOS (Swift)
```swift
// Set up WKWebView with message handlers
webView.configuration.userContentController.add(self, name: "messageChannel")

func userContentController(_ userContentController: WKUserContentController, 
                          didReceive message: WKScriptMessage) {
    // Handle document capture results
    if let results = message.body as? [String: Any] {
        // Process results...
    }
}
```

#### Flutter
```dart
// Set up InAppWebView
InAppWebView(
  onWebViewCreated: (controller) {
    controller.addJavaScriptHandler(
      handlerName: 'flutter_receiver',
      callback: (args) {
        // Handle document capture results
        final results = args[0];
        // Process results...
      },
    );
  },
)
```

## Configuration

The app uses a hardcoded configuration object in `index.html`:

```javascript
window.config = {
    messages: {
        notDocumentDetected: "Apresente um documento válido",
        centerDocument: "Centralize o documento na tela",
        captureAnotherFace: "Capture a outra face do documento",
        zoomInDocument: "Aproxime o documento",
        zoomOutDocument: "Afaste o documento"
    },
    timers: {
        messageDuration: 5000
    },
    audioPaths: {
        starting: "./audios/iniciando_captura.mp3",
        // ... other audio files
    },
    mapTextDoc: {
        "cnhfront": "CNH - Frente",
        "cnhback": "CNH - Verso",
        // ... other document types
    }
};
```

## Result Format

When document capture is completed, the following data is returned:

```javascript
{
    success: true,
    documentImages: [
        {
            base64: "base64-encoded-image-data",
            dtGeracao: 1643723400000  // timestamp
        }
    ],
    timestamp: "2025-01-31T19:30:00.000Z",
    message: "Document capture completed successfully"
}
```

## Browser Compatibility

- **Modern browsers** with WebAssembly support
- **Camera access** required
- **HTTPS recommended** for production use
- **SIMD support** automatically detected for better performance
- **Threading support** automatically detected for parallel processing

## Development Notes

### Original .NET Dependencies Removed
- `CriarTicketModelDTO` replaced with hardcoded config
- `postData` server communication removed
- Authentication tokens removed
- Ticket numbering system removed

### Mobile Communication Preserved
- All mobile communication functions kept intact
- Results returned directly via `sendMessage()`
- No server round-trip required

### WebAssembly Optimization
- Automatic detection of browser WASM capabilities
- Dynamic loading of optimal WASM modules:
  - Basic: Standard WebAssembly
  - SIMD: Single Instruction, Multiple Data optimized
  - Threads: Multi-threading enabled
  - SIMD+Threads: Both optimizations combined

## Troubleshooting

### Camera Not Working
- Check HTTPS requirements
- Verify camera permissions
- Check browser console for errors

### WASM Not Loading
- Ensure all WASM files are served correctly
- Check network requests in browser dev tools
- Verify MIME types for `.wasm` files

### Audio Not Playing
- Check audio file paths
- Verify browser autoplay policies
- Ensure audio files are accessible

### Mobile Communication Issues
- Verify message handler setup
- Check JavaScript interface configuration
- Test with browser console first

## License

This project is extracted from the TRUF Tickets system and maintains the same licensing terms. 