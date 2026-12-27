// A month as 7 days across and a week per row. The month view shows it flat,
// the year view in 3D.
import { daysIn } from "@/services/tools/moneyCalendar";
import { pad } from "@/services/tools/months";
import { dueOn } from "@/services/tools/cashFlow";
import { KIND, PAID_COLOR } from "./kinds";

export const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** A month as cells: [{ date, day, col, row, items }]. */
export function monthCells(plan, month) {
  const first = (new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1).getDay() + 6) % 7;
  return Array.from({ length: daysIn(month) }, (_, i) => {
    const date = `${month}-${pad(i + 1)}`;
    const at = first + i;
    return { date, day: i + 1, col: at % 7, row: Math.floor(at / 7), items: dueOn(plan, date) };
  });
}

export const totalOf = (cell) => cell.items.reduce((sum, e) => sum + e.amount, 0);

/** A day's items as slabs. The stack's height follows the square root of its total, so small bills still show. */
export function slabs(cell, biggest, tall) {
  const total = totalOf(cell);
  const height = Math.max(tall * 0.1, tall * Math.sqrt(total / biggest));
  let from = 0;
  return cell.items.map((e) => {
    const h = (height * e.amount) / total;
    from += h;
    return { id: e.id, from: from - h, height: h, color: e.paidOn ? PAID_COLOR : KIND[e.kind].color };
  });
}
