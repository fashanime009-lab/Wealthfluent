import { useEffect, useRef } from "react";
import { X } from "lucide-react";

// A panel that slides in from the right on desktop and up from the bottom
// on phones. Used for creating, editing and opening a goal.
export default function Sheet({ open, onClose, title, eyebrow, children }) {
  const panel = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = panel.current?.querySelector("[autofocus], input, button");
    focusable?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[130]" role="dialog" aria-modal="true" aria-label={title}>
      <div className="goal-fade absolute inset-0 bg-[#0b1210]/45 backdrop-blur-[3px]" onClick={onClose} />
      <div
        ref={panel}
        className="goal-sheet absolute inset-x-0 bottom-0 max-h-[92vh] overflow-y-auto rounded-t-[28px] bg-[#ffffff] px-5 pb-8 pt-3 shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.35)] dark:bg-[#0f1714] sm:inset-y-3 sm:left-auto sm:right-3 sm:max-h-none sm:w-[460px] sm:rounded-[28px] sm:px-7 sm:pt-6"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#111814]/12 dark:bg-[#eef1ec]/15 sm:hidden" />
        <div className="flex items-start justify-between gap-4">
          <div>
            {eyebrow && (
              <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#111814]/45 dark:text-[#eef1ec]/40">{eyebrow}</p>
            )}
            <h2 className="font-display mt-1 text-[22px] font-extrabold leading-tight tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full bg-[#111814]/[0.05] text-[#111814]/60 transition hover:text-[#111814] dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/60 dark:hover:text-[#eef1ec]"
          >
            <X size={17} />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

export const fieldClass =
  "block rounded-2xl bg-[#f4f7f2] px-4 py-3 ring-1 ring-transparent transition focus-within:bg-[#ffffff] focus-within:ring-[#047857] dark:bg-[#ffffff]/[0.04] dark:focus-within:bg-transparent dark:focus-within:ring-[#34d399]";
export const fieldLabel = "text-[12px] font-semibold text-[#111814]/60 dark:text-[#eef1ec]/55";
export const fieldInput =
  "mt-1 block w-full bg-transparent text-[16px] font-semibold text-[#111814] outline-none placeholder:font-normal placeholder:text-[#111814]/30 dark:text-[#eef1ec] dark:placeholder:text-[#eef1ec]/30 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";
export const primaryBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#047857] px-6 text-[14px] font-bold text-white shadow-[0_10px_20px_-10px_rgba(4,120,87,0.9)] transition hover:-translate-y-px hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#0b1210] dark:hover:bg-[#6ee7b7]";
export const ghostBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-bold text-[#111814] ring-1 ring-[#111814]/12 transition hover:ring-[#111814]/30 dark:text-[#eef1ec] dark:ring-[#eef1ec]/15 dark:hover:ring-[#eef1ec]/35";
