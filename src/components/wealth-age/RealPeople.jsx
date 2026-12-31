import { Link } from "react-router-dom";
import { card, green, ink, muted } from "@/components/plan/styles";
import { ageWords, compareWithMedian, groupOf, surveyFor } from "@/data/netWorthByAge";
import { PUT_IN } from "@/components/sip/colors";

const link = `font-semibold underline decoration-current/30 underline-offset-4 ${green}`;

/** The visitor's net worth next to the official median for their age. */
export default function RealPeople({ age, netWorth, currency, fmt }) {
  const survey = surveyFor(currency);
  const found = survey && compareWithMedian(survey, groupOf(survey, age).id, netWorth);
  const most = found && Math.max(found.group.median, netWorth, 1);
  const bar = (name, amount, color) => (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-[14px]">
        <span className={ink}>{name}</span>
        <span className={`font-mono-tech font-semibold tabular-nums ${ink}`}>{fmt(amount)}</span>
      </div>
      <div className="mt-1.5 h-3 rounded-full bg-[#111814]/[0.07] dark:bg-[#eef1ec]/10" aria-hidden="true">
        <div className="h-full rounded-full" style={{ width: `${(Math.max(0, amount) / most) * 100}%`, backgroundColor: color }} />
      </div>
    </div>
  );
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Next to real people your age</h2>
      {found ? (
        <>
          <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>
            The typical {survey.people} {survey.ageIntro} {ageWords(found.group.label)}, from {survey.source}.
          </p>
          <div className="mt-5 space-y-4">
            {bar("You", netWorth, PUT_IN)}
            {bar(`Typical ${survey.unit}`, found.group.median, "#8a968f")}
          </div>
          <p className={`mt-4 text-[13px] leading-5 ${muted}`}>
            The survey counts everything a whole {survey.unit} owns, including its home. To compare fairly, count yours the same way.{" "}
            <Link to={survey.path} className={link}>See every age group</Link>
          </p>
        </>
      ) : (
        <p className={`mt-2 text-[14px] leading-6 ${ink}`}>
          {currency === "INR" ? (
            <>
              India has no official figures for net worth by age, so we won&apos;t guess one. You can still see how you compare with{" "}
              <Link to="/am-i-in-the-top-1-percent-india" className={link}>the top 1% in India</Link> or{" "}
              <Link to="/net-worth-percentile" className={link}>the whole world</Link>.
            </>
          ) : (
            <>
              We don&apos;t have official figures by age in your currency. You can still see{" "}
              <Link to="/net-worth-percentile" className={link}>where your net worth ranks in the world</Link>.
            </>
          )}
        </p>
      )}
    </div>
  );
}
