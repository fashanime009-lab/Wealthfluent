// One small summary of the visitor's Goals and Trips (both stored only in
// this browser), for the Goals/Trips switcher and the navbar's Goals menu.
import { getPersonalGoals } from "./personalGoals";
import { getTrips } from "./trips";

export function plansSummary(now = Date.now()) {
  const goals = getPersonalGoals();
  const trips = getTrips();
  const active = goals.filter((g) => !g.completed);
  const saved = goals.reduce((t, g) => t + (Number(g.currentAmount) || 0), 0);
  const day = 864e5;
  const live = trips.filter((t) => {
    if (!t.startDate) return true;
    return now < new Date(t.endDate || t.startDate).getTime() + day;
  });
  const next = live
    .filter((t) => t.startDate)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0] || live[0] || null;
  return {
    goals: goals.length,
    activeGoals: active.length,
    reached: goals.length - active.length,
    saved,
    trips: trips.length,
    liveTrips: live.length,
    nextTrip: next,
  };
}
