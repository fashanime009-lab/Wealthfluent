// One colour per lesson category: the Learn page's chips and cards, the
// home page's lesson cards and the books in the 3D bookshelf
// (finaiw-3d-animation/scripts/learn_scene.py) all use these.
export const LESSON_CATEGORY_COLORS = {
  "Core Skill": "#047857",
  Foundations: "#1d4ed8",
  Planning: "#b7892b",
  Guide: "#0f766e",
  Beginner: "#7c3aed",
  Markets: "#d9573a",
};

export const lessonColor = (category) => LESSON_CATEGORY_COLORS[category] ?? "#047857";
