import { Check, RotateCcw } from "lucide-react";
import Seo from "../components/seo/Seo";
import SettingsSection from "../components/settings/SettingsSection";
import CompactNumbersToggle from "../components/settings/CompactNumbersToggle";
import ThemeToggle from "../components/settings/ThemeToggle";
import ClearDataControl from "../components/settings/ClearDataControl";
import SavedResultsList from "../components/settings/SavedResultsList";
import { useSettings } from "../context/SettingsContext";
import { currencies } from "../data/currencies";
import { formatCurrency } from "../utils/currency";

const NAV = [
  { id: "general", label: "Currency & numbers" },
  { id: "appearance", label: "Appearance" },
  { id: "saved", label: "Saved results" },
  { id: "privacy-data", label: "Privacy & data" },
];

// What a result looks like with the current settings, updating as they change.
function LivePreview() {
  const { settings } = useSettings();
  // The SIP page's default example: 5,000 a month, 12% a year, 15 years,
  // paid at the start of each month.
  const r = 0.12 / 12;
  const fv = 5000 * ((Math.pow(1 + r, 180) - 1) / r) * (1 + r);
  const big = formatCurrency(fv, settings.currency, settings.compactNumbers);
  const small = formatCurrency(5000, settings.currency, settings.compactNumbers);
  return (
    <div className="relative overflow-hidden rounded-3xl bg-[radial-gradient(420px_260px_at_85%_0%,#0d5a40_0%,#052e22_70%)] p-6 text-[#eef1ec] shadow-[0_30px_60px_-34px_rgba(5,46,34,0.9)]">
      <img
        src="/3d/nav-icon-gear.webp"
        alt=""
        aria-hidden="true"
        width="120"
        height="120"
        className="settings-gear pointer-events-none absolute -right-4 -top-4 h-28 w-28 opacity-90 drop-shadow-[0_14px_16px_rgba(0,0,0,0.45)]"
      />
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#34d399]">Live preview</p>
      <p className="mt-3 pr-16 text-[13px] text-[#eef1ec]/65">
        <span className="font-mono-tech text-[#eef1ec]">{small}</span> a month for 15 years at 12% grows to about
      </p>
      <p key={big} className="settings-pop font-mono-tech mt-1 text-[34px] font-bold leading-none tracking-[-0.02em] sm:text-[40px]">
        {big}
      </p>
      <p className="mt-3 text-[12.5px] text-[#eef1ec]/55">Change anything below and every calculator and verdict follows.</p>
    </div>
  );
}

function CurrencyPicker() {
  const { settings, setCurrencyManually, resetCurrencyToAuto } = useSettings();
  const auto = settings.region === "auto";
  return (
    <div className="px-6 py-6 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="currency-label" className="text-[14.5px] font-bold text-[#111814] dark:text-[#eef1ec]">
            Currency
          </h3>
          <p className="mt-1 max-w-md text-[13px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">
            {auto
              ? "Auto-detected from your device's timezone — pick one to lock it in."
              : "Set manually. Used across every calculator and dashboard."}
          </p>
        </div>
        {auto ? (
          <span className="rounded-full bg-[#047857]/10 px-3 py-1 text-[11.5px] font-bold text-[#047857] dark:bg-[#34d399]/12 dark:text-[#34d399]">
            Automatic
          </span>
        ) : (
          <button
            type="button"
            onClick={resetCurrencyToAuto}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111814]/[0.06] px-3 py-1.5 text-[12px] font-bold text-[#111814] transition hover:bg-[#111814]/10 dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]"
          >
            <RotateCcw size={12} /> Back to automatic
          </button>
        )}
      </div>
      <div role="radiogroup" aria-labelledby="currency-label" className="mt-4 grid grid-cols-4 gap-2 lg:grid-cols-7">
        {currencies.map((c) => {
          const on = settings.currency === c.code;
          return (
            <button
              key={c.code}
              type="button"
              role="radio"
              aria-checked={on}
              title={c.label}
              onClick={() => setCurrencyManually(c.code)}
              className={`relative flex flex-col items-center rounded-2xl px-2 py-3 transition duration-200 hover:-translate-y-0.5 ${
                on
                  ? "bg-[#047857] text-white shadow-[0_12px_22px_-12px_rgba(4,120,87,0.9)] dark:bg-[#34d399] dark:text-[#0b1210]"
                  : "bg-[#f4f7f2] text-[#111814] hover:bg-[#ebf2ea] dark:bg-[#ffffff]/[0.04] dark:text-[#eef1ec] dark:hover:bg-[#ffffff]/[0.07]"
              }`}
            >
              {on && (
                <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-[#ffffff]/25">
                  <Check size={10} strokeWidth={3.5} />
                </span>
              )}
              <span className="text-[22px] font-bold leading-none">{c.symbol}</span>
              <span className={`mt-1.5 text-[11.5px] font-bold ${on ? "opacity-85" : "opacity-55"}`}>{c.code}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <>
      {/* No noindex here: robots.txt already disallows /settings, and
          Google can't fetch a disallowed page to ever see an in-page
          noindex meta tag — combining both is redundant, not safer. */}
      <Seo
        title="Settings"
        description="Personalize your FINAIW currency, number format, and theme preferences."
        path="/settings"
      />

      <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
          {/* Header */}
          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div>
              <span className="text-[13px] font-semibold text-[#047857] dark:text-[#34d399]">Settings</span>
              <h1 className="font-display mt-3 text-4xl font-extrabold tracking-[-0.02em] text-[#111814] dark:text-[#eef1ec] sm:text-5xl">
                Make FINAIW yours
              </h1>
              <p className="mt-3 max-w-xl text-[15px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                Set your preferences once and every calculator and verdict will automatically follow them. Everything here
                stays on this device.
              </p>
            </div>
            <LivePreview />
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-[210px_minmax(0,1fr)]">
            <nav aria-label="Settings sections" className="hidden lg:block">
              <ul className="sticky top-28 space-y-1">
                {NAV.map((n) => (
                  <li key={n.id}>
                    <a
                      href={`#${n.id}`}
                      className="block rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold text-[#111814]/60 transition hover:bg-[#ffffff] hover:text-[#111814] dark:text-[#eef1ec]/55 dark:hover:bg-[#ffffff]/[0.05] dark:hover:text-[#eef1ec]"
                    >
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="space-y-6">
              <SettingsSection id="general" title="Currency & numbers" description="How amounts are shown everywhere on FINAIW.">
                <CurrencyPicker />
                <div className="border-t border-[#111814]/8 dark:border-[#eef1ec]/8">
                  <CompactNumbersToggle />
                </div>
              </SettingsSection>

              <SettingsSection id="appearance" title="Appearance" description="Choose how FINAIW looks.">
                <ThemeToggle />
              </SettingsSection>

              <SettingsSection
                id="saved"
                title="Saved results"
                description="Results you've saved from a calculator or verdict, kept only in this browser."
              >
                <SavedResultsList />
              </SettingsSection>

              <SettingsSection
                id="privacy-data"
                title="Privacy & data"
                description="Everything FINAIW stores about you, and how to remove it."
              >
                <ClearDataControl />
              </SettingsSection>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
