import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { plansSummary } from "@/services/plansSummary";
import { TRIPS_EVENT } from "@/services/trips";

// Goals and Trips are one product with two sides. This switcher sits at the
// top of both pages so either is one tap away, with live counts.
export default function PlansSwitcher() {
  const [sum, setSum] = useState(null);
  useEffect(() => {
    const refresh = () => setSum(plansSummary());
    refresh();
    window.addEventListener("finaiw:personal-goals-updated", refresh);
    window.addEventListener(TRIPS_EVENT, refresh);
    return () => {
      window.removeEventListener("finaiw:personal-goals-updated", refresh);
      window.removeEventListener(TRIPS_EVENT, refresh);
    };
  }, []);

  const tabs = [
    { to: "/goals", emoji: "🎯", label: "Goals", count: sum?.activeGoals },
    { to: "/trips", emoji: "🧳", label: "Trips", count: sum?.liveTrips },
  ];

  return (
    <nav aria-label="Goals and Trips" className="mb-5 flex w-fit gap-1 rounded-full bg-[#ffffff] p-1 shadow-[0_10px_30px_-20px_rgba(20,40,30,0.5)] ring-1 ring-[#111814]/8 dark:bg-[#0f1714] dark:ring-[#eef1ec]/10">
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end
          className={({ isActive }) =>
            `inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-bold transition ${
              isActive ? "bg-[#052e22] text-[#eef1ec] dark:bg-[#34d399] dark:text-[#052e22]" : "text-[#111814]/60 hover:text-[#111814] dark:text-[#eef1ec]/55 dark:hover:text-[#eef1ec]"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span aria-hidden="true">{t.emoji}</span>
              {t.label}
              {t.count > 0 && (
                <span
                  className={`font-mono-tech grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] ${
                    isActive ? "bg-[#34d399] text-[#052e22] dark:bg-[#052e22] dark:text-[#34d399]" : "bg-[#111814]/8 text-[#111814]/70 dark:bg-[#eef1ec]/10 dark:text-[#eef1ec]/70"
                  }`}
                >
                  {t.count}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
