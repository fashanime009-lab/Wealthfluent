import { Link } from "react-router-dom";
import { green, ink, muted } from "@/components/plan/styles";
import { CATEGORY_DATA, TOTAL_CALCULATORS, calculatorCategories } from "@/data/calculators";
import SectionHead from "./SectionHead";

/** Every calculator by name, so none is more than one tap away. */
export default function AllCalculators() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
      <SectionHead
        eyebrow="Calculators"
        title={`${TOTAL_CALCULATORS} free calculators. Every one shows real maths.`}
        link={{ to: "/calculators", label: "Browse with examples" }}
      />
      <div className="mt-8 gap-x-8 sm:columns-2 lg:columns-3">
        {calculatorCategories
          .filter((c) => CATEGORY_DATA[c.id]?.calculators.length)
          .map((c) => (
            <div key={c.id} className="mb-8 break-inside-avoid">
              <h3 className={`flex items-center gap-2 border-b border-[#111814]/12 pb-2.5 text-[15px] font-bold dark:border-[#eef1ec]/12 ${ink}`}>
                <c.icon size={17} aria-hidden="true" className={green} />
                {c.name}
                <span className={`font-mono-tech ml-auto text-[13px] font-semibold ${muted}`}>{CATEGORY_DATA[c.id].calculators.length}</span>
              </h3>
              <ul className="mt-1.5">
                {CATEGORY_DATA[c.id].calculators.map((tool) => (
                  <li key={tool.route}>
                    <Link
                      to={tool.route}
                      className="flex min-h-[38px] items-center text-[14.5px] text-[#111814]/80 underline-offset-4 transition hover:text-[#047857] hover:underline dark:text-[#eef1ec]/80 dark:hover:text-[#34d399]"
                    >
                      {tool.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </section>
  );
}
