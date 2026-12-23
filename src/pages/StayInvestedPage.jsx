import { useState } from "react";
import CourseLesson, { Bars, Slider, ink } from "@/components/learn/CourseLesson";
import CourseShell from "@/components/learn/CourseShell";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { FALL, OTHERS_GAIN, TARGET, drift, fallThenGrow, oneFails, sellAndWait } from "@/services/calculators/stayInvested";

const LESSONS = ["risk-management", "behavioral-investing-mistakes", "rebalancing-a-portfolio", "life-stages-and-asset-allocation"];

const round = (v, digits = 3) => Number(v.toPrecision(digits));
const signed = (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Number(Math.abs(v).toFixed(1))}%`;

export default function StayInvestedPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(Math.round(v), currency);
  const about = (v) => fmt(round(v));

  return (
    <CourseShell
      title="Stay invested"
      seoTitle="Stay Invested: 4 Quick Lessons"
      description="Spreading risk, panic selling, rebalancing and how long to invest for, in four two-minute lessons. Guess first, then move the numbers."
      path="/learn/stay-invested"
      icon="/3d/nav-icon-padlock.webp"
      slugs={LESSONS}
      recap="Spread your money out, decide what you'll do before a fall comes, bring your mix back once a year, and let the date you need the money set how much goes in shares. Now see how much risk suits you."
      next={{ label: "Try the investment risk analyzer", to: "/investment-risk-analyzer" }}
      note="The rises and falls are examples, not forecasts. Investments can lose money."
    >
      {(shared) => (
        <>
          <SpreadOut shared={shared(0)} currency={currency} fmt={fmt} />
          <PanicSelling shared={shared(1)} currency={currency} fmt={fmt} about={about} />
          <Rebalancing shared={shared(2)} currency={currency} fmt={fmt} about={about} />
          <HowLong shared={shared(3)} currency={currency} about={about} />
        </>
      )}
    </CourseShell>
  );
}

function SpreadOut({ shared, currency, fmt }) {
  const [companies, setCompanies] = useState(20);
  const base = oneFails(currency, 20);
  const live = oneFails(currency, companies);
  return (
    <CourseLesson
      {...shared}
      title="Spreading your risk"
      question={`You split ${fmt(base.start)} equally between 20 companies. One goes bust and you lose all of that part. The other 19 gain ${OTHERS_GAIN}%. How did you do overall?`}
      options={[
        { key: "loss", label: "I lost money" },
        { key: "even", label: "I broke even" },
        { key: "gain", label: "I made a little" },
      ]}
      answer="gain"
      explain={`You made a little. You'd have ${fmt(base.end)}, a gain of ${base.changePct.toFixed(1)}%, even though one company went to zero.`}
      idea="Spreading your money means one failure can't ruin you. It doesn't protect you when the whole market falls, so sort out the basics first: an emergency fund, insurance if people depend on you, and no expensive debt. Then a bad year won't force you to sell."
      action={{ text: "Find your biggest single holding. What share of all your investments is it? Your employer's shares count too.", label: "Read the guide to risk", to: "/learn/risk-management" }}
      source={{ label: "OpenStax, Principles of Finance, 15.2 Risk and Return to Multiple Assets", href: "https://openstax.org/books/principles-finance/pages/15-2-risk-and-return-to-multiple-assets" }}
    >
      <Slider label="Companies you split it between" value={companies} onChange={setCompanies} min={1} max={50} display={String(companies)} />
      <Bars
        max={live.start * 1.08}
        rows={[
          { label: "You started with", value: live.start, display: fmt(live.start) },
          { label: "After one goes bust", value: live.end, display: fmt(live.end), strong: true },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        {companies === 1 ? "All your money was in the one that failed." : <>Overall: <strong className="font-semibold">{signed(live.changePct)}</strong></>}
      </p>
    </CourseLesson>
  );
}

function PanicSelling({ shared, currency, fmt, about }) {
  const [rise, setRise] = useState(20);
  const base = sellAndWait(currency, 20);
  const live = sellAndWait(currency, rise);
  return (
    <CourseLesson
      {...shared}
      title="Selling in a panic"
      question={`Your ${fmt(base.start)} falls ${FALL}%, so you sell. The market climbs 20% before you feel safe and buy back in. Later it returns to where it started. What do you have?`}
      options={[
        { key: "same", label: `${fmt(base.start)}, back to the start` },
        { key: "right", label: `About ${about(base.end)}` },
        { key: "sold", label: `${fmt(base.sold)}, what I sold for` },
      ]}
      answer="right"
      explain={`About ${about(base.end)}. Someone who did nothing is back to ${fmt(base.start)}. You missed the first part of the recovery, and that part can't be bought back.`}
      idea="Falls are normal, and they feel worse than they look on a chart. Selling only helps if you also know when to get back in, and nobody reliably does. Markets don't always recover quickly, so the real protection is not needing the money soon. Decide your rule while you're calm."
      action={{ text: "Write one sentence: “If my investments fall 30%, I will…” Keep it where you'll see it.", label: "Read about common mistakes", to: "/learn/behavioral-investing-mistakes" }}
      source={{ label: "Ontario Securities Commission, how market volatility affects your investments", href: "https://www.getsmarteraboutmoney.ca/learning-path/understanding-risk/how-volatility-affects-your-investments/" }}
    >
      <Slider label="How far it climbs before you buy back" value={rise} onChange={setRise} min={0} max={40} step={5} display={`${rise}%`} />
      <Bars
        max={live.start}
        rows={[
          { label: "Did nothing", value: live.start, display: fmt(live.start), strong: true },
          { label: "Sold, then bought back", value: live.end, display: about(live.end) },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        {rise === 0 ? "You'd have to buy back at the very bottom just to match doing nothing." : <>Waiting cost you <strong className="font-semibold">{about(live.start - live.end)}</strong>.</>}
      </p>
    </CourseLesson>
  );
}

function Rebalancing({ shared, currency, about }) {
  const [move, setMove] = useState(100);
  const base = drift(currency, 100);
  const live = drift(currency, move);
  const off = Math.abs(live.sharesPct - TARGET);
  return (
    <CourseLesson
      {...shared}
      title="Rebalancing"
      question={`You start with ${TARGET}% in shares and ${100 - TARGET}% in bonds. Over a few years your shares double and your bonds stay flat. How much is in shares now?`}
      options={[
        { key: "same", label: `Still ${TARGET}%` },
        { key: "mid", label: "About 65%" },
        { key: "right", label: `${Math.round(base.sharesPct)}%` },
      ]}
      answer="right"
      explain={`${Math.round(base.sharesPct)}%. You never chose to take more risk, but now a fall in shares would hurt you much more than you planned for.`}
      idea="Rebalancing means bringing your mix back to the one you chose. Check once a year. If you're a few points off, leave it. If you're far off, put new money into the smaller part first, since selling can mean tax and fees."
      action={{ text: "Work out your mix today: how much is in shares, and how much in bonds, deposits and cash?", label: "Read the guide to rebalancing", to: "/learn/rebalancing-a-portfolio" }}
      source={{ label: "Ontario Securities Commission, the benefits of re-balancing", href: "https://www.getsmarteraboutmoney.ca/learning-path/building-your-investing-strategy/the-benefits-of-re-balancing/" }}
    >
      <Slider label="Your shares move by" value={move} onChange={setMove} min={-50} max={100} step={10} display={move === 0 ? "No change" : signed(move)} />
      <Bars
        max={100}
        rows={[
          { label: "In shares now", value: live.sharesPct, display: `${Math.round(live.sharesPct)}%`, strong: true },
          { label: "In bonds now", value: live.bondsPct, display: `${100 - Math.round(live.sharesPct)}%` },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        {off < 0.5 ? `Right on your ${TARGET}/${100 - TARGET} plan.` : <>To get back to {TARGET}/{100 - TARGET}, move <strong className="font-semibold">{about(Math.abs(live.toMove))}</strong> from {live.toMove > 0 ? "shares to bonds" : "bonds to shares"}.</>}
      </p>
    </CourseLesson>
  );
}

function HowLong({ shared, currency, about }) {
  const [years, setYears] = useState(2);
  const base = fallThenGrow(currency, 2);
  const live = fallThenGrow(currency, years);
  const sharesWin = live.shares >= live.safe;
  return (
    <CourseLesson
      {...shared}
      title="How long you have"
      question="A is 30 and needs a house deposit in two years. B is 55 and has money they won't touch for 15 years. Whose money can hold more in shares?"
      options={[
        { key: "a", label: "A's, they're younger" },
        { key: "b", label: "B's, they can wait longer" },
      ]}
      answer="b"
      explain={`B's. If shares fell ${FALL}% in the first year, A would run out of time. In our example it takes about ${base.catchUp} years for shares to catch up with savings again.`}
      idea="Your age matters less than when you need the money. Give each goal its own mix: safer for the near ones, more shares for the far ones. As a goal gets closer, move its money to safety a little at a time, not all at once after a scare."
      action={{ text: "Next to each of your goals, write the number of years left. Is the money for the nearest one safe?", label: "Open Goals", to: "/goals" }}
      source={{ label: "Ontario Securities Commission, what is an investment time horizon?", href: "https://www.getsmarteraboutmoney.ca/learning-path/understanding-risk/what-is-an-investment-time-horizon/" }}
    >
      <Slider label="Years until you need the money" value={years} onChange={setYears} min={1} max={20} display={`${years} ${years === 1 ? "year" : "years"}`} />
      <Bars
        max={Math.max(live.shares, live.safe)}
        rows={[
          { label: `Shares: down ${FALL}% in year one, then up ${live.rate}% a year`, value: live.shares, display: about(live.shares), strong: sharesWin },
          { label: `Savings: up ${live.safeRate}% every year`, value: live.safe, display: about(live.safe), strong: !sharesWin },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        {sharesWin ? "Enough time to recover here. Real markets can take longer, and they don't rise evenly." : "Not enough time to recover from the fall."}
      </p>
    </CourseLesson>
  );
}
