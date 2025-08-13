#!/usr/bin/env python3
"""
Simple HTTP server for testing the standalone document capture implementation.
This server handles CORS and proper MIME types for WASM files.
"""

import http.server
import socketserver
import os
import sys
from pathlib import Path

class TestHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Enable CORS for testing
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        
        # Set proper MIME types for WebAssembly
        if self.path.endswith('.wasm'):
            self.send_header('Content-Type', 'application/wasm')
        elif self.path.endswith('.js'):
            self.send_header('Content-Type', 'application/javascript')
        elif self.path.endswith('.mp3'):
            self.send_header('Content-Type', 'audio/mpeg')
        
        super().end_headers()
    
    def do_OPTIONS(self):
        # Handle preflight requests
        self.send_response(200)
        self.end_headers()
    
    def log_message(self, format, *args):
        # Custom logging to show what files are being requested
        if any(ext in args[0] for ext in ['.wasm', '.js', '.mp3', '.html']):
            print(f"[SERVER] {format % args}")

def start_test_server(port=8080):
    """Start the test server on the specified port."""
    
    # Change to the directory containing the standalone app
    script_dir = Path(__file__).parent
    os.chdir(script_dir)
    
    print(f"🚀 Starting test server for standalone document capture...")
    print(f"📂 Serving files from: {script_dir}")
    print(f"🌐 Server running at: http://localhost:{port}")
    print(f"📱 Open http://localhost:{port}/index.html in your browser")
    print(f"📱 Or use http://localhost:{port}/test.html for enhanced testing")
    print("\n" + "="*60)
    print("TESTING CHECKLIST:")
    print("✅ Camera permissions granted")
    print("✅ WASM modules loading (check browser console)")
    print("✅ Audio files playing")
    print("✅ Document detection working")
    print("✅ Mobile communication simulation")
    print("="*60 + "\n")
    
    try:
        with socketserver.TCPServer(("", port), TestHTTPRequestHandler) as httpd:
            print(f"Press Ctrl+C to stop the server\n")
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
    except OSError as e:
        if "Address already in use" in str(e):
            print(f"❌ Port {port} is already in use. Try a different port:")
            print(f"   python test-server.py {port + 1}")
        else:
            print(f"❌ Error starting server: {e}")

if __name__ == "__main__":
    port = 8080
    if len(sys.argv) > 1:
        try:
            port = int(sys.argv[1])
        except ValueError:
            print("❌ Invalid port number. Using default port 8080.")
    
    start_test_server(port) 