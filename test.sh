#!/bin/bash

echo "=========================================="
echo " TRUF Spekter - Test Server Launcher"
echo "=========================================="
echo

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed or not in PATH"
    echo "Please install Python 3.x"
    echo
    exit 1
fi

echo "Starting test server..."
echo
echo "INSTRUCTIONS:"
echo "1. The server will start on http://localhost:8080"
echo "2. Open http://localhost:8080/test.html for enhanced testing"
echo "3. Or open http://localhost:8080/index.html for regular mode"
echo "4. Allow camera permissions when prompted"
echo "5. Check the test panel on the right side (test.html)"
echo "6. Press Ctrl+C in this terminal to stop the server"
echo
echo "=========================================="

python3 test-server.py

echo
echo "Server stopped." 