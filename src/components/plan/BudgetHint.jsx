import { Link } from "react-router-dom";
import { green, muted } from "./styles";

/** For a visitor with nothing to use from a budget yet: a line pointing to it. */
export default function BudgetHint({ children, label = "Work it out in the Budget Planner" }) {
  return (
    <p className={`mt-4 text-[13.5px] leading-6 ${muted}`}>
      {children}{" "}
      <Link to="/budget-planner" className={`font-semibold underline decoration-current/30 underline-offset-4 ${green}`}>{label}</Link>
    </p>
  );
}
