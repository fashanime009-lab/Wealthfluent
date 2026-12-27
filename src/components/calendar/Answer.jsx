import { useState } from "react";
import { Pencil } from "lucide-react";
import { Headline, Strong } from "@/components/plan/StageParts";
import { dayName } from "@/services/tools/cashFlow";

const inDays = (n) => (n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`);
const names = (items) => items.map((e) => e.name || "Unnamed").join(", ");
const box = "rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3";

function BalanceForm({ symbol, start, onSave, onCancel }) {
  const [text, setText] = useState(start ? String(Math.round(start)) : "");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (text !== "") onSave(Number(text));
      }}
    >
      <label htmlFor="balance" className="block text-[13px] font-semibold text-[#eef1ec]/85">What&apos;s in your account right now?</label>
      <div className="mt-2 flex gap-2">
        <span className="flex h-11 min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-white/20 bg-black/25 px-3 text-[#eef1ec] focus-within:border-[#34d399]">
          <span className="opacity-60">{symbol}</span>
          <input
            id="balance"
            inputMode="decimal"
            autoComplete="off"
            value={text}
            onChange={(e) => {
              const v = e.target.value.replace(/[^\d.]/g, "");
              if (Number.isFinite(Number(v))) setText(v);
            }}
            className="font-mono-tech w-full min-w-0 bg-transparent text-[16px] font-semibold tabular-nums outline-none"
          />
        </span>
        <button type="submit" disabled={text === ""} className="h-11 flex-none rounded-full bg-[#34d399] px-5 text-[14px] font-bold text-[#052e22] transition enabled:hover:bg-[#6ee7b7] disabled:opacity-40">Show me</button>
      </div>
      <p className="mt-2 text-[12.5px] leading-5 text-[#eef1ec]/65">
        Type it yourself. We never connect to your bank, and it stays on this device.
        {onCancel && <button type="button" onClick={onCancel} className="ml-2 font-semibold underline underline-offset-4">Cancel</button>}
      </p>
    </form>
  );
}

/** The page's answer: what's free to spend, what's next, and the tightest day. */
export default function Answer({ look, stale, balanceDate, today, symbol, fmt, onBalance, onOpen }) {
  const [editing, setEditing] = useState(false);
  const { next, days, free, count, payday, until, lowest, short, now, everyday, bills } = look;
  const save = (v) => {
    onBalance(v);
    setEditing(false);
  };
  const nextBox = next && (
    <button type="button" onClick={() => onOpen(next.date)} className={`${box} text-left transition hover:bg-white/10`}>
      <span className="block text-[12.5px] text-[#eef1ec]/65">Next to pay, {inDays(next.in)}</span>
      <span className="mt-0.5 block break-words text-[15px] font-bold leading-5 text-[#eef1ec]">{names(next.items)}</span>
      <span className="font-mono-tech mt-0.5 block text-[14px] tabular-nums text-[#eef1ec]/85">{fmt(next.items.reduce((s, e) => s + e.amount, 0))}</span>
    </button>
  );

  if (!days) {
    return (
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
        <Headline title={stale ? "Welcome back. Let's catch up." : "How much can you spend"} value={stale ? "New balance?" : "before payday?"}>
          {stale ? "Your last balance is over a month old, so tell us what's there now." : "Add your balance and we'll take out every bill that's due first."}
        </Headline>
        <div className="grid gap-2.5">
          <div className={box}><BalanceForm symbol={symbol} start={0} onSave={save} /></div>
          {nextBox}
        </div>
      </div>
    );
  }

  const until_ = payday ? "payday" : dayName(until);
  const tight = short ?? lowest;
  const perDay = free / count;
  const enough = free >= everyday;
  return (
    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
      <Headline title={free < -0.5 ? `Short before ${until_}` : `Free to spend until ${until_}`} value={fmt(Math.abs(free))} tone={free < -0.5 ? "#ff8a73" : enough ? "#34d399" : "#f2c14e"}>
        {free < -0.5 ? (
          <><Strong>{fmt(bills)}</Strong> is due before then, and you have <Strong>{fmt(now)}</Strong>. Move a bill or hold back now, while there&apos;s time.</>
        ) : (
          <>
            {count === 1 ? <>That&apos;s for today. {payday && "Your pay arrives tomorrow."}</> : <>That&apos;s <Strong>{fmt(perDay)}</Strong> a day for {count} days{payday && <>, until {dayName(payday)}</>}.</>}{" "}
            {bills > 0.5 ? <>The <Strong>{fmt(bills)}</Strong> due before then is already taken out.</> : "Nothing else is due before then."}
            {everyday > 0.5 && !enough && <> Your usual everyday spending would be <Strong>{fmt(everyday)}</Strong>, so go easy.</>}
          </>
        )}
      </Headline>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {editing ? (
          <div className={`${box} sm:col-span-2`}><BalanceForm symbol={symbol} start={now} onSave={save} onCancel={() => setEditing(false)} /></div>
        ) : (
          <button type="button" onClick={() => setEditing(true)} className={`${box} flex items-center justify-between gap-3 text-left transition hover:bg-white/10 sm:col-span-2`}>
            <span>
              <span className="block text-[12.5px] text-[#eef1ec]/65">{balanceDate === today ? "In your account" : `Should be in your account now, from what you had on ${dayName(balanceDate, { day: "numeric", month: "long" })}`}</span>
              <span className="font-mono-tech mt-0.5 block text-[18px] font-semibold tabular-nums text-[#eef1ec]">{fmt(now)}</span>
            </span>
            <span className="inline-flex flex-none items-center gap-1.5 text-[13px] font-semibold text-[#34d399]"><Pencil size={14} aria-hidden="true" /> Update</span>
          </button>
        )}
        {nextBox}
        <button type="button" onClick={() => onOpen(tight.date)} className={`${box} text-left transition hover:bg-white/10`}>
          <span className="block text-[12.5px] text-[#eef1ec]/65">{short ? "You run short on" : "Your tightest day"}</span>
          <span className={`mt-0.5 block text-[15px] font-bold leading-5 ${short ? "text-[#ff8a73]" : "text-[#eef1ec]"}`}>{dayName(tight.date, { day: "numeric", month: "long", year: "numeric" })}</span>
          <span className="font-mono-tech mt-0.5 block text-[14px] tabular-nums text-[#eef1ec]/85">{short ? `${fmt(-tight.balance)} short` : `${fmt(tight.balance)} left`}</span>
        </button>
      </div>
    </div>
  );
}
