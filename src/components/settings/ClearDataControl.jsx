import { useState } from "react";
import { AlertTriangle, Cookie, HardDrive } from "lucide-react";

// The exact set of first-party localStorage keys FINAIW writes to on this
// device (financial profile, goals, learning streak, calculator history,
// theme/currency preferences). Deliberately does NOT include
// "finaiw-cookie-consent" — that's a separate choice, changed with the
// cookie button below (or "Cookie preferences" in the footer), not app data.
const CLEARABLE_KEYS = [
  "finaiw-theme",
  "finaiw-settings",
  "finaiw-workspace",
  "finaiw-learning",
  "finaiw-goals",
  "finaiw-personal-goals",
  "finaiw-trips",
  "finaiw-financial-profile",
  "finaiw-health-checkups",
  "finaiw-profile",
  "finaiw-history",
  "finaiw-dashboard-preferences",
  "finaiw-saved-results",
  "finaiw-debt-payoff-planner",
  "finaiw-budget-planner",
  "finaiw-net-worth",
  "finaiw-money-calendar",
  "finaiw-goal-optimizer",
  "finaiw-risk-test",
];

// What a person would recognise, and which keys hold it.
const STORED = [
  { label: "Theme, currency and number format", keys: ["finaiw-theme", "finaiw-settings", "finaiw-dashboard-preferences"] },
  { label: "Financial profile and checkups", keys: ["finaiw-financial-profile", "finaiw-health-checkups", "finaiw-profile", "finaiw-workspace"] },
  { label: "Goals", keys: ["finaiw-goals", "finaiw-personal-goals", "finaiw-goal-optimizer"] },
  { label: "Budget", keys: ["finaiw-budget-planner"] },
  { label: "Net worth list", keys: ["finaiw-net-worth"] },
  { label: "Money calendar", keys: ["finaiw-money-calendar"] },
  { label: "Debt payoff plan", keys: ["finaiw-debt-payoff-planner"] },
  { label: "Risk test and investment mix", keys: ["finaiw-risk-test"] },
  { label: "Learning streak", keys: ["finaiw-learning"] },
  { label: "Calculator history and saved results", keys: ["finaiw-history", "finaiw-saved-results"] },
];

const has = (keys) => typeof window !== "undefined" && keys.some((k) => window.localStorage.getItem(k) !== null);

export default function ClearDataControl() {
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);

  const handleClear = () => {
    CLEARABLE_KEYS.forEach((key) => localStorage.removeItem(key));
    setConfirming(false);
    setCleared(true);
    // Reload so every context (theme, settings, workspace, etc.) re-reads
    // its defaults instead of holding stale in-memory state.
    setTimeout(() => window.location.reload(), 900);
  };

  const manageCookies = () => {
    localStorage.removeItem("finaiw-cookie-consent");
    window.location.reload();
  };

  return (
    <div className="space-y-4 px-6 py-6 sm:px-8">
      {/* What's stored */}
      <div className="rounded-2xl bg-[#f4f7f2] p-4 dark:bg-[#ffffff]/[0.04] sm:p-5">
        <div className="flex items-center gap-2.5">
          <HardDrive size={16} className="text-[#047857] dark:text-[#34d399]" />
          <h3 className="text-[14.5px] font-bold text-[#111814] dark:text-[#eef1ec]">Stored on this device only</h3>
        </div>
        <p className="mt-1.5 text-[13px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">
          Nothing is sent to FINAIW or anyone else. There's no account or server copy.
        </p>
        <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {STORED.map((s) => {
            const present = has(s.keys);
            return (
              <li key={s.label} className="flex items-center justify-between gap-3 rounded-xl bg-[#ffffff] px-3 py-2 text-[12.5px] dark:bg-[#ffffff]/[0.04]">
                <span className="text-[#111814]/80 dark:text-[#eef1ec]/80">{s.label}</span>
                <span
                  className={`flex-none rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                    present
                      ? "bg-[#047857]/10 text-[#047857] dark:bg-[#34d399]/12 dark:text-[#34d399]"
                      : "bg-[#111814]/[0.05] text-[#111814]/45 dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/40"
                  }`}
                >
                  {present ? "Saved" : "Empty"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Cookies */}
      <div className="flex flex-col gap-3 rounded-2xl bg-[#f4f7f2] p-4 dark:bg-[#ffffff]/[0.04] sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <div className="flex items-center gap-2.5">
            <Cookie size={16} className="text-[#b0733a]" />
            <h3 className="text-[14.5px] font-bold text-[#111814] dark:text-[#eef1ec]">Cookie choices</h3>
          </div>
          <p className="mt-1.5 text-[13px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">
            Analytics and advertising cookies are off unless you allow them.
          </p>
        </div>
        <button
          type="button"
          onClick={manageCookies}
          className="flex-shrink-0 rounded-full bg-[#ffffff] px-4 py-2 text-[13px] font-bold text-[#111814] ring-1 ring-[#111814]/10 transition hover:ring-[#111814]/25 dark:bg-[#ffffff]/[0.06] dark:text-[#eef1ec] dark:ring-[#eef1ec]/12"
        >
          Change cookie choices
        </button>
      </div>

      {/* Danger zone */}
      <div className="rounded-2xl border border-[#9a3412]/20 bg-[#9a3412]/[0.04] p-4 dark:border-[#d9552e]/25 dark:bg-[#d9552e]/[0.06] sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <AlertTriangle size={16} className="text-[#9a3412] dark:text-[#d9552e]" />
              <h3 className="text-[14.5px] font-bold text-[#111814] dark:text-[#eef1ec]">Clear my data</h3>
            </div>
            <p className="mt-1.5 max-w-md text-[13px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">
              Permanently erases everything listed above from this browser. Nothing was ever sent anywhere, so this is the
              only place it can be cleared.
            </p>
          </div>

          {cleared ? (
            <span className="flex-shrink-0 text-[13px] font-bold text-[#047857] dark:text-[#34d399]">Cleared</span>
          ) : confirming ? (
            <div className="flex flex-shrink-0 gap-2">
              <button
                onClick={() => setConfirming(false)}
                className="rounded-full bg-[#ffffff] px-4 py-2 text-[13px] font-bold text-[#111814]/75 ring-1 ring-[#111814]/10 transition hover:ring-[#111814]/25 dark:bg-[#ffffff]/[0.06] dark:text-[#eef1ec]/75 dark:ring-[#eef1ec]/12"
              >
                Cancel
              </button>
              <button
                onClick={handleClear}
                className="rounded-full bg-[#9a3412] px-4 py-2 text-[13px] font-bold text-white transition hover:bg-[#7c2d12]"
              >
                Yes, erase it
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="flex-shrink-0 rounded-full px-4 py-2 text-[13px] font-bold text-[#9a3412] ring-1 ring-[#9a3412]/35 transition hover:bg-[#9a3412]/10 dark:text-[#d9552e] dark:ring-[#d9552e]/40 dark:hover:bg-[#d9552e]/10"
            >
              Clear my data
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
