import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bookmark, Trash2 } from "lucide-react";
import { getSavedResults, removeSavedResult } from "@/utils/savedResults";

// The viewer for results saved via the "Save this result" button on any
// calculator or verdict page (see PostResultPrompt) — without this, saving
// would be a write-only feature with no way to ever see what was saved.
export default function SavedResultsList() {
  const [results, setResults] = useState(() => getSavedResults());

  if (results.length === 0) {
    return (
      <div className="mx-6 my-6 flex flex-col items-center rounded-2xl border-2 border-dashed border-[#111814]/10 px-6 py-8 text-center dark:border-[#eef1ec]/10 sm:mx-8">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#047857]/10 text-[#047857] dark:bg-[#34d399]/12 dark:text-[#34d399]">
          <Bookmark size={19} />
        </span>
        <p className="mt-3 text-[14px] font-bold text-[#111814] dark:text-[#eef1ec]">Nothing saved yet</p>
        <p className="mt-1 max-w-sm text-[13px] leading-5 text-[#111814]/55 dark:text-[#eef1ec]/50">
          Look for "Save this result" under any calculator or verdict's answer.
        </p>
        <Link
          to="/calculators"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#047857] px-4 py-2 text-[13px] font-bold text-white transition hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#0b1210]"
        >
          Browse calculators <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-2.5 px-6 py-6 sm:grid-cols-2 sm:px-8">
      {results.map((r) => (
        <div key={r.id} className="group relative rounded-2xl bg-[#f4f7f2] p-4 transition hover:bg-[#ebf2ea] dark:bg-[#ffffff]/[0.04] dark:hover:bg-[#ffffff]/[0.07]">
          <Link to={r.route} className="block pr-8">
            <span className="text-[13.5px] font-bold text-[#111814] dark:text-[#eef1ec]">{r.label}</span>
            <span className="font-mono-tech mt-1 block truncate text-[17px] font-bold text-[#047857] dark:text-[#34d399]">{r.value}</span>
            <span className="mt-1 block text-[11.5px] text-[#111814]/45 dark:text-[#eef1ec]/40">
              Saved {new Date(r.savedAt).toLocaleDateString()}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setResults(removeSavedResult(r.id))}
            aria-label={`Remove saved result: ${r.label}`}
            className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full text-[#111814]/35 transition hover:bg-[#9a3412]/10 hover:text-[#9a3412] dark:text-[#eef1ec]/35 dark:hover:text-[#d9552e]"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
