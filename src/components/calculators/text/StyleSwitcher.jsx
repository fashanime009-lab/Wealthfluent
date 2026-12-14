import { useNavigate, useLocation } from "react-router-dom";
import { TEXT_STYLES, saveStyle, useTextStyle } from "./textStyleStore";

// DEMO ONLY: the bar for comparing the three text styles. Never shown on
// finaiw.com itself, only on PR previews and localhost.
export default function StyleSwitcher() {
  const style = useTextStyle();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // Not on the live site, and not in automated browsers (the prerenderer
  // runs one on localhost, and must not bake this bar into the HTML).
  if (typeof window === "undefined" || navigator.webdriver || /(^|\.)finaiw\.com$/.test(window.location.hostname)) return null;
  return (
    <div className="fixed bottom-4 left-4 z-[95] flex items-center gap-1 rounded-full bg-[#111814] p-1.5 pl-4 text-[12.5px] text-white shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/10">
      <span className="mr-1.5 whitespace-nowrap text-white/60">Text style demo</span>
      {TEXT_STYLES.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => {
            saveStyle(t.id);
            navigate(`${pathname}?style=${t.id}`, { replace: true, preventScrollReset: true });
          }}
          className={`rounded-full px-3.5 py-1.5 font-semibold transition ${
            style === t.id ? "bg-[#34d399] text-[#0b1210]" : "text-white/75 hover:bg-white/10"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
