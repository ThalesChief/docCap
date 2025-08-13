import { hideMessage, showMessage } from "./utils/message.js";
import init, { document_analyser } from "./flow/flowdoc.js";
import { debounce, isIOS, isMobile, playAudio } from "./utils.js";
import { receiveMessageFromAndroid, sendMessage, setupCommunication, } from "./communication.js";

var webCampRunning = false;
var shouldFaceUser = false;
var dst = null;
var resultarray = null;
var resultbuffer = null;
var width = 640;
var height = 480;
var NEURAL_WIDTH = 640;
var NEURAL_HEIGHT = 480;
var stream = null;
var CAM_WIDTH = 640;
var CAM_HEIGHT = 480;

var canvasCapture = null;
var ctxCapture = null;
var flexBox = null;
var canvasBoxDraw = null;
var canvasBoxDrawCtx = null;
var markGuide = null;

var postFrame = { imagensDocumento: [] };
var inferencePredict = true;
var permissionCapture = false;
var dtInference = Date.now();

var captureData = null;
var previewData = null;

const textClasse = document.getElementById("textCapture");
const captureButton = document.getElementById("buttonOK");
const resetButton = document.getElementById("buttonCancel");

const frameCapture = document.getElementById("frameCapture");
const countdown = document.getElementById("countdown");
const loadingRequest = document.getElementById("loadingRequest");

let canAnimate = true; // Variável para controlar a animação
let countdownInterval = null; // Referência do intervalo da contagem
let hasSimulated = false;
let hasPostedData = false;
let G_loadingRunning = true;
let G_documentCommunicationState = {};

let lastPlayedStatus = null; // Variável global para armazenar o último status de áudio tocado
let currentAudio = null; // Variável global para controlar o áudio em execução
let allowStatusAudio = false; // Evita áudios rápidos logo após initAudio
let lastAudioPlayTime = {}; // Armazena os tempos de execução de cada áudio

function initAudio() {
  // Toca o áudio inicial
  playAudio(window.config.audioPaths.starting);
  console.log("initAudio inicializado");

  // Evita que outros áudios sejam tocados por 2 segundos
  setTimeout(() => {
    allowStatusAudio = true;
  }, 1000);
}

// Função debounce para evitar múltiplas chamadas de áudio seguidas
const debouncedPlayAudio = debounce((audioFile) => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  playAudio(audioFile);
}, 700);

window.receiveMessageFromAndroid = receiveMessageFromAndroid;

// Initialize communication
async function beginCommunication() {
  // createArrows();

  try {
    await setupCommunication();

    // Test the communication
    sendMessage({ message: "Test message from initialization" });
  } catch (error) {
    console.error("Error during initialization:", error);
  }
}

// Call createArrows after the DOM is loaded
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", beginCommunication);
} else {
  beginCommunication();
}

async function initAutomata() {
  await init();
}
initAudio();
initAutomata();

function adjustDisplaySize(settings) {
  CAM_HEIGHT = settings.height;
  CAM_WIDTH = settings.width;
  canvasBoxDraw.width = settings.width;
  canvasBoxDraw.height = settings.height;
  const container = {
    width: window.innerWidth, //settings.width,
    height: window.innerHeight, //settings.height,
  };

  const videoRatio = settings.height / settings.width;
  let width, height;

  if (container.height * videoRatio > container.width) {
    height = container.height;
    width = container.width;
  } else {
    width = container.width;
    height = container.height;
  }
  const commonStyles = {
    width: `${width}px`,
    height: `${height}px`,
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    objectFit: "cover",
  };

  markGuide.style.width = `${width}px`;
  markGuide.style.height = `${height}px`;
  Object.assign(video.style, commonStyles);
  Object.assign(canvasBoxDraw.style, commonStyles);
}

function enableCam() {
  const video = document.querySelector("video");

  // Mantém o vídeo invisível para evitar o efeito de zoom repentino
  video.style.visibility = "hidden";
  video.style.opacity = "0";

  const constraints = {
    video: {
      facingMode: "environment",
      width: { ideal: 1280 },
      height: { ideal: 720 },
    },
  };
  navigator.mediaDevices
    .getUserMedia(constraints)
    .then(function (mediaStream) {
      console.log("mediaStream", mediaStream);

      var video = document.querySelector("video");
      stream = mediaStream;
      video.srcObject = mediaStream;
      var settings = mediaStream.getVideoTracks()[0].getSettings();

      if (isIOS()) {
        const aspectRatio = settings.height / settings.width;
        if (aspectRatio < 1) {
          // Dimensions are swapped, fix them
          const settingsHeight = settings.height;
          const settingsWidth = settings.width;
          settings.width = settingsHeight;
          settings.height = settingsWidth;
        }
      }

      adjustDisplaySize(settings);
      width = settings.width;
      height = settings.height;
      video.onloadedmetadata = function (e) {
        video.play();
        setTimeout(() => {
          video.style.visibility = "visible";
          video.style.opacity = "1";
        }, 100); // Pequeno delay para suavizar a transição
      };
    })
    .catch(function (err) {
      console.log(err.message);
    });
}

if (!window.config) {
  window.config = {
    messages: {
      captureAnotherFace: "Capture a outra face do documento",
      aproximeSe: "Aproxime o documento",
      faceClose: "Afaste o documento",
      notDocumentDetected: "Alinhe o documento com a tela",
    },
    timers: {
      messageDuration: 3000, // 3 seconds default
    },
    audioPaths: {
      starting: "./audios/iniciando_captura.mp3",
      zoomInDocument: "./audios/aproxime_doc_tela.mp3",
      zoomOutDocument: "./audios/afaste_documento.mp3",
      centerDocument: "./audios/centralize_doc_imagem.mp3",
      useValidDocument: "./audios/use_doc_valido.mp3",
      captureAnotherFace: "./audios/mostre_outra_face.mp3",
      analyzing: "./audios/analisando.mp3"
    },
    mapTextDoc: {
      "cnhfront": "CNH - Frente",
      "cnhback": "CNH - Verso",
      "rgfront": "RG - Frente",
      "rgback": "RG - Verso",
      "dnifront": "DNI - Frente",
      "dniback": "DNI - Verso",
      "cinfront": "CIN - Frente",
      "cinback": "CIN - Verso",
      "cin": "CIN - Completo",
      "cnh": "CNH - Completo",
      "rg": "RG - Completo",
      "dni": "DNI Completo"
    }
  };
}

async function interfaceDoc(analyser) {
  // Get messages from config or use defaults
  const messages = window.config?.messages;

  const showRotatedMessage = (message) => {
    try {
      const messageContainer = document.querySelector(".message-container");
      if (messageContainer && isMobile()) {
        messageContainer.classList.add("mobile-message");
      }
      showMessage(message);
    } catch (error) {
      console.error("Error showing rotated message:", error);
      showMessage(message);
    }
  };

  const handleStatusChange = (status, audioPath, message) => {
    if (
      allowStatusAudio &&
      lastPlayedStatus !== status &&
      audioPath &&
      window.config?.audioPaths?.[audioPath]
    ) {
    const now = Date.now();
      const lastTime = lastAudioPlayTime[audioPath] || 0;

      // Evita tocar o mesmo áudio em menos de 3 segundos
      if (now - lastTime > 3000) {
        debouncedPlayAudio(window.config.audioPaths[audioPath]);
        lastAudioPlayTime[audioPath] = now;
      lastPlayedStatus = status;
      }
    }

    if (message) {
    showRotatedMessage(message);
    }
  };

  const defaultMessages = {
    captureAnotherFace: messages?.captureAnotherFace || "Capture a outra face do documento",
    zoomIn: messages?.zoomInDocument || "Aproxime o documento",
    zoomOut: messages?.zoomOutDocument || "Afaste o documento",
    centerDocument: messages?.centerDocument || "Centralize o documento",
    notDocumentDetected: messages?.notDocumentDetected || "Apresente um documento válido",
  };

  if (analyser.result && analyser.result !== "no_document_detected") {
      hideMessage();
  }

  if (analyser["state"] === "capture_another_face") {
          handleStatusChange(
      "capture_another_face",
      "captureAnotherFace",
      defaultMessages.captureAnotherFace
          );
  } else if (analyser["state"] === "zoom_in") {
    handleStatusChange("zoom_in", "zoomInDocument", defaultMessages.zoomIn);
  } else if (analyser["state"] === "zoom_out") {
    handleStatusChange("zoom_out", "zoomOutDocument", defaultMessages.zoomOut);
  } else if (analyser["state"] === "center_document") {
          handleStatusChange(
      "center_document",
      "centerDocument",
      defaultMessages.centerDocument
    );
  } else if (analyser["state"] === "no_document_detected") {
    if (lastPlayedStatus !== "no_document_detected") {
          handleStatusChange(
        "no_document_detected",
        "useValidDocument",
        defaultMessages.notDocumentDetected
      );
      }

    showRotatedMessage(defaultMessages.notDocumentDetected);
  }
}

function useCapture() {
  permissionCapture = false;
  postFrame["imagensDocumento"].push({
    base64: captureData,
    dtGeracao: dtInference,
  });
  let r = document_analyser(-1, permissionCapture);
  validadePicture.classList.add("invisible");
  inferencePredict = true;
  allowStatusAudio = true;
}

function newCapture() {
  permissionCapture = false;
  captureData = null;
  previewData = null;
  validadePicture.classList.add("invisible");
    inferencePredict = true;
  allowStatusAudio = true;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function encodeCapturedFrame(data) {
  let capturedFrameEncoded = data.replace(/^data:(.*;base64,)?/, "");
  if (capturedFrameEncoded.length % 4 > 0) {
    capturedFrameEncoded += "=".repeat(4 - (capturedFrameEncoded.length % 4));
  }
  return capturedFrameEncoded;
}

function readBuffer(r) {
  let b = _getmessage();
  let p = JSON.parse(UTF8ToString(b));

  const scale = {
    x: canvasBoxDraw.width / NEURAL_WIDTH,
    y: canvasBoxDraw.height / NEURAL_HEIGHT,
  };
  return {
    x: p[0] * scale.x,
    y: p[1] * scale.y,
    width: (p[2] - p[0]) * scale.x,
    height: (p[3] - p[1]) * scale.y,
    r: r,
    p: p,
  };
}

function debugscreen(boxdraw, analyser) {
  let rois_box = boxdraw.p[2] * boxdraw.p[3];
  let rois_max = (NEURAL_WIDTH - 6) * (NEURAL_HEIGHT - 6);
  let proportion = 0;
  if (rois_max > 0) {
    proportion = rois_box / rois_max;
  }

  var ctx = canvasBoxDrawCtx;
  ctx.font = "20px Arial";
  ctx.fillStyle = "white";
  ctx.fillText("Box Draw x: " + boxdraw.x, 30, 20);
  ctx.fillText("Box Draw y: " + boxdraw.y, 30, 40);
  ctx.fillText("Box Draw w: " + boxdraw.width, 30, 60);
  ctx.fillText("Box Draw h: " + boxdraw.height, 30, 80);
  ctx.fillText("Neural Result: " + boxdraw.r, 30, 100);
  ctx.fillText("Video Neural Width: " + NEURAL_WIDTH, 30, 120);
  ctx.fillText("Video Neural Height: " + NEURAL_HEIGHT, 30, 140);
  ctx.fillText("Canvas Draw Width: " + canvasBoxDraw.width, 30, 160);
  ctx.fillText("Canvas Draw Height: " + canvasBoxDraw.height, 30, 180);
  ctx.fillText("Box Neural X: " + boxdraw.p[0], 30, 200);
  ctx.fillText("Box Neural Y: " + boxdraw.p[1], 30, 220);
  ctx.fillText("Box Neural Width: " + boxdraw.p[2], 30, 240);
  ctx.fillText("Box Neural Height: " + boxdraw.p[3], 30, 260);
  ctx.fillText("Analyser Status: " + analyser["status"], 30, 280);
  ctx.fillText("Analyser Valid: " + analyser["valid"], 30, 300);
  ctx.fillText("Analyser Detect: " + analyser["detect"], 30, 320);
  ctx.fillText("Analyser Capture: " + analyser["capture"], 30, 340);
  ctx.fillText("Analyser Captured: " + analyser["captured"], 30, 360);
  ctx.fillText("Analyser Finashed: " + analyser["finashed"], 30, 380);
  ctx.fillText("Analyser Freezer: " + analyser["freezer"], 30, 400);
  ctx.fillText("Analyser State: " + analyser["state"], 30, 420);
  ctx.fillText("JS Proportion: " + proportion, 30, 440);
  ctx.fillText("Canvas Offset X: " + ctx.shadowOffsetX, 30, 460);
  ctx.fillText("Canvas Offset Y: " + ctx.shadowOffsetX, 30, 480);
}

function drawBox(boxdraw, color) {
  canvasBoxDrawCtx.clearRect(0, 0, canvasBoxDraw.width, canvasBoxDraw.height);

  // Configura a cor da borda e preenchimento
  if (color == "red") {
    canvasBoxDrawCtx.strokeStyle = "red"; // Cor da borda
    canvasBoxDrawCtx.lineWidth = 3; // Espessura da borda
    canvasBoxDrawCtx.fillStyle = "rgba(255, 0, 0, 0.2)"; // Preenchimento vermelho transparente
  }
  if (color == "green") {
    canvasBoxDrawCtx.strokeStyle = "green"; // Cor da borda
    canvasBoxDrawCtx.lineWidth = 3; // Espessura da borda
    canvasBoxDrawCtx.fillStyle = "rgba(0, 255, 0, 0.2)"; // Preenchimento verde transparente
  }
  // Desenha o retângulo
  canvasBoxDrawCtx.fillRect(
    boxdraw.x,
    boxdraw.y,
    boxdraw.width,
    boxdraw.height
  ); // Preenche o retângulo
  canvasBoxDrawCtx.strokeRect(
    boxdraw.x,
    boxdraw.y,
    boxdraw.width,
    boxdraw.height
  ); // Desenha a borda
}

async function detect() {
  let res = "";
  if (inferencePredict) {
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempCtx = tempCanvas.getContext("2d");
    tempCtx.drawImage(video, 0, 0, width, height);
    const neuralcanvas = document.createElement("canvas");
    neuralcanvas.width = NEURAL_WIDTH;
    neuralcanvas.height = NEURAL_HEIGHT;
    const neuralctx = neuralcanvas.getContext("2d");
    neuralctx.drawImage(
      video,
      0,
      0,
      CAM_WIDTH,
      CAM_HEIGHT,
      0,
      0,
      NEURAL_WIDTH,
      NEURAL_HEIGHT
    );
    let neuraldata = neuralctx.getImageData(0, 0, NEURAL_WIDTH, NEURAL_HEIGHT);
    if (dst != null) {
      _free(dst);
      dst = null;
    }
    dst = _malloc(neuraldata.data.length);

    HEAPU8.set(neuraldata.data, dst);
    dtInference = Date.now();
    let r = _detect(dst, NEURAL_WIDTH, NEURAL_HEIGHT);
    let analyser = document_analyser(r, permissionCapture);
    interfaceDoc(analyser);

    if (analyser["detect"]) {
      let boxdraw = readBuffer(r);
      drawBox(boxdraw, analyser["valid"] ? "green" : "red"); // Chama a função para desenhar no canvas
      //debugscreen(boxdraw, analyser);
    } else {
      canvasBoxDrawCtx.clearRect(
        0,
        0,
        canvasBoxDraw.width,
        canvasBoxDraw.height
      );
    }

    if (analyser["valid"]) {
      canAnimate = true;
      if (!hasSimulated) {
        simulateCapture();
        hasSimulated = true; // Marca que a função já foi chamada.
      }
    } else {
      canAnimate = false;
      hasSimulated = false;
    }

    if (analyser["capture"]) {
      res = window.config["mapTextDoc"][analyser["captured"]];
      captureData = encodeCapturedFrame(tempCanvas.toDataURL("image/jpeg"));

      console.log("Window size:", window.innerWidth, window.innerHeight);

      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      const videoAspectRatio = tempCanvas.width / tempCanvas.height;
      const screenAspectRatio = windowWidth / windowHeight;

      let drawWidth, drawHeight;

      if (videoAspectRatio > screenAspectRatio) {
        // A imagem é mais larga que a tela, ajusta a altura
        drawHeight = windowHeight;
        drawWidth = drawHeight * videoAspectRatio;
      } else {
        // A imagem é mais alta que a tela, ajusta a largura
        drawWidth = windowWidth;
        drawHeight = drawWidth / videoAspectRatio;
      }

      // Define o tamanho do canvasCapture para cobrir toda a tela
      canvasCapture.width = windowWidth;
      canvasCapture.height = windowHeight;

      // Desenha a imagem mantendo a proporção correta
      const offsetX = (windowWidth - drawWidth) / 2;
      const offsetY = (windowHeight - drawHeight) / 2;

      ctxCapture.clearRect(0, 0, canvasCapture.width, canvasCapture.height);
      ctxCapture.drawImage(
        tempCanvas,
        0,
        0,
        tempCanvas.width,
        tempCanvas.height, // Fonte (imagem capturada)
        offsetX,
        offsetY,
        drawWidth,
        drawHeight // Destino (canvasCapture)
      );

      validadePicture.classList.toggle("invisible", false);
      inferencePredict = false;
      textClasse.innerHTML = res;
    }

    if (analyser["finashed"] && !hasPostedData) {
      hasPostedData = true;
      allowStatusAudio = false; // Bloqueia outros áudios

      // Para a câmera
      if (stream) {
        let tracks = stream.getTracks();
        tracks.forEach((track) => track.stop()); // Para cada faixa de mídia (vídeo)
      }

      // Remove a referência do vídeo para liberar a câmera
      const video = document.querySelector("video");
      if (video) {
        video.srcObject = null;
      }

      // Reproduz apenas o áudio de análise
      playAudio(window.config.audioPaths.analyzing);

      // ONLY CHANGE: Instead of posting to server, return results directly to mobile app
      loadingRequest.classList.remove("invisible");

      try {
        // Prepare the result data for mobile apps
        const resultData = {
          success: true,
          documentImages: postFrame["imagensDocumento"],
          timestamp: new Date().toISOString(),
          message: "Document capture completed successfully"
        };

        console.log("Document capture completed. Sending results to mobile app:", resultData);

        // Send results directly to mobile app instead of server
        G_documentCommunicationState.captureCompleted = true;
        G_documentCommunicationState.resultData = resultData;
          await sendMessage(G_documentCommunicationState);
        
        delete G_documentCommunicationState.captureCompleted;
        delete G_documentCommunicationState.resultData;
          loadingRequest.classList.add("invisible");

        // For web browser testing, also log the results
        console.log("STANDALONE VERSION: Document capture results:", resultData);
        
      } catch (error) {
        console.error("Error sending results to mobile app:", error);
        
        // Send error message to mobile app
        G_documentCommunicationState.captureCompleted = false;
        G_documentCommunicationState.error = error.message;
        await sendMessage(G_documentCommunicationState);
        
        delete G_documentCommunicationState.captureCompleted;
        delete G_documentCommunicationState.error;
        loadingRequest.classList.add("invisible");
      }
    }
  }
  return res;
}

var predictWebcam = async function () {
  if (video.paused || video.ended) return;

  // let videoRatio = video.videoHeight / video.videoWidth;
  // video.style.width = "100%";
  // video.style.height = "100%";
  // canvasBoxDraw.style.width = video.videoWidth + "px";
  // canvasBoxDraw.style.height = video.videoWidth * videoRatio + "px";
  // canvasBoxDraw.width = video.videoWidth;
  // canvasBoxDraw.height = video.videoWidth * videoRatio;
  // //canvasBoxDrawCtx.fillRect(0, 0, width, height);
  canvasBoxDrawCtx.drawImage(video, 0, 0, width, height);
  if (G_loadingRunning) {
    G_documentCommunicationState.isLoadingCancelled = true;
    await sendMessage(G_documentCommunicationState);
    delete G_documentCommunicationState.isLoadingCancelled;
    G_loadingRunning = false;
  }
  markGuide.classList.remove("invisible");
  trufFlag.classList.remove("invisible");
  //let resultsdoc =
  detect();
  window.requestAnimationFrame(predictWebcam);
};

captureButton.addEventListener("click", useCapture);
resetButton.addEventListener("click", newCapture);

window.addEventListener("DOMContentLoaded", function () {
  Liveness.classList.remove("invisible");
  var isStreaming = false;
  var video = document.getElementById("video");
  flexBox = document.querySelector(".flexBox");
  canvasCapture = document.getElementById("canvasCapture");
  ctxCapture = canvasCapture.getContext("2d");
  markGuide = document.getElementById("markGuide");
  canvasBoxDraw = document.getElementById("box-draw");
  canvasBoxDrawCtx = canvasBoxDraw.getContext("2d", { willReadFrequently: true });

  // video.addEventListener(
  //   "canplay",
  //   function (e) {
  //     if (!isStreaming) {
  //       if (video.videoWidth > 0)
  //       {
  //         // canvasBoxDraw.setAttribute("width", video.videoWidth);
  //         // canvasBoxDraw.setAttribute("height", video.videoHeight);
  //         markGuide.style.width = canvasBoxDraw.offsetWidth + "px";
  //         markGuide.style.height = canvasBoxDraw.offsetHeight;
  //         +"px";
  //       }
  //       isStreaming = true;
  //     }
  //   },
  //   false
  // );
  video.addEventListener("play", function () {
    var tempCanvas = document.createElement("canvas");
    tempCanvas.width = NEURAL_WIDTH;
    tempCanvas.height = NEURAL_HEIGHT;
    var tempCanvasCtx = tempCanvas.getContext("2d");
    tempCanvasCtx.drawImage(tempCanvas, 0, 0, NEURAL_WIDTH, NEURAL_HEIGHT);
    var id = tempCanvasCtx.getImageData(0, 0, NEURAL_WIDTH, NEURAL_HEIGHT);
    var d = id.data;

    if (wasmModuleLoaded) {
      mallocAndCallSFilter();
    } else {
      wasmModuleLoadedCallbacks.push(mallocAndCallSFilter);
    }

    function mallocAndCallSFilter() {
      if (dst != null) {
        _free(dst);
        dst = null;
      }

      dst = _malloc(d.length);
      predictWebcam();
    }
  });
  
  enableCam();
  const vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty("--vh", `${vh}px`);
});

function simulateCapture() {
  if (!canAnimate) return; // Verifica se pode animar

  // Inicia a contagem regressiva
  startCountdown(3, () => {
    if (!canAnimate) return; // Verifica novamente se pode animar

    setTimeout(() => {
      if (!hasSimulated) return;
      permissionCapture = true;
    }, 500);
  });
}

function startCountdown(seconds, callback) {
  let current = seconds;
  clearInterval(countdownInterval); // Garante que não há outra contagem ativa

  countdownInterval = setInterval(() => {
    if (!canAnimate) {
      clearInterval(countdownInterval); // Pausa a contagem se canAnimate for false
      return;
    }
    countdown.textContent = current;
    countdown.style.animation = "none";
    void countdown.offsetWidth; // Reinicia a animação
    countdown.style.animation = "fade-in-out 1s ease-in-out forwards";

    if (current <= 0) {
      clearInterval(countdownInterval);
      countdown.textContent = "";
      if (callback) callback();
    }
    current--;
  }, 1000);
}
