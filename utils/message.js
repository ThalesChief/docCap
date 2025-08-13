// Simple message utilities for document capture UI

let messageTimeout = null;

export function showMessage(message) {
    console.log("Showing message:", message);
    
    // Try to find existing message container or create one
    let messageContainer = document.querySelector('.message-container');
    
    if (!messageContainer) {
        messageContainer = document.createElement('div');
        messageContainer.className = 'message-container';
        messageContainer.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background-color: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 500;
            z-index: 1000;
            max-width: 300px;
            text-align: center;
            word-wrap: break-word;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            transition: opacity 0.3s ease-in-out;
        `;
        document.body.appendChild(messageContainer);
    }
    
    messageContainer.textContent = message;
    messageContainer.style.display = 'block';
    messageContainer.style.opacity = '1';
    
    // Clear any existing timeout
    if (messageTimeout) {
        clearTimeout(messageTimeout);
    }
    
    // Auto-hide after 5 seconds (or use config if available)
    const hideDelay = window.config?.timers?.messageDuration || 5000;
    messageTimeout = setTimeout(() => {
        hideMessage();
    }, hideDelay);
}

export function hideMessage() {
    const messageContainer = document.querySelector('.message-container');
    
    if (messageContainer) {
        messageContainer.style.opacity = '0';
        setTimeout(() => {
            messageContainer.style.display = 'none';
        }, 300); // Wait for fade out transition
    }
    
    if (messageTimeout) {
        clearTimeout(messageTimeout);
        messageTimeout = null;
    }
}

// Add mobile-specific styling
export function addMobileMessageStyling() {
    const messageContainer = document.querySelector('.message-container');
    if (messageContainer) {
        messageContainer.classList.add('mobile-message');
        messageContainer.style.cssText += `
            top: 60px;
            font-size: 16px;
            padding: 16px 24px;
            max-width: calc(100vw - 40px);
        `;
    }
}