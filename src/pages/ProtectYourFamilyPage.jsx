import { useState } from "react";
import { Check, Clock } from "lucide-react";
import CourseLesson, { Bars, Slider, green, ink, muted } from "@/components/learn/CourseLesson";
import CourseShell from "@/components/learn/CourseShell";
import { formatCurrency } from "@/utils/currency";
import { BILL, COVER, FAMILY, MAX_WAIT_MONTHS, TWO_WAYS, coverNeeded, hospitalBill, planOrTerm } from "@/services/calculators/protectFamily";

// "step-" marks a lesson that has no page of its own to share progress with.
const LESSONS = ["step-health-bill", "health-insurance-basics", "step-term-or-savings", "term-insurance-basics"];

const IRDAI_HEALTH = { label: "IRDAI, India's insurance regulator, health insurance questions and answers", href: "https://irdai.gov.in/health-dept" };

const fmt = (v) => formatCurrency(Math.round(v), "INR");
// Large sums the way people say them: ₹2.1 crore, ₹17.4 lakh.
const words = (v) => (v >= 1e7 ? `₹${Number((v / 1e7).toFixed(2))} crore` : `₹${Number((v / 1e5).toFixed(1))} lakh`);

export default function ProtectYourFamilyPage() {
  return (
    <CourseShell
      title="Protect your family"
      seoTitle="Protect Your Family: 4 Quick Lessons"
      description="Health and term insurance in India: co-payments, waiting periods, savings plans and how much cover you need, in four two-minute lessons."
      path="/learn/protect-your-family"
      icon="/3d/nav-icon-padlock.webp"
      slugs={LESSONS}
      scope="This course covers insurance in India. Rules in other countries are different."
      recap="Read what your health policy leaves out, buy it before you need it and declare everything, keep insurance and investing apart, and work out your cover from what your family would need. Next, build the cash that covers what insurance doesn't."
      next={{ label: "Try the emergency fund calculator", to: "/emergency-fund-calculator" }}
      note="The bills, premiums and returns are examples, not quotes."
    >
      {(shared) => (
        <>
          <HospitalBill shared={shared(0)} />
          <WaitingPeriods shared={shared(1)} />
          <TermOrSavings shared={shared(2)} />
          <HowMuchCover shared={shared(3)} />
        </>
      )}
    </CourseShell>
  );
}

function HospitalBill({ shared }) {
  const [coPay, setCoPay] = useState(20);
  const base = hospitalBill(20);
  const live = hospitalBill(coPay);
  return (
    <CourseLesson
      {...shared}
      title="What health insurance pays"
      question={`Your health cover is ${fmt(COVER)}, with a 20% co-payment. A hospital bill comes to ${fmt(BILL)}. How much do you pay yourself?`}
      options={[
        { key: "none", label: "Nothing, I'm covered" },
        { key: "right", label: fmt(base.youPay) },
        { key: "most", label: fmt(base.insurerPays) },
      ]}
      answer="right"
      explain={`${fmt(base.youPay)}. A co-payment is the part of every claim you agree to pay, even when the bill is far below your cover.`}
      idea="A big cover amount isn't the whole story. Look for the co-payment, the limit on room rent, and the limits on certain treatments. If your only cover comes from your job, it usually ends when the job does, so think about a policy of your own too."
      action={{ text: "Find your policy's Customer Information Sheet. It lists the limits in simple words, and your insurer has to give you one.", label: "Read the guide to health insurance", to: "/learn/health-insurance-basics" }}
      source={IRDAI_HEALTH}
    >
      <Slider label="Co-payment" value={coPay} onChange={setCoPay} min={0} max={30} step={5} display={`${coPay}%`} />
      <Bars
        max={BILL}
        rows={[
          { label: "Insurer pays", value: live.insurerPays, display: fmt(live.insurerPays), strong: true },
          { label: "You pay", value: live.youPay, display: fmt(live.youPay) },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        {coPay === 0 ? "No co-payment, so the insurer pays it all, if nothing else in the policy limits it." : "This assumes the whole bill is allowed. Other limits could leave you paying more."}
      </p>
    </CourseLesson>
  );
}

function WaitingPeriods({ shared }) {
  const [months, setMonths] = useState(12);
  const rows = [
    { label: "An accident", from: 0, wait: "" },
    { label: "A new illness", from: 1, wait: "Usually after the first 30 days" },
    { label: "An illness you already had, and declared", from: MAX_WAIT_MONTHS, wait: `After ${MAX_WAIT_MONTHS} months at the latest` },
  ];
  return (
    <CourseLesson
      {...shared}
      title="Waiting periods"
      question="You have high blood pressure and tell the insurer when you buy a health policy. What's the longest they can make you wait before it's covered?"
      options={[
        { key: "one", label: "1 year" },
        { key: "three", label: "3 years" },
        { key: "never", label: "It's never covered" },
      ]}
      answer="three"
      explain="3 years. IRDAI doesn't allow any waiting period longer than 36 months, and some policies have shorter ones."
      idea="The clock only starts when you buy, so buy while you're healthy. Always declare what you have: hiding it can get a claim refused. If you change insurer at renewal, the waiting time you've already served moves with you."
      action={{ text: "Check your policy for its waiting periods, and note the date each one ends.", label: "Read the guide to health insurance", to: "/learn/health-insurance-basics" }}
      source={IRDAI_HEALTH}
    >
      <Slider label="Time since buying" value={months} onChange={setMonths} min={0} max={48} display={months === 1 ? "1 month" : `${months} months`} />
      <ul className="space-y-3">
        {rows.map((row) => {
          const covered = months >= row.from;
          const Icon = covered ? Check : Clock;
          return (
            <li key={row.label} className="flex items-start gap-3">
              <Icon size={18} aria-hidden="true" className={`mt-0.5 shrink-0 ${covered ? green : muted}`} />
              <span className={`text-[14.5px] leading-6 ${ink}`}>
                {row.label}: <strong className="font-semibold">{covered ? "covered" : "may have to wait"}</strong>
                {!covered && <span className={`block text-[13.5px] ${muted}`}>{row.wait}</span>}
              </span>
            </li>
          );
        })}
      </ul>
      <p className={`text-[14.5px] leading-6 ${ink}`}>Some treatments, such as cataract or hernia surgery, can also have a wait of up to {MAX_WAIT_MONTHS} months.</p>
    </CourseLesson>
  );
}

function TermOrSavings({ shared }) {
  const [investReturn, setInvestReturn] = useState(7);
  const live = planOrTerm(investReturn);
  const t = TWO_WAYS;
  return (
    <CourseLesson
      {...shared}
      title="Term insurance or a savings plan"
      question={`You pay for term insurance for ${t.years} years and you're still alive at the end. What do you normally get back?`}
      options={[
        { key: "all", label: "Everything I paid" },
        { key: "bonus", label: "What I paid, plus a bonus" },
        { key: "none", label: "Nothing" },
      ]}
      answer="none"
      explain="Nothing, and that's why it's the cheapest life insurance. You pay only for the protection. Plans that give money back charge you much more for the same cover."
      idea="Insurance is for the people who'd struggle without your income. Investing is for you. A plan that mixes the two often leaves your family with far too little cover. If nobody depends on your income, you may not need life insurance at all."
      action={{ text: "Look at any life policy you already pay for. How much would your family get? Don't cancel it before you check what you'd lose.", label: "Read the guide to term insurance", to: "/learn/term-insurance-basics" }}
      source={{ label: "NCFE, India's National Centre for Financial Education, why buy life insurance", href: "https://ncfe.org.in/why-buy-life-insurance/" }}
    >
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        Say you have {fmt(t.yearly)} a year for {t.years} years. A savings plan covers you for {words(t.planCover)} and grows at {t.planReturn}%. Or term insurance covers you for {words(t.termCover)} at {fmt(t.termPremium)} a year, and you invest the rest.
      </p>
      <Slider label="What your own investments earn" value={investReturn} onChange={setInvestReturn} min={3} max={12} display={`${investReturn}%`} />
      <Bars
        max={Math.max(live.plan, live.term)}
        rows={[
          { label: "If you live: savings plan", value: live.plan, display: words(live.plan), strong: live.plan > live.term },
          { label: "If you live: term, rest invested", value: live.term, display: words(live.term), strong: live.term >= live.plan },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        If you die, your family&apos;s cover is <strong className="font-semibold">{words(t.termCover)}</strong> with term insurance and {words(t.planCover)} plus any bonuses with the plan.
      </p>
    </CourseLesson>
  );
}

function HowMuchCover({ shared }) {
  const [years, setYears] = useState(15);
  const base = coverNeeded(15);
  const live = coverNeeded(years);
  const f = FAMILY;
  return (
    <CourseLesson
      {...shared}
      title="How much life cover"
      question={`You earn ${words(f.income)} a year. Your family would need 15 years of that, plus ${words(f.loans)} for loans and ${words(f.goals)} for education. You already have ${words(f.have)}. How much cover do you need?`}
      options={[
        { key: "debts", label: words(f.loans + f.goals) },
        { key: "ten", label: `${words(base.tenTimes)}, 10 times my income` },
        { key: "need", label: words(base.need) },
      ]}
      answer="need"
      explain={`${words(base.need)}. The popular “10 times your income” rule gives ${words(base.tenTimes)}, because it can't see your loans, your goals or your savings.`}
      idea="Add up the income your family would need, your loans and your big goals. Take away what you've already saved and any cover you have. It's a rough figure that leaves out inflation, so check it again after a marriage, a child or a new loan."
      action={{ text: "Do the sum for your own family, then check that your nominee is right and knows where the policy is.", label: "See three ways to work it out", to: "/blog/how-much-term-insurance-do-i-need" }}
      source={{ label: "IRDAI, why buy life insurance", href: "https://policyholder.gov.in/why-buy-life-insurance" }}
    >
      <Slider label="Years of income your family would need" value={years} onChange={setYears} min={0} max={25} display={`${years} ${years === 1 ? "year" : "years"}`} />
      <Bars
        max={coverNeeded(25).need}
        rows={[
          { label: "What this family needs", value: live.need, display: words(live.need), strong: true },
          { label: "10 times income", value: live.tenTimes, display: words(live.tenTimes) },
        ]}
      />
    </CourseLesson>
  );
}
