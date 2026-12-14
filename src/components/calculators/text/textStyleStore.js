import { useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";

// How the written sections of a page are presented, by page type:
//  - chat:    verdict pages (a question and its answer)
//  - stories: short tools (few sections, no tables), tapped through
//  - quest:   longer calculator pages, read as levels with XP
// Decided from the URL, so the prerendered HTML already has the right one.
const STORIES = new Set([
  "/sip-calculator",
  "/step-up-sip-calculator",
  "/cagr-calculator",
  "/fd-calculator",
  "/debt-payoff-planner",
  "/financial-goal-planner",
  "/financial-health-checkup",
  "/income-percentile",
  "/net-worth-percentile",
]);

export function useTextStyle() {
  const path = useLocation().pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/verdict/")) return "chat";
  return STORIES.has(path) ? "stories" : "quest";
}

// Registry of the sections on the current page, in document order (they
// register from effects, which run in mount order), so the quest progress
// can count them without each page passing a list.
let sections = [];
let snapshot = { sections };
const subs = new Set();
const emit = () => {
  snapshot = { sections };
  subs.forEach((f) => f());
};

export function registerSection(id, title, kind = "section") {
  if (!sections.some((s) => s.id === id)) {
    sections = [...sections, { id, title, kind }];
    emit();
  }
  return () => {
    sections = sections.filter((s) => s.id !== id);
    emit();
  };
}

const EMPTY = { sections: [] };
export function useSections() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => snapshot,
    () => EMPTY
  );
}

export function slugify(title) {
  return String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

// Quest style: which sections the reader has finished.
let read = new Set();
let readSnap = read;
const readSubs = new Set();
export function markRead(id) {
  if (read.has(id)) return;
  read = new Set(read).add(id);
  readSnap = read;
  readSubs.forEach((f) => f());
}
export function useRead() {
  return useSyncExternalStore(
    (f) => {
      readSubs.add(f);
      return () => readSubs.delete(f);
    },
    () => readSnap,
    () => readSnap
  );
}

// Headless browsers (the prerenderer) and reduced-motion users get every
// piece of text shown at once, with no reveal animations.
export function noMotion() {
  return (
    typeof window === "undefined" ||
    navigator.webdriver ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
