# 🧪 Testing Guide - Standalone Document Capture

This guide will help you thoroughly test the standalone implementation before integrating it into your iOS and Android SDKs.

## 🚀 Quick Start

### Option 1: Windows
```bash
# Double-click test.bat or run in command prompt:
test.bat
```

### Option 2: Mac/Linux
```bash
# Make script executable and run:
chmod +x test.sh
./test.sh
```

### Option 3: Manual Python
```bash
python test-server.py
# or
python3 test-server.py
```

## 🎯 Testing URLs

Once the server is running:

- **Enhanced Testing**: http://localhost:8080/test.html
- **Regular Mode**: http://localhost:8080/index.html
- **Production Mode**: http://localhost:8080/index.html

## ✅ Complete Testing Checklist

### 1. **Server & File Loading**
- [ ] Server starts without errors
- [ ] No 404 errors in browser console
- [ ] All CSS files load correctly
- [ ] All JavaScript files load correctly
- [ ] All WASM files are accessible
- [ ] All audio files are accessible
- [ ] Favicon loads

### 2. **WebAssembly Module Loading**
- [ ] WASM feature detection works
- [ ] Correct WASM module selected based on browser capabilities:
  - Basic (fallback)
  - SIMD (performance boost)
  - Threads (parallel processing)
  - SIMD + Threads (best performance)
- [ ] WASM runtime initializes successfully
- [ ] No WASM compilation errors

### 3. **Camera & Video**
- [ ] Camera permission prompt appears
- [ ] Camera access granted successfully
- [ ] Video stream appears in the interface
- [ ] Video resolution is appropriate
- [ ] Camera works on both desktop and mobile browsers

### 4. **Document Detection (WASM)**
- [ ] Document detection starts automatically
- [ ] Interface responds to document presence/absence
- [ ] Detection guides are visible (corner markers)
- [ ] Status messages appear for different scenarios:
  - No document detected
  - Document too close
  - Document too far
  - Document not centered
  - Document ready for capture

### 5. **Audio System**
- [ ] Audio files load without errors
- [ ] Starting audio plays on initialization
- [ ] Guidance audio plays for different states:
  - "Apresente um documento válido" (no document)
  - "Aproxime o documento" (too far)
  - "Afaste o documento" (too close)
  - "Centralize o documento" (not centered)
  - "Analisando" (processing)
- [ ] Audio doesn't play too frequently (debounced)
- [ ] Volume is appropriate

### 6. **Document Capture Flow**
- [ ] Countdown appears when document is properly positioned
- [ ] Capture animation works correctly
- [ ] Preview screen shows captured image
- [ ] "Tirar Outra" (retake) button works
- [ ] "Usar Foto" (use photo) button works
- [ ] Final processing message appears

### 7. **Mobile Communication Simulation**
Use the test.html panel to test:
- [ ] Android interface simulation works
- [ ] iOS interface simulation works
- [ ] Flutter interface simulation works
- [ ] Web browser interface simulation works
- [ ] Result data format is correct
- [ ] Base64 image data is included
- [ ] Timestamp is properly formatted

### 8. **Result Data Validation**
Check browser console for final result structure:
```javascript
{
    success: true,
    documentImages: [
        {
            base64: "base64-encoded-image-data",
            dtGeracao: 1643723400000
        }
    ],
    timestamp: "2025-01-31T19:30:00.000Z",
    message: "Document capture completed successfully"
}
```

### 9. **Error Handling**
Test error scenarios:
- [ ] Camera access denied
- [ ] WASM loading fails
- [ ] Audio loading fails
- [ ] Network connectivity issues

### 10. **Performance**
- [ ] Smooth video streaming (30+ FPS)
- [ ] Responsive document detection
- [ ] Quick WASM loading
- [ ] Low CPU usage
- [ ] No memory leaks during extended use

### 11. **Mobile Browser Testing**
Test on various mobile browsers:
- [ ] Chrome Mobile (Android)
- [ ] Firefox Mobile (Android)
- [ ] Safari Mobile (iOS)
- [ ] Edge Mobile
- [ ] Samsung Internet

### 12. **Cross-Browser Compatibility**
Desktop browsers:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

## 🔧 Using the Test Panel (test.html)

The enhanced test page includes a debugging panel with:

### System Status Indicators
- 🟢 Green: Working correctly
- 🟡 Yellow: In progress/pending
- 🔴 Red: Error/failed

### Test Buttons
- **Mobile Communication**: Simulate different mobile platforms
- **Audio Test**: Test individual audio files
- **File Paths Test**: Verify all resources are accessible
- **Console Output**: Real-time logging

### Browser Console
Always keep browser developer tools open:
1. Press F12 to open developer tools
2. Check Console tab for errors
3. Check Network tab for failed requests
4. Check Application tab for resource loading

## 🐛 Common Issues & Solutions

### Camera Not Working
```
Error: Camera access denied
Solution: Use HTTPS or localhost, check browser permissions
```

### WASM Loading Errors
```
Error: Failed to compile WebAssembly module
Solution: Check MIME type, ensure .wasm files are served correctly
```

### Audio Not Playing
```
Error: Audio playback failed
Solution: Check browser autoplay policy, test user interaction first
```

### Mobile Communication Errors
```
Error: sendMessage is not a function
Solution: Check if communication.js is loaded, verify mobile interface setup
```

## 📱 Mobile Integration Testing

Before integrating into your mobile apps, verify:

1. **Message Format**: Results match expected structure
2. **Base64 Images**: Valid image data is returned
3. **Error Handling**: Proper error messages are sent
4. **Performance**: Smooth operation in WebView
5. **Communication**: Bidirectional messaging works

## 🚀 Pre-Integration Checklist

Before moving to mobile SDK integration:

- [ ] All tests pass in desktop browsers
- [ ] Mobile browser testing completed
- [ ] Performance is acceptable
- [ ] Error handling works correctly
- [ ] Result data format is validated
- [ ] Documentation is clear
- [ ] No console errors during normal operation

## 📞 Ready for Mobile Integration?

Once all tests pass, you can proceed with:
1. **Android SDK Integration** (Kotlin/Java)
2. **iOS SDK Integration** (Swift/Objective-C)
3. **Production deployment**

The standalone implementation is designed to work seamlessly in WebView environments with minimal configuration required.

---

**Happy Testing! 🎉**

For issues or questions, check the browser console first, then review the implementation logs. 