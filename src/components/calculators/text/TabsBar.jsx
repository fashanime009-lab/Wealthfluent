import { setActiveSection, useSections } from "./textStyleStore";

// "Tabs" style: one tab per written section; only the chosen one is shown.
export default function TabsBar() {
  const { sections, active } = useSections();
  const tabs = sections.filter((x) => x.kind === "section");
  if (tabs.length < 2) return null;
  return (
    <div className="mb-4">
      <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#047857] dark:text-[#34d399]">
        Understand it · {tabs.length} topics
      </p>
      <div
        role="tablist"
        className="mt-3 flex gap-1 overflow-x-auto rounded-2xl border border-[#111814]/8 bg-[#ffffff] p-1.5 dark:border-[#eef1ec]/10 dark:bg-[#0f1714]"
      >
        {tabs.map((t, i) => {
          const on = active === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={t.id}
              onClick={() => setActiveSection(t.id)}
              className={`flex max-w-[260px] flex-none items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-[13px] font-semibold transition ${
                on
                  ? "bg-[#111814] text-white shadow-[0_8px_18px_-10px_rgba(0,0,0,0.6)] dark:bg-[#eef1ec] dark:text-[#111814]"
                  : "text-[#111814]/60 hover:bg-[#111814]/5 hover:text-[#111814] dark:text-[#eef1ec]/55 dark:hover:bg-[#eef1ec]/6 dark:hover:text-[#eef1ec]"
              }`}
            >
              <span
                className={`flex h-5 min-w-5 items-center justify-center rounded-md font-mono-tech text-[11px] ${
                  on ? "bg-[#34d399] text-[#0b1210] dark:bg-[#047857] dark:text-white" : "bg-[#111814]/6 dark:bg-[#eef1ec]/8"
                }`}
              >
                {i + 1}
              </span>
              <span className="truncate">{t.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
