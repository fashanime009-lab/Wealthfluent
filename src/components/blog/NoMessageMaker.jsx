import { useId, useState } from "react";
import { card, ink, muted } from "@/components/plan/styles";
import { LENGTHS, WHO, offersFor, writeReply } from "./noMessages";

function Choice({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label}>
      <p className={`text-[13px] font-semibold ${ink}`}>{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === value}
            onClick={() => onChange(o.id)}
            className={`min-h-10 rounded-full border px-3.5 text-[13px] font-semibold transition ${
              o.id === value
                ? "border-[#047857] bg-[#047857] text-white dark:border-[#34d399] dark:bg-[#34d399] dark:text-[#0b1210]"
                : "border-[#111814]/15 text-[#111814]/75 hover:border-[#047857]/50 dark:border-[#eef1ec]/15 dark:text-[#eef1ec]/75"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Message({ title, text }) {
  const [copied, setCopied] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
    } catch {
      setCopied("");
    }
  };
  // Phones open their own share sheet, so it works with any messaging app.
  const canShare = typeof navigator !== "undefined" && Boolean(navigator.share);
  const share = () => navigator.share({ text }).catch(() => {});
  return (
    <div>
      <p className="text-[12.5px] font-semibold text-[#111814]/60 dark:text-[#eef1ec]/60">{title}</p>
      <p className="mt-1.5 rounded-2xl rounded-tr-sm bg-[#d8f5d0] px-4 py-3 text-[15px] leading-6 text-[#111814] dark:bg-[#0f4a3a] dark:text-[#eef1ec]">
        {text}
      </p>
      <div className="mt-2 flex gap-4 text-[13px] font-semibold text-[#047857] dark:text-[#34d399]">
        <button type="button" onClick={copy} className="py-1 underline decoration-current/30 underline-offset-4">
          <span aria-live="polite">{copied === text ? "Copied" : "Copy"}</span>
        </button>
        {canShare && (
          <button type="button" onClick={share} className="py-1 underline decoration-current/30 underline-offset-4">
            Share
          </button>
        )}
      </div>
    </div>
  );
}

// The tool inside the "how to say no" post. Nothing is typed in, saved or
// sent: the visitor picks, reads and copies.
export default function NoMessageMaker() {
  const title = useId();
  const [who, setWho] = useState("friend");
  const [length, setLength] = useState("warm");
  const [offer, setOffer] = useState("none");
  const offers = offersFor(who);
  const reply = writeReply({ who, length, offer });

  return (
    <section aria-labelledby={title} className={`${card} overflow-hidden`}>
      <div className="space-y-5 p-5 sm:p-7">
        <div>
          <h2 id={title} className={`font-display text-[21px] font-extrabold ${ink}`}>
            Write my reply
          </h2>
          <p className={`mt-1.5 text-[14px] leading-6 ${muted}`}>Pick what fits. Copy it, or change it to sound like you.</p>
        </div>
        <Choice label="Who is asking?" options={WHO} value={who} onChange={setWho} />
        <Choice label="What else can you offer?" options={offers} value={offers.some((o) => o.id === offer) ? offer : "none"} onChange={setOffer} />
        <Choice label="Length" options={LENGTHS} value={length} onChange={setLength} />
      </div>
      <div className="space-y-5 border-t border-[#111814]/10 bg-[#f3efe6] p-5 dark:border-[#eef1ec]/10 dark:bg-[#0b1210] sm:p-7">
        <Message title="Send this" text={reply.first} />
        <Message title="If they ask again" text={reply.again} />
      </div>
    </section>
  );
}
