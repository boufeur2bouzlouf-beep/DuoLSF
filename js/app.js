/* ============================================================
   Silence — LSF
   app.js
   Routeur hash + vues : home, leçons, pratique (caméra), à propos.
   ============================================================ */
(function () {
  "use strict";

  const $app = document.getElementById("app");
  const $streak = document.getElementById("stat-streak");

  const SIGNS_SVG = {
    A: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="36" r="9"/><path d="M30 45 L30 52"/><path d="M39 32 L45 22"/></svg>',
    B: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 52 L22 14"/><path d="M22 16 L26 14"/><path d="M22 18 L28 14"/><path d="M22 20 L28 18"/></svg>',
    V: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 52 L24 10"/><path d="M30 52 L34 10"/></svg>',
    L: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 52 L22 18"/><path d="M22 18 L42 18"/></svg>',
    Y: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 52 L20 22"/><path d="M18 22 L12 18"/><path d="M22 52 L40 36"/></svg>',
    W: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 52 L22 10"/><path d="M28 52 L30 10"/><path d="M36 52 L38 12"/></svg>',
    I: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M30 52 L30 10"/></svg>',
    U: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M26 52 L26 10"/><path d="M32 52 L32 10"/></svg>',
    D: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="32" r="3"/><path d="M30 35 L30 52"/><circle cx="36" cy="28" r="3"/></svg>',
    Cinq: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 52 L22 10"/><path d="M26 52 L26 10"/><path d="M32 52 L32 10"/><path d="M38 52 L36 12"/><path d="M44 52 L40 16"/></svg>',
  };

  const LETTER_HINT = {
    A: "Poing fermé, pouce posé sur le côté.",
    B: "Quatre doigts tendus, pouce replié sur la paume.",
    V: "Index et majeur dressés en V, écartés.",
    L: "Pouce et index forment un L à angle droit.",
    Y: "Pouce et auriculaire tendus, paume vers l'avant.",
    W: "Index, majeur et annulaire dressés.",
    I: "Auriculaire seul, pointé vers le haut.",
    U: "Index et majeur dressés et serrés.",
    D: "Index tendu, les autres doigts touchent le pouce.",
    Cinq: "Main ouverte : tous les doigts écartés.",
  };

  function homeView() {
    return `
      <section class="section section--hero container">
        <div class="hero fade-in">
          <div class="hero__copy">
            <span class="eyebrow">Apprentissage de la LSF</span>
            <h1>Une langue silencieuse,<br/>apprise à mains nues.</h1>
            <p class="lede">
              Plante ta webcam, tends la main, et laisse la caméra vérifier
              ton signe. Trois courtes leçons pour démarrer, dix lettres
              détectées en temps réel. Aucune installation, aucune donnée
              envoyée : tout reste dans ton navigateur.
            </p>
            <div class="hero__actions">
              <a href="#/lecons" class="btn">Commencer</a>
              <a href="#/a-propos" class="link-arrow">Comprendre comment ça marche →</a>
            </div>
            <div class="hero__meta">
              <span><b>10</b> lettres LSF détectées</span>
              <span><b>3</b> courtes leçons</span>
              <span><b>100%</b> local, hors-ligne après chargement</span>
            </div>
          </div>
          <figure class="hero__art" aria-label="Illustration d'une main esquissant les lettres">
            <svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="60" cy="75" r="55" stroke="#e5e3dd" stroke-width="1" fill="none"/>
              <path d="M50 130 L50 50" />
              <path d="M50 50 L70 32" />
              <path d="M70 32 L70 60" />
              <path d="M70 50 Q88 40 90 70 Q92 100 78 110" />
              <path d="M30 95 Q35 130 50 130" />
              <text x="14" y="22" font-family="Fraunces, serif" font-size="9" fill="#8a8a86" letter-spacing="2">LSF</text>
              <text x="14" y="34" font-family="Fraunces, serif" font-size="6" fill="#8a8a86">Alphabet · leçon I</text>
            </svg>
            <figcaption class="hero__caption">
              <span>Alphabet LSF</span>
              <span>Illustration schématique</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <section class="section container">
        <div class="grid-3">
          <article class="card"><header class="card__head"><h2 class="card__title">01 · Lecture des doigts</h2></header><p class="muted">Le détecteur suit les vingt-et-un repères de ta main (MediaPipe Hands) et reconnaît dix lettres LSF.</p></article>
          <article class="card"><header class="card__head"><h2 class="card__title">02 · Confirmation par le geste</h2></header><p class="muted">Chaque lettre est tenue ~1 s pour être validée. Une fenêtre de grâce absorbe les décrochages.</p></article>
          <article class="card"><header class="card__head"><h2 class="card__title">03 · Série quotidienne</h2></header><p class="muted">Tes progrès — lettres validées, XP, série — sont conservés en local, jamais ailleurs.</p></article>
        </div>
      </section>
      <section class="section container">
        <header style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom: var(--sp-3);">
          <h2>Pour aller plus loin</h2>
          <a href="#/a-propos" class="link-arrow">Notes techniques</a>
        </header>
        <p class="lede">Prototype pédagogique. Pour un apprentissage sérieux, rien ne remplace un cours avec un·e enseignant·e sourd·e ou un·e interprète LSF.</p>
      </section>
    `;
  }

  function lessonsView() {
    const lessons = window.SILENCE_LESSONS;
    const rows = lessons.map((l, i) => {
      const p = window.SilenceStore.lessonProgress(l.id, l.items.length);
      const ratio = Math.round(p.ratio * 100);
      const done = p.done >= p.total && p.total;
      return `
        <article class="lesson-row">
          <span class="lesson-row__num">${String(i + 1).padStart(2, "0")}</span>
          <div>
            <div class="lesson-row__title">${l.title}</div>
            <div class="lesson-row__desc">${l.description}</div>
          </div>
          <div class="lesson-row__progress">${p.done}/${p.total} · ${ratio}%
            <div class="card__progress" style="width:140px; margin-top:6px;"><span style="width:${ratio}%"></span></div>
          </div>
          <a class="btn btn--ghost lesson-row__cta" href="#/lecon/${l.id}">${done ? "Refaire" : "Démarrer"}</a>
        </article>`;
    }).join("");
    return `
      <section class="section container">
        <div class="hero__copy fade-in" style="margin-bottom: var(--sp-4);">
          <span class="eyebrow">Leçons</span>
          <h1>Trois étapes, dix lettres.</h1>
          <p class="lede">Chaque leçon introduit trois ou quatre signes. Quand tu maintiens la bonne forme pendant ~1 seconde, la lettre est validée et tu passes à la suivante.</p>
        </div>
        ${rows}
      </section>
    `;
  }

  function practiceView(lesson) {
    const idx = 0;
    const letter = lesson.items[idx];
    const p = window.SilenceStore.lessonProgress(lesson.id, lesson.items.length);
    return `
      <section class="section container">
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom: var(--sp-3);">
          <div>
            <span class="eyebrow">${lesson.title}</span>
            <h1 style="font-size: clamp(1.8rem, 3vw, 2.4rem);" data-letter-title>Lettre ${letter}</h1>
          </div>
          <a class="link-arrow" href="#/lecons">← Toutes les leçons</a>
        </div>

        <div class="study">
          <div class="study__stage" id="study-stage">
            <video id="study-video" class="study__video" autoplay playsinline muted></video>
            <canvas id="study-canvas" class="study__canvas" width="640" height="480"></canvas>
            <div class="study__overlay" id="study-overlay">
              <div>
                <p><b>Autorise l'accès à la caméra</b> pour démarrer la leçon.</p>
                <p class="muted" style="margin-top:.5rem; font-size:.85rem;">Aucune image n'est envoyée : tout reste dans ton navigateur.</p>
                <button class="btn" id="start-camera" style="margin-top:1rem;">Activer la caméra</button>
              </div>
            </div>
            <span class="study__chip">Caméra locale</span>
            <span class="study__chip study__chip--status" id="study-status">Prêt</span>
          </div>

          <aside class="study__side">
            <div class="target">
              <div class="target__glyph" id="target-glyph">${SIGNS_SVG[letter] || ""}</div>
              <div>
                <div class="target__label" id="target-hint">${LETTER_HINT[letter] || "Reproduis la forme avec ta main."}</div>
              </div>
            </div>

            <div class="holdmeter">
              <div class="holdmeter__line"><span id="hold-label">Maintiens le signe</span><span id="hold-score" class="muted">—</span></div>
              <div class="holdmeter__bar"><span id="hold-bar" style="width:0%"></span></div>
              <div class="holdmeter__line"><span>Lettre ${idx + 1}/${lesson.items.length}</span><span id="lesson-progress">${p.done}/${p.total}</span></div>
            </div>

            <div>
              <div class="detection-line"><span class="streak-dot" id="det-dot"></span><span id="det-letter" class="muted">En attente…</span></div>
              <p class="muted" style="font-size:.85rem; margin-top:.5rem;">Astuce : place ta main face caméra, dans un environnement bien éclairé.</p>
            </div>

            <div class="study__controls">
              <button class="btn btn--small btn--ghost" id="skip-letter">Passer cette lettre</button>
              <button class="btn btn--small btn--ghost" id="stop-camera">Couper la caméra</button>
            </div>
          </aside>
        </div>

        <div class="divider"></div>
        <div class="statrow">
          <div class="statrow__cell"><span class="statrow__value">${p.done}</span><span class="statrow__label">Lettres validées</span></div>
          <div class="statrow__cell"><span class="statrow__value">${lesson.items.length - p.done}</span><span class="statrow__label">Restantes</span></div>
          <div class="statrow__cell"><span class="statrow__value" id="xp-display">${window.SilenceStore.get().xp}</span><span class="statrow__label">XP</span></div>
          <div class="statrow__cell"><span class="statrow__value">${window.SilenceStore.get().streak}</span><span class="statrow__label">Série (jours)</span></div>
        </div>
      </section>
    `;
  }

  function completeView(lesson) {
    const totalXP = window.SilenceStore.get().xp;
    return `
      <section class="section container">
        <div class="complete fade-in">
          <span class="eyebrow">Leçon terminée</span>
          <h1 class="complete__title">${lesson.title}</h1>
          <p class="complete__quote">« Le silence est aussi un langage. »</p>
          <div class="statrow" style="border:none; max-width: 36rem; margin: 0 auto;">
            <div class="statrow__cell"><span class="statrow__value">${lesson.items.length}</span><span class="statrow__label">Lettres apprises</span></div>
            <div class="statrow__cell"><span class="statrow__value">${totalXP}</span><span class="statrow__label">XP</span></div>
            <div class="statrow__cell"><span class="statrow__value">${window.SilenceStore.get().streak}</span><span class="statrow__label">Série</span></div>
          </div>
          <div style="display:inline-flex; gap:.75rem; margin-top: var(--sp-3);">
            <a href="#/lecons" class="btn btn--ghost">Toutes les leçons</a>
            <a href="#/" class="btn">Retour à l'accueil</a>
          </div>
        </div>
      </section>
    `;
  }

  function aboutView() {
    return `
      <section class="section container">
        <span class="eyebrow">À propos</span>
        <h1 style="margin: .5rem 0 var(--sp-4);">Le projet, en quelques mots.</h1>
        <div class="about">
          <div class="about__copy">
            <p><b>Silence</b> est un prototype web conçu pour s'initier à l'alphabet de la <b>langue des signes française</b> sans inscription et sans serveur. Le détecteur embarqué observe la forme de ta main via la webcam et tente d'identifier le signe que tu formes.</p>
            <p>Le projet utilise <b>MediaPipe Hands</b> côté navigateur : 21 repères anatomiques sont suivis à environ 30 fps sans qu'aucune image ne quitte ton appareil.</p>
            <p>C'est une base pédagogique, pas un substitut à un cours. Pour aller plus loin, rapproche-toi d'une association locale ou d'un·e enseignant·e sourd·e.</p>
            <div class="divider"></div>
            <p class="muted"><b>Stack :</b> HTML/CSS standards, JavaScript vanilla. Aucun framework, aucun build, aucun backend. Tu peux héberger ce site tel quel sur GitHub Pages en moins d'une minute.</p>
          </div>
          <aside class="card card--quiet">
            <h2 class="card__title">Limites connues</h2>
            <ul class="list-clean">
              <li class="muted">Dix lettres de l'alphabet sont reconnues : A, B, V, L, Y, W, I, U, D, ainsi que la main ouverte « 5 ».</li>
              <li class="muted">La discrimination repose sur des règles heuristiques — sensible à l'angle, à la lumière et à la qualité de la caméra.</li>
              <li class="muted">Les lettres à deux mains ne sont pas couvertes. Le dictionnaire complet de mots LSF est très vaste : ce projet vise l'alphabet comme premier pas.</li>
            </ul>
            <h2 class="card__title" style="margin-top: var(--sp-3);">Confidentialité</h2>
            <p class="muted">Ta webcam est utilisée localement. Ton flux vidéo n'est jamais transmis sur internet. Seuls MediaPipe Hands et ton navigateur y accèdent.</p>
          </aside>
        </div>
      </section>
    `;
  }

  function parseRoute() {
    const hash = (window.location.hash || "#/").replace(/^#/, "");
    const parts = hash.split("/").filter(Boolean);
    return { name: parts[0] || "home", param: parts[1] || null };
  }

  let currentCleanup = null;

  async function render() {
    if (typeof currentCleanup === "function") {
      try { await currentCleanup(); } catch (e) { /* noop */ }
    }
    currentCleanup = null;

    const route = parseRoute();
    let html = "";
    let mount = () => () => {};

    if (route.name === "complete" && route.param) {
      const lesson = window.SILENCE_LESSONS.find((l) => l.id === route.param);
      html = lesson ? completeView(lesson) : aboutView();
      mount = () => () => {};
    } else if (route.name === "lecon" && route.param) {
      const lesson = window.SILENCE_LESSONS.find((l) => l.id === route.param);
      if (!lesson) { window.location.hash = "#/lecons"; return; }
      html = practiceView(lesson);
      mount = () => mountPractice(lesson);
    } else if (route.name === "a-propos") {
      html = aboutView();
    } else if (route.name === "lecons") {
      html = lessonsView();
    } else {
      html = homeView();
    }

    $app.innerHTML = html;
    $app.classList.remove("fade-in");
    void $app.offsetWidth;
    $app.classList.add("fade-in");
    window.scrollTo(0, 0);

    currentCleanup = mount();

    const navKey = route.name === "lecon" ? "lecons" : route.name;
    document.querySelectorAll(".topbar__nav a").forEach((a) => {
      if (a.dataset.nav === navKey) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if ($streak) $streak.textContent = String(window.SilenceStore.get().streak);
  }

  function mountPractice(lesson) {
    const video = document.getElementById("study-video");
    const canvas = document.getElementById("study-canvas");
    const overlay = document.getElementById("study-overlay");
    const status = document.getElementById("study-status");
    const detLetter = document.getElementById("det-letter");
    const detDot = document.getElementById("det-dot");
    const holdBar = document.getElementById("hold-bar");
    const holdLabel = document.getElementById("hold-label");
    const holdScore = document.getElementById("hold-score");
    const startBtn = document.getElementById("start-camera");
    const stopBtn = document.getElementById("stop-camera");
    const skipBtn = document.getElementById("skip-letter");
    const targetGlyph = document.getElementById("target-glyph");
    const targetHint = document.getElementById("target-hint");
    const lessonProgressEl = document.getElementById("lesson-progress");
    const xpEl = document.getElementById("xp-display");
    const titleEl = document.querySelector("[data-letter-title]");

    let state = { idx: 0, items: lesson.items.slice() };
    const hold = window.SilenceSignDetector.createHoldDetector();

    function resizeCanvasToVideo() {
      if (!video.videoWidth) return;
      if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth;
      if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight;
    }

    function drawLandmarks(lm) {
      const ctx = canvas.getContext("2d");
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      if (!lm || lm.length === 0) return;
      const CONNECTIONS = window.HAND_CONNECTIONS || [];
      ctx.strokeStyle = "rgba(12,12,12,0.65)";
      ctx.lineWidth = Math.max(2, Math.round(h / 240));
      ctx.beginPath();
      for (const [a, b] of CONNECTIONS) {
        if (!lm[a] || !lm[b]) continue;
        ctx.moveTo(lm[a].x * w, lm[a].y * h);
        ctx.lineTo(lm[b].x * w, lm[b].y * h);
      }
      ctx.stroke();

      ctx.fillStyle = "rgba(12,12,12,0.9)";
      for (const p of lm) {
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, Math.max(3, Math.round(h / 260)), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function refreshLetter(letter) {
      if (targetGlyph) targetGlyph.innerHTML = SIGNS_SVG[letter] || "";
      if (targetHint) targetHint.textContent = LETTER_HINT[letter] || "Reproduis la forme avec ta main.";
      if (titleEl) titleEl.textContent = `Lettre ${letter}`;
    }

    function onMediapipeResults(results) {
      if (!overlay.classList.contains("is-hidden")) overlay.classList.add("is-hidden");
      resizeCanvasToVideo();
      drawLandmarks(results && results.multiHandLandmarks && results.multiHandLandmarks[0]);
      const detection = window.SilenceSignDetector.detect(results);
      const now = performance.now();
      const res = hold.tick(detection, now);

      const expected = state.items[state.idx];

      if (!detection || !detection.letter) {
        status.textContent = "Aucune main";
        status.className = "study__chip study__chip--status";
        detLetter.textContent = "En attente…";
        detLetter.className = "muted";
        detDot.className = "streak-dot";
        holdBar.style.width = "0%";
        holdScore.textContent = "—";
        holdLabel.textContent = "Maintiens le signe";
        return;
      }

      detDot.className = "streak-dot is-positive";
      detLetter.textContent = `${detection.letter} · ${Math.round(detection.score * 100)}%`;
      detLetter.className = detection.letter === expected ? "" : "muted";

      const threshold = window.SilenceSignDetector.CONFIRM_THRESHOLD;
      const positive = detection.score >= threshold;
      status.textContent = positive ? "Signe probable" : "Pas encore";
      status.className = "study__chip study__chip--status" + (positive ? " is-positive" : "");
      holdScore.textContent = `${Math.round(detection.score * 100)}%`;
      holdBar.style.width = `${Math.round(res.progress * 100)}%`;
      holdLabel.textContent = res.holding === expected ? "Maintiens encore…" : (positive ? "Mauvaise lettre" : "Signe faible");

      if (res.confirmed && detection.letter === expected) onConfirmed(detection);
    }

    function onConfirmed(detection) {
      const expected = state.items[state.idx];
      if (detection.letter !== expected) return;

      const already = ((window.SilenceStore.get().lessons[lesson.id] || {}).completed || []).includes(expected);
      if (!already) {
        window.SilenceStore.markLetter(lesson.id, expected);
        if (xpEl) xpEl.textContent = String(window.SilenceStore.get().xp);
      }
      if (lessonProgressEl) {
        const done = ((window.SilenceStore.get().lessons[lesson.id] || {}).completed || []).length;
        lessonProgressEl.textContent = `${done}/${lesson.items.length}`;
      }
      hold.reset();
      status.textContent = "Validé";
      status.className = "study__chip study__chip--status is-positive";

      if (targetGlyph) {
        targetGlyph.classList.remove("pulse-once");
        void targetGlyph.offsetWidth;
        targetGlyph.classList.add("pulse-once");
      }

      state.idx += 1;
      if (state.idx >= state.items.length) {
        window.location.hash = "#/complete/" + lesson.id;
        return;
      }
      refreshLetter(state.items[state.idx]);
    }

    async function startCamera() {
      try {
        window.SilenceHandTracker.onResults(onMediapipeResults);
        await window.SilenceHandTracker.start(video);
        status.textContent = "Caméra prête";
      } catch (err) {
        console.error(err);
        overlay.classList.remove("is-hidden");
        overlay.innerHTML = `<div><p><b>Caméra indisponible.</b></p><p class="muted" style="margin-top:.5rem; font-size:.85rem;">Vérifie les autorisations du navigateur, puis réessaie.</p><button class="btn" id="start-camera-retry" style="margin-top:1rem;">Réessayer</button></div>`;
        const retry = document.getElementById("start-camera-retry");
        if (retry) retry.addEventListener("click", startCamera);
      }
    }

    function stopCamera() {
      window.SilenceHandTracker.stop();
      overlay.classList.remove("is-hidden");
      overlay.innerHTML = `<div><p>Caméra coupée.</p><button class="btn" id="start-camera-restart" style="margin-top:1rem;">Réactiver</button></div>`;
      const btn = document.getElementById("start-camera-restart");
      if (btn) btn.addEventListener("click", startCamera);
    }

    function skipLetter() {
      state.idx = Math.min(state.idx + 1, state.items.length - 1);
      hold.reset();
      refreshLetter(state.items[state.idx]);
    }

    if (startBtn) startBtn.addEventListener("click", startCamera);
    if (stopBtn) stopBtn.addEventListener("click", stopCamera);
    if (skipBtn) skipBtn.addEventListener("click", skipLetter);

    return async () => {
      try { window.SilenceHandTracker.stop(); } catch (e) { /* noop */ }
    };
  }

  function boot() { render(); }
  window.addEventListener("hashchange", render);
  if (document.readyState !== "loading") boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
