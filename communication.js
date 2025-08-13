// communications.js

// Main function to send message
export function sendMessage(message) {
    if (isFlutter()) {
        sendMessageToFlutter(message);
    } else if (isAndroidOld()) {
        sendMessageToAndroidOld(message);
    } else if (isAndroidNew()) {
        sendMessageToAndroidNew(message);
    } else if (isAndroidStandalone()) {
        sendMessageToAndroidStandalone(message);
    } else if (isIOS()) {
        sendMessageToIOS(message);
    } else if (isWeb()) {
        sendMessageToWeb(message);
    } else {
        console.log("No native interface found. Trying standalone URL method...");
        // Fallback to standalone method for Android WebView
        sendMessageToAndroidStandalone(message);
    }
}

// Environment check functions
function isFlutter() {
    return typeof window.flutter_inappwebview !== 'undefined';
}

function isAndroidOld() {
    const hasAndroidInterface = typeof window.AndroidInterface !== 'undefined' &&
        typeof window.AndroidInterface.sendMessageToAndroid === 'function';
    
    console.log("isAndroidOld check:", {
        hasAndroidInterface: hasAndroidInterface,
        AndroidInterface: typeof window.AndroidInterface
    });
    
    return hasAndroidInterface;
}

function isAndroidNew() {
    const result = typeof window.messagePort !== 'undefined' && window.messagePort !== null;
    console.log("isAndroidNew check:", {
        hasMessagePort: typeof window.messagePort !== 'undefined',
        messagePortNotNull: window.messagePort !== null,
        result: result
    });
    return result;
}

function isAndroidStandalone() {
    // Check if we're in an Android WebView with TrufSDK user agent
    const userAgent = navigator.userAgent;
    const isAndroidWebView = userAgent.includes('Android') && userAgent.includes('TrufSDK');
    console.log("isAndroidStandalone check:", {
        userAgent: userAgent,
        isAndroidWebView: isAndroidWebView
    });
    return isAndroidWebView;
}

function isIOS() {
    return typeof window.webkit !== 'undefined' &&
        typeof window.webkit.messageHandlers !== 'undefined' &&
        typeof window.webkit.messageHandlers.messageChannel !== 'undefined';
}

function isWeb() {
    return window.parent && window.parent !== window;
}

// Platform-specific send functions
function sendMessageToFlutter(message) {
    console.log("Message sent to Flutter");
    window.flutter_inappwebview.callHandler("flutter_receiver", message);
}

function sendMessageToAndroidOld(message) {
    if (!isValidMessage(message)) {
        console.error('Invalid message format');
        return;
    }

    console.log("Message sent to Android (JavaScript Interface Method)");
    try {
        // Convert message to string if it's an object
        const messageStr = typeof message === 'string' ? message : JSON.stringify(message);
        window.AndroidInterface.sendMessageToAndroid(messageStr);
    } catch (e) {
        console.error("Error sending message via JavaScript interface:", e);
    }
}

function sendMessageToAndroidNew(message) {
    if (!window.messagePort) {
        console.warn("MessagePort not initialized yet, queueing message");
        // Queue the message to be sent once port is ready
        if (!window.messageQueue) {
            window.messageQueue = [];
        }
        window.messageQueue.push(message);
        return;
    }

    if (!isValidMessage(message)) {
        console.error('Invalid message format');
        return;
    }

    console.log("Message sent to Android (New Method)");
    try {
        window.messagePort.postMessage(JSON.stringify(message))
    } catch (e) {
        console.error("Error sending message:", e);
    }
}

function sendMessageToAndroidStandalone(message) {
    console.log("Message sent to Android (Standalone URL Method)");
    
    try {
        // Convert message to JSON string if it's an object
        const messageStr = typeof message === 'string' ? message : JSON.stringify(message);
        
        // Encode the message for URL transmission
        const encodedMessage = encodeURIComponent(messageStr);
        
        // Create the custom URL scheme for communication
        const communicationUrl = `trufsdk://message?data=${encodedMessage}`;
        
        console.log("Sending via URL:", communicationUrl);
        
        // Use hidden iframe approach to trigger URL interception without navigation
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = communicationUrl;
        document.body.appendChild(iframe);
        
        // Remove the iframe after a short delay
        setTimeout(() => {
            if (iframe.parentNode) {
                iframe.parentNode.removeChild(iframe);
            }
        }, 100);
        
    } catch (e) {
        console.error("Error sending message via URL:", e);
    }
}

function isValidMessage(message) {
    try {
        if (typeof message === 'string') {
            return true;
        }
        return typeof message === 'object' && message !== null;
    } catch (e) {
        return false;
    }
}

function sendMessageToIOS(message) {
    console.log("Message sent to iOS");
    window.webkit.messageHandlers.messageChannel.postMessage(message);
}

function sendMessageToWeb(message) {
    console.log("Message sent to Web");
    window.parent.postMessage(message, "*");
}

// Communication setup
export function setupCommunication() {
    console.log("Setting up communication...");

    // Initialize messagePort as null
    window.messagePort = null;
    window.messageQueue = [];

    return new Promise((resolve) => {
        window.addEventListener('message', function messageHandler(event) {
            // Log the event details for debugging
            console.log("Message received:", {
                origin: event.origin,
                hasData: !!event.data,
                hasPorts: !!event.ports,
                portsLength: event.ports?.length
            });

            // Accept messages from any origin during development
            if (event.ports && event.ports[0]) {
                window.messagePort = event.ports[0];
                window.messagePort.start();
                console.log("MessagePort successfully initialized");

                window.messagePort.onmessage = (event) => {
                    console.log("Received message through port:", event.data);
                };

                // Process queued messages
                if (window.messageQueue.length > 0) {
                    console.log(`Processing ${window.messageQueue.length} queued messages`);
                    [...window.messageQueue].forEach(message => {
                        sendMessageToAndroidNew(message);
                    });
                    window.messageQueue = [];
                }
                resolve();
            }

            // Handle initial data
            if (event.data) {
                try {
                    const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
                    if (data.token && data.codigoFluxoProcessamento) {
                        window.token = data.token;
                        window.codigoFluxoProcessamento = data.codigoFluxoProcessamento;
                        console.log('Initial data received:', data);
                    }
                } catch (error) {
                    console.warn('Error processing message data:', error);
                }
            }
        });
    });
}

export function isMessagePortReady() {
    return window.messagePort !== null && window.messagePort !== undefined;
}

// Optional: Add a way to wait for MessagePort to be ready
export function waitForMessagePort() {
    return new Promise((resolve) => {
        if (isMessagePortReady()) {
            resolve();
        } else {
            window.addEventListener('message', function handler(event) {
                if (event.ports && event.ports[0]) {
                    window.removeEventListener('message', handler);
                    resolve();
                }
            });
        }
    });
}

function handleIncomingMessage(event) {
    const message = event.data;
    console.log('Received message:', message);
    // Process message based on your needs
    // You can add specific message handling logic here
}

// Function to receive messages from Old Android
export function receiveMessageFromAndroid(message) {
    console.log("Message received from Android (Old Method):", message);
    // Process the message as needed
}

// Export token getter if needed
export function getToken() {
    return window.token;
}