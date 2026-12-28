import { useState } from "react";
import { card, ink, muted } from "./styles";

/**
 * Says whether this is the example or the visitor's own saved plan (or test).
 * Leave out onReset when there is nothing saved here to delete.
 */
export default function PlanBanner({ isExample, canSave, what, noun = "plan", onStart, onReset }) {
  const [resetting, setResetting] = useState(false);
  return (
    <div className={`mt-6 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 px-5 py-3.5 ${card}`}>
      {isExample ? (
        <>
          <p className={`text-[14px] leading-6 ${ink}`}>
            <strong>This is an example.</strong> Move anything to see how it works, then put in your own {what}.
          </p>
          <button type="button" onClick={onStart} className="h-10 rounded-full bg-[#047857] px-5 text-[14px] font-bold text-white transition hover:bg-[#065f46]">
            Start my own {noun}
          </button>
        </>
      ) : (
        <>
          <p className={`text-[14px] leading-6 ${ink}`} role="status">
            {canSave ? (
              <>
                <strong>Your {noun} is saved on this device.</strong> Nothing is sent to us.
              </>
            ) : (
              <>
                <strong>Your browser isn&apos;t letting us save this {noun}.</strong> It will be gone when you leave the page.
              </>
            )}
          </p>
          {resetting ? (
            <span className="flex items-center gap-4">
              <button type="button" onClick={() => setResetting(false)} className={`h-10 text-[13.5px] font-semibold ${muted}`}>Keep it</button>
              <button
                type="button"
                onClick={() => {
                  setResetting(false);
                  onReset();
                }}
                className="h-10 rounded-full bg-[#b42318] px-5 text-[13.5px] font-bold text-white"
              >
                Yes, delete my {noun}
              </button>
            </span>
          ) : onReset && (
            <button type="button" onClick={() => setResetting(true)} className={`h-10 text-[13.5px] font-semibold ${muted}`}>Start over</button>
          )}
        </>
      )}
    </div>
  );
}
