
export function isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

export function isIOS() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

/*export function sendMessage(message) {
  console.log("sending message to Swift or Android");
  if (window.flutter_inappwebview) {
    console.log("Mensagem enviada para Flutter");
    window.flutter_inappwebview.callHandler("flutter_receiver", message);
  } else if (window.Android) {
    console.log("Mensagem enviada para Android");
    window.Android.postMessage(message);
  } else if (
    window.webkit &&
    window.webkit.messageHandlers &&
    window.webkit.messageHandlers.messageChannel
  ) {
    console.log("Mensagem enviada para iOS");
    window.webkit.messageHandlers.messageChannel.postMessage(message);
  } else if (window.parent) {
    console.log("Mensagem enviada para WEBBROWSER", message);
    window.parent.postMessage(message, "*");
  } else {
    console.log("No native interfaces found.", window.parent);
  }
}*/

// REMOVED: postData function to eliminate server dependencies

// Audio functionality
let currentAudio = null;
let audioContext;        // Stores the audio context instance
let currentBuffer;       // Stores the decoded audio data
let currentSource;       // Stores the current audio source node
let currentAudioSrc;     // Keeps track of the current audio file URL

// Function to load and decode audio file
async function loadAudio(url) {
    // Create AudioContext if it doesn't exist
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        // This creates a new audio processing graph for handling audio operations
    }

    // Fetch the audio file
    const response = await fetch(url);
    // Convert it to ArrayBuffer
    const arrayBuffer = await response.arrayBuffer();
    // Decode the audio data
    return await audioContext.decodeAudioData(arrayBuffer);
}

export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

export async function playAudio(audioFile) {
    try {
        // Ensure AudioContext exists
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }

        // Don't replay if same audio is already playing
        if (currentAudioSrc === audioFile && currentSource) {
            return;
        }

        // Stop current audio if a different audio file is requested
        if (currentSource && currentAudioSrc !== audioFile) {
            currentSource.stop();
        }

        // Load and cache audio buffer if it's a new audio file
        if (!currentBuffer || currentAudioSrc !== audioFile) {
            currentBuffer = await loadAudio(audioFile);
            currentAudioSrc = audioFile;
        }

        // Create a new audio source node
        currentSource = audioContext.createBufferSource();
        // Attach the decoded audio data
        currentSource.buffer = currentBuffer;

        // Create a gain node for volume control
        const gainNode = audioContext.createGain();
        // Start with very low volume (0.01)
        gainNode.gain.setValueAtTime(0.01, audioContext.currentTime);
        // Gradually increase volume to 1 over 0.5 seconds
        gainNode.gain.linearRampToValueAtTime(1, audioContext.currentTime + 0.5);

        // Connect the nodes: Source -> Gain -> Destination
        currentSource.connect(gainNode);
        gainNode.connect(audioContext.destination);
        // Start playing immediately (0 seconds offset)
        currentSource.start(0);

        // Cleanup when audio finishes
        currentSource.onended = () => {
            currentSource = null;
            currentAudioSrc = null;
        };
    } catch (error) {
        console.error("Error playing audio:", error);
    }
}

// Função para codificar a imagem capturada
export function encodeCapturedFrame(video, canvasElement, canvasCtx) {
    canvasCtx.drawImage(video, 0, 0, canvasElement.width, canvasElement.height);
    let capturedFrame = canvasElement.toDataURL("image/jpeg");
    let capturedFrameEncoded = capturedFrame.replace(/^data:(.*;base64,)?/, "");
    if (capturedFrameEncoded.length % 4 > 0) {
        capturedFrameEncoded += "=".repeat(4 - (capturedFrameEncoded.length % 4));
    }
    return capturedFrameEncoded;
}

// Sleep function for any timing needs
export function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
