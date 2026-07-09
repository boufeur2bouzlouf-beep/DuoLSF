/* ============================================================
   Silence — LSF
   store.js
   Petit module de persistance localStorage :
     - série quotidienne (streak)
     - lettres validées (par ID de leçon)
     - XP cumulé
   ============================================================ */

(function () {
  "use strict";

  const KEY = "silence-state-v1";

  const defaults = {
    streak: 0,
    lastVisitedDay: null, // ISO "YYYY-MM-DD"
    lessons: {}, // { lessonId: { completed: [...letters], lastIndex: 0 } }
    xp: 0,
  };

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function yesterdayISO(today) {
    const d = new Date(today + "T00:00:00");
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...defaults };
      const parsed = JSON.parse(raw);
      return { ...defaults, ...parsed };
    } catch {
      return { ...defaults };
    }
  }

  function save(s) {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* noop */
    }
  }

  function get() {
    let s = load();
    // Mise à jour automatique de la série (streak) en fonction de la date.
    const today = todayISO();
    if (s.lastVisitedDay === today) {
      return s;
    }
    if (s.lastVisitedDay === yesterdayISO(today)) {
      s.streak += 1;
    } else if (s.lastVisitedDay !== null) {
      // Série cassée, on redémarre à 1 si une lettre sera validée aujourd'hui.
      s.streak = 0;
    }
    s.lastVisitedDay = today;
    save(s);
    return s;
  }

  function markLetter(lessonId, letter) {
    const s = get();
    if (!s.lessons[lessonId]) s.lessons[lessonId] = { completed: [], lastIndex: 0 };
    if (!s.lessons[lessonId].completed.includes(letter)) {
      s.lessons[lessonId].completed.push(letter);
      s.xp += 10;
      // Si streak était 0 et on valide une lettre aujourd'hui : on l'incrémente.
      if (s.streak === 0) s.streak = 1;
    }
    save(s);
    return s;
  }

  function lessonProgress(lessonId, total) {
    const s = get();
    const done = (s.lessons[lessonId] && s.lessons[lessonId].completed.length) || 0;
    return { done, total, ratio: total ? done / total : 0 };
  }

  function reset() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* noop */
    }
  }

  window.SilenceStore = {
    get,
    markLetter,
    lessonProgress,
    reset,
    todayISO,
  };
})();
