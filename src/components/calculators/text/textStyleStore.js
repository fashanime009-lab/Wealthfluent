import { useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";

// DEMO: three playful ways to present the written half of calculator and
// verdict pages ("chat", "stories", "quest"), switchable with ?style= on
// preview hosts so the owner can compare them on real pages.
export const TEXT_STYLES = [
  { id: "chat", label: "Chat" },
  { id: "stories", label: "Stories" },
  { id: "quest", label: "Quest" },
];
const KEY = "finaiw-text-style-demo";
const DEFAULT = "chat";

function readStyle() {
  const fromUrl = new URLSearchParams(window.location.search).get("style");
  if (TEXT_STYLES.some((s) => s.id === fromUrl)) return fromUrl;
  const saved = window.sessionStorage.getItem(KEY);
  return TEXT_STYLES.some((s) => s.id === saved) ? saved : DEFAULT;
}

export function saveStyle(id) {
  window.sessionStorage.setItem(KEY, id);
}

const noop = () => () => {};

// Server/prerender always renders the default; the browser switches after
// hydration. useLocation() re-renders this on every navigation.
export function useTextStyle() {
  useLocation();
  return useSyncExternalStore(noop, readStyle, () => DEFAULT);
}

// Registry of the sections on the current page, in document order (they
// register from effects, which run in mount order), so the guide menu and
// the tab bar can list them without each page passing a list.
let sections = [];
let active = null;
let snapshot = { sections, active };
const subs = new Set();
const emit = () => {
  snapshot = { sections, active };
  subs.forEach((f) => f());
};

export function registerSection(id, title, kind = "section") {
  if (!sections.some((s) => s.id === id)) {
    sections = [...sections, { id, title, kind }];
    if (active === null && kind === "section") active = id;
    emit();
  }
  return () => {
    sections = sections.filter((s) => s.id !== id);
    if (active === id) active = sections.find((s) => s.kind === "section")?.id ?? null;
    emit();
  };
}

export function setActiveSection(id) {
  active = id;
  emit();
}

const EMPTY = { sections: [], active: null };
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
