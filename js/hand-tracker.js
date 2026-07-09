/* ============================================================
   Silence — LSF
   hand-tracker.js
   Wrapper MediaPipe Hands (UMD via CDN). Expose une API simple :
     - HandTracker.onResults(callback) : callback({multiHandLandmarks})
     - HandTracker.start(videoElement)
     - HandTracker.stop()
   ============================================================ */

(function () {
  "use strict";

  const MEDIAPIPE_VERSION = "0.4.1675469240";
  const MEDIAPIPE_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/hands@${MEDIAPIPE_VERSION}`;
  const CAMERA_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.3.1675466124`;

  const state = {
    hands: null,
    camera: null,
    listener: null,
    running: false,
    starting: false,
    lastResults: null,
  };

  function ensureGlobal(name) {
    if (!window[name]) {
      throw new Error(
        `[hand-tracker] Dépendance manquante : ${name}. Vérifie les scripts MediaPipe chargés dans index.html.`
      );
    }
    return window[name];
  }

  function createHands() {
    const Hands = ensureGlobal("Hands");
    const hands = new Hands({
      locateFile: (file) => `${MEDIAPIPE_BASE}/${file}`,
    });
    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.55,
      minTrackingConfidence: 0.5,
      selfieMode: true, // image miroir naturelle
    });
    hands.onResults((results) => {
      state.lastResults = results;
      if (typeof state.listener === "function") {
        try {
          state.listener(results);
        } catch (err) {
          console.error("[hand-tracker] listener error", err);
        }
      }
    });
    return hands;
  }

  async function start(videoEl) {
    if (state.running || state.starting) return;
    state.starting = true;

    try {
      if (!state.hands) state.hands = createHands();

      // CameraUtils démarre la webcam et tick {hands.send({image: videoEl})}
      const Camera = ensureGlobal("Camera");
      state.camera = new Camera(videoEl, {
        onFrame: async () => {
          if (state.hands && videoEl.videoWidth > 0) {
            await state.hands.send({ image: videoEl });
          }
        },
        width: 1280,
        height: 720,
      });
      await state.camera.start();
      state.running = true;
    } catch (err) {
      console.error("[hand-tracker] start failed", err);
      // On propage l'erreur pour que l'UI puisse afficher un message clair.
      state.running = false;
      throw err;
    } finally {
      state.starting = false;
    }
  }

  function stop() {
    try {
      if (state.camera && typeof state.camera.stop === "function") {
        state.camera.stop();
      }
    } catch (e) {
      /* noop */
    }
    state.camera = null;
    state.running = false;
    state.lastResults = null;
  }

  function onResults(listener) {
    state.listener = listener;
  }

  window.SilenceHandTracker = { start, stop, onResults };
})();
