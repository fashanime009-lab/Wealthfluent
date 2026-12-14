import { Children, useEffect, useRef, useState } from "react";
import { highlightNumbers } from "./highlightNumbers";
import { noMotion } from "./textStyleStore";

// "Chat" style: the section heading is the reader's question (right bubble)
// and each paragraph is an answer bubble from FINAIW that "types" in as it
// scrolls into view. Everything is in the HTML from the start; bubbles below
// the fold are only hidden after the page loads, then revealed.
function useReveal(delay = 0) {
  const ref = useRef(null);
  const [state, setState] = useState("shown"); // shown | waiting | typing
  useEffect(() => {
    const el = ref.current;
    if (!el || noMotion()) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setState("waiting");
    let t1;
    let t2;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        t1 = setTimeout(() => setState("typing"), delay);
        t2 = setTimeout(() => setState("shown"), delay + 650);
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [delay]);
  return [ref, state];
}

function Dots() {
  return (
    <span className="chat-dots inline-flex gap-1 py-1" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

function Avatar() {
  return (
    <span
      aria-hidden="true"
      className="mt-auto flex h-6 w-6 flex-none text-[11px] sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#047857] font-display text-[13px] font-extrabold text-white shadow-[0_6px_14px_-6px_rgba(4,120,87,0.8)] dark:bg-[#34d399] dark:text-[#0b1210]"
    >
      F
    </span>
  );
}

function Answer({ children, last }) {
  const [ref, state] = useReveal(120);
  const wide = typeof children === "object" && children?.type && typeof children.type !== "string";
  return (
    <div ref={ref} className={`flex items-end gap-2 sm:gap-2.5 ${state === "waiting" ? "invisible" : ""}`}>
      {last ? <Avatar /> : <span className="w-6 flex-none sm:w-8" />}
      <div
        className={`chat-bubble calc-prose space-y-3 ${state === "shown" ? "chat-in" : ""} ${wide ? "w-full" : "max-w-[640px]"} rounded-[22px] ${
          last ? "rounded-bl-md" : ""
        } bg-[#ffffff] px-4 py-3 text-[15.5px] leading-[1.75] text-[#111814]/80 sm:px-5 sm:py-3.5 shadow-[0_10px_24px_-18px_rgba(20,40,30,0.5)] ring-1 ring-[#111814]/6 dark:bg-[#15211d] dark:text-[#eef1ec]/80 dark:ring-[#eef1ec]/8`}
      >
        {state === "typing" ? (
          <Dots />
        ) : (
          highlightNumbers(
            children,
            "rounded-md bg-[#f2c14e]/30 px-1 font-semibold text-[#111814] dark:bg-[#f2c14e]/15 dark:text-[#f8dc8c]"
          )
        )}
      </div>
    </div>
  );
}

export default function ChatSection({ id, title, children }) {
  const [qRef, qState] = useReveal(0);
  const parts = Children.toArray(children).filter((c) => c !== null && c !== false && c !== "");
  return (
    <section id={id} className="mt-14 scroll-mt-32 first:mt-0">
      <div ref={qRef} className={`flex justify-end ${qState === "waiting" ? "invisible" : ""}`}>
        <div className={`${qState !== "waiting" ? "chat-in" : ""} max-w-[560px] rounded-[22px] rounded-br-md bg-[#111814] px-5 py-3.5 text-white shadow-[0_14px_30px_-18px_rgba(0,0,0,0.7)] dark:bg-[#eef1ec] dark:text-[#111814]`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#34d399] dark:text-[#047857]">You asked</p>
          <h2 className="font-display mt-1 text-[20px] font-extrabold leading-snug tracking-[-0.01em] sm:text-[22px]">{title}</h2>
        </div>
      </div>
      <div className="mt-4 space-y-2">
        {parts.map((c, i) => (
          <Answer key={i} last={i === parts.length - 1}>
            {c}
          </Answer>
        ))}
      </div>
    </section>
  );
}
