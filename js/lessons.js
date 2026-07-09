/* ============================================================
   Silence — LSF
   Leçons : progression pédagogique façon Duolingo.
   Les règles vivent côté `sign-detector.js`.
   ============================================================ */

window.SILENCE_LESSONS = [
  {
    id: "premier-signes",
    title: "Premiers signes",
    description:
      "Trois lettres emblématiques de l'alphabet LSF pour démarrer en douceur : la main, l'idée, la victoire.",
    items: ["A", "B", "V"],
  },
  {
    id: "mains-expressives",
    title: "Mains expressives",
    description:
      "Affûte ta lecture : quatre formes distinctes qui reposent sur l'orientation des doigts.",
    items: ["L", "Y", "W", "I"],
  },
  {
    id: "precision",
    title: "Précision",
    description:
      "Trois signes où la différence tient à un seul doigt. Concentre-toi, puis valide.",
    items: ["U", "D", "Cinq"],
  },
];

window.SILENCE_LESSON_INDEX = window.SILENCE_LESSONS.reduce((acc, l, i) => {
  acc[l.id] = i;
  return acc;
}, {});
