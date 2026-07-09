/* ============================================================
   Silence — LSF
   sign-detector.js
   Détection heuristique robuste de lettres LSF depuis les 21 landmarks
   MediaPipe Hands. Adaptations :
   - palmSize 2D (dist poignet -> index MCP) pour rester stable
   - scoring continu U/V (transition douce)
   - lettre A : on exige un poing serré (TIP proches du poignet)
   - lettre D : pouce-majeur uniquement
   - extension du pouce : distance THUMB_TIP -> PINKY_MCP (bord palmaire)
   - grace period 300 ms pour éviter les resets dus aux décrochages
   ============================================================ */

(function () {
  "use strict";

  const WRIST = 0,
    THUMB_CMC = 1,
    THUMB_MCP = 2,
    THUMB_IP = 3,
    THUMB_TIP = 4,
    INDEX_MCP = 5,
    INDEX_PIP = 6,
    INDEX_DIP = 7,
    INDEX_TIP = 8,
    MIDDLE_MCP = 9,
    MIDDLE_PIP = 10,
    MIDDLE_DIP = 11,
    MIDDLE_TIP = 12,
    RING_MCP = 13,
    RING_PIP = 14,
    RING_DIP = 15,
    RING_TIP = 16,
    PINKY_MCP = 17,
    PINKY_PIP = 18,
    PINKY_DIP = 19,
    PINKY_TIP = 20;

  function dist2(a, b) {
    const dx = a.x - b.x,
      dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  // Taille de référence anatomique (2D, plus stable que dist3 avec z).
  function palmSize(lm) {
    return Math.max(0.05, dist2(lm[WRIST], lm[INDEX_MCP]));
  }

  /**
   * Extension d'un doigt "long" : la distance poignet -> TIP doit être
   * notablement plus grande que poignet -> PIP, ET le TIP doit être
   * nettement plus loin que la paume de référence.
   *
   * On combine les deux critères : si l'un passe, on est étendu.
   * Cela tolère les doigts légèrement fléchis (utile pour B + D).
   */
  function isFingerExtended(lm, tipIdx, pipIdx) {
    const palm = palmSize(lm);
    const dTipToWrist = dist2(lm[WRIST], lm[tipIdx]);
    const dPipToWrist = dist2(lm[WRIST], lm[pipIdx]);
    const ratio = dTipToWrist / Math.max(0.001, dPipToWrist);
    const absExt = dTipToWrist > palm * 1.55;
    const ratioExt = ratio > 1.25;
    return absExt || ratioExt;
  }

  /**
   * Pouce : on regarde l'écart entre la pointe du pouce et le bord de
   * la paume (PINKY_MCP). Quand le pouce est tendu sur le côté, cet
   * écart est maximal. Quand il est replié sur la paume, il fond.
   */
  function isThumbExtended(lm) {
    const palm = palmSize(lm);
    const reach = dist2(lm[THUMB_TIP], lm[PINKY_MCP]);
    return reach > palm * 1.05;
  }

  function fingerStates(lm) {
    return {
      thumb: isThumbExtended(lm),
      index: isFingerExtended(lm, INDEX_TIP, INDEX_PIP),
      middle: isFingerExtended(lm, MIDDLE_TIP, MIDDLE_PIP),
      ring: isFingerExtended(lm, RING_TIP, RING_PIP),
      pinky: isFingerExtended(lm, PINKY_TIP, PINKY_PIP),
    };
  }

  function spread2(lm, a, b) {
    return dist2(lm[a], lm[b]) / palmSize(lm);
  }

  /**
   * Cible : un doigt "long" est replié si sa pointe est revenue près
   * du poignet (distance ~ < palmSize * 1.0). Plus strict que ne pas
   * être "extended".
   */
  function isFingerCurled(lm, tipIdx) {
    const palm = palmSize(lm);
    const dTipToWrist = dist2(lm[WRIST], lm[tipIdx]);
    return dTipToWrist < palm * 1.05;
  }

  /** D : index tendu + pouce pointe contre majeur (pas besoin des 4 bouts). */
  function isDShape(lm) {
    const palm = palmSize(lm);
    const dToMid = dist2(lm[THUMB_TIP], lm[MIDDLE_TIP]);
    const dToMidPip = dist2(lm[THUMB_TIP], lm[MIDDLE_PIP]);
    const close = Math.min(dToMid, dToMidPip);
    return close < palm * 0.4;
  }

  /** A : poing vrai — bouts des 4 doigts longs ramenés près du poignet. */
  function isTightFist(lm) {
    const palm = palmSize(lm);
    const c = (
      isFingerCurled(lm, INDEX_TIP) &&
      isFingerCurled(lm, MIDDLE_TIP) &&
      isFingerCurled(lm, RING_TIP) &&
      isFingerCurled(lm, PINKY_TIP)
    );
    return c && dist2(lm[INDEX_TIP], lm[WRIST]) < palm * 1.1;
  }

  const LETTERS = ["A", "B", "V", "L", "Y", "W", "I", "U", "D", "Cinq"];

  function score(letter, lm, fs) {
    const indexMidSpread = spread2(lm, INDEX_TIP, MIDDLE_TIP);

    const fourUpNoThumb =
      !fs.thumb && fs.index && fs.middle && fs.ring && fs.pinky;
    const allFourCurled =
      !fs.index && !fs.middle && !fs.ring && !fs.pinky;
    const onlyIndex = !fs.thumb && fs.index && !fs.middle && !fs.ring && !fs.pinky;
    const onlyMiddle = !fs.thumb && !fs.index && fs.middle && !fs.ring && !fs.pinky;
    const onlyPinky = !fs.thumb && !fs.index && !fs.middle && !fs.ring && fs.pinky;
    const twoUp = !fs.thumb && fs.index && fs.middle && !fs.ring && !fs.pinky;
    const threeUp = !fs.thumb && fs.index && fs.middle && fs.ring && !fs.pinky;
    const lShape = fs.thumb && fs.index && !fs.middle && !fs.ring && !fs.pinky;
    const yShape = fs.thumb && !fs.index && !fs.middle && !fs.ring && fs.pinky;
    const fiveUp = fs.thumb && fs.index && fs.middle && fs.ring && fs.pinky;

    switch (letter) {
      case "A": {
        if (!allFourCurled) return 0.05;
        return isTightFist(lm) ? 0.95 : 0.55;
      }

      case "B":
        if (!fourUpNoThumb) return 0.06;
        return 0.92;

      case "V": {
        if (!twoUp) return 0.05;
        // Plus écarté = plus V. Transitions continues.
        const s = Math.max(0, Math.min(1, (indexMidSpread - 0.55) / 0.55));
        return 0.55 + 0.4 * s;
      }

      case "U": {
        if (!twoUp) return 0.05;
        // Plus serré = plus U. Symétrique de V.
        if (indexMidSpread < 0.5) return 0.95;
        if (indexMidSpread > 0.85) return 0.25;
        return 0.95 - ((indexMidSpread - 0.5) / 0.35) * 0.7;
      }

      case "L":
        return lShape ? 0.93 : 0.05;

      case "Y":
        return yShape ? 0.93 : 0.05;

      case "W":
        return threeUp ? 0.92 : 0.1;

      case "I":
        return onlyPinky ? 0.92 : 0.05;

      case "D": {
        if (!onlyIndex) return 0.15;
        return isDShape(lm) ? 0.95 : 0.4;
      }

      case "Cinq":
        return fiveUp ? 0.92 : 0.1;
    }
    return 0;
  }

  function detect(results) {
    if (!results || !results.multiHandLandmarks || !results.multiHandLandmarks.length) {
      return null;
    }
    const lm = results.multiHandLandmarks[0];
    const fs = fingerStates(lm);

    let best = { letter: null, score: 0 };
    for (const L of LETTERS) {
      const s = score(L, lm, fs);
      if (s > best.score) best = { letter: L, score: s };
    }

    const all = LETTERS
      .map((L) => ({ letter: L, score: score(L, lm, fs) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    return { letter: best.letter, score: best.score, states: fs, all, landmarks: lm };
  }

  /**
   * Machine à états avec "grace period" : on accepte une chute de score
   * ou un changement de lettre pendant ~GRACE_MS avant d'abandonner.
   * Évite les resets complets dus aux décrochages MediaPipe.
   */
  const CONFIRM_THRESHOLD = 0.78;
  const HOLD_MS = 900;
  const GRACE_MS = 320;

  function createHoldDetector() {
    let candidate = null;
    let startedAt = 0;
    let lastGoodAt = 0;
    let confirmedLetter = null;

    return {
      tick(detection, now) {
        if (confirmedLetter && (!detection || detection.letter !== confirmedLetter)) {
          // Une fois confirmé, on ne réinitialise qu'après une perte longue.
          if (!detection || detection.score < 0.5) {
            if (now - lastGoodAt > GRACE_MS * 2) confirmedLetter = null;
            return { progress: 1, holding: confirmedLetter, confirmed: null };
          }
        }

        if (!detection || !detection.letter || detection.score < 0.5) {
          if (candidate && now - lastGoodAt > GRACE_MS) {
            candidate = null;
            startedAt = 0;
          }
          return {
            progress: startedAt ? Math.min(1, (now - startedAt) / HOLD_MS) : 0,
            holding: candidate,
            confirmed: null,
          };
        }

        const detected = detection.letter;
        if (detected !== candidate) {
          candidate = detected;
          startedAt = now;
        }

        if (detection.score >= CONFIRM_THRESHOLD) {
          lastGoodAt = now;
          const elapsed = now - startedAt;
          if (elapsed >= HOLD_MS) {
            confirmedLetter = candidate;
            return { progress: 1, holding: candidate, confirmed: candidate };
          }
          return { progress: Math.min(1, elapsed / HOLD_MS), holding: candidate, confirmed: null };
        }

        lastGoodAt = now;
        return { progress: Math.min(1, (now - startedAt) / HOLD_MS), holding: candidate, confirmed: null };
      },
      reset() {
        candidate = null;
        startedAt = 0;
        lastGoodAt = 0;
        confirmedLetter = null;
      },
      get confirmed() {
        return confirmedLetter;
      },
    };
  }

  window.SilenceSignDetector = {
    LETTERS,
    detect,
    createHoldDetector,
    HOLD_MS,
    CONFIRM_THRESHOLD,
    GRACE_MS,
  };
})();
