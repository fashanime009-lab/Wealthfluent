import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { currencies } from "@/data/currencies";
import Sheet, { fieldClass, fieldLabel, fieldInput, primaryBtn } from "@/components/goals/Sheet";
import { createTrip, updateTrip, setPeople, saveExpense, deleteExpense, savePlanItem, deletePlanItem } from "@/services/trips";
import { CATEGORIES, guessCategory, dayList, sharesOf } from "./tripMath";

const TRIP_EMOJIS = ["✈️", "🏖️", "🏔️", "🏕️", "🚗", "🚆", "🌆", "🗼", "🏝️", "🎒", "🛳️", "🎉"];
const chip = (on) =>
  `rounded-full px-3 py-1.5 text-[12.5px] font-bold transition ${
    on ? "bg-[#111814] text-white dark:bg-[#eef1ec] dark:text-[#0b1210]" : "bg-[#111814]/[0.05] text-[#111814]/65 hover:text-[#111814] dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/60"
  }`;
const numInput = `${fieldInput} font-mono-tech tabular-nums`;

function useSymbol() {
  const { settings } = useSettings();
  return (currencies.find((c) => c.code === settings.currency) || currencies[0]).symbol;
}

export function Avatar({ person, size = 28 }) {
  return (
    <span
      title={person.name}
      className="grid flex-shrink-0 place-items-center rounded-full font-bold text-white ring-2 ring-[#ffffff] dark:ring-[#0f1714]"
      style={{ width: size, height: size, background: person.color, fontSize: size * 0.42 }}
    >
      {person.name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

// ------------------------------------------------------------------ trip
export function TripSheet({ trip = null, onClose, onCreated }) {
  const symbol = useSymbol();
  const [name, setName] = useState(trip?.name ?? "");
  const [emoji, setEmoji] = useState(trip?.emoji ?? "✈️");
  const [destination, setDestination] = useState(trip?.destination ?? "");
  const [startDate, setStart] = useState(trip?.startDate ?? "");
  const [endDate, setEnd] = useState(trip?.endDate ?? "");
  const [budget, setBudget] = useState(trip?.budget ? String(trip.budget) : "");
  const [people, setPeopleState] = useState(() => (trip ? trip.people.map((p) => ({ ...p })) : [{ name: "You" }]));
  const [newName, setNewName] = useState("");
  const used = new Set((trip?.expenses || []).flatMap((e) => [e.paidBy, e.to, ...Object.keys(sharesOf(e, trip.people))]));

  const addPerson = () => {
    const n = newName.trim();
    if (!n) return;
    setPeopleState((ps) => [...ps, { name: n }]);
    setNewName("");
  };

  const submit = (e) => {
    e.preventDefault();
    const list = people.filter((p) => p.name.trim());
    if (!name.trim() || !list.length) return;
    const fields = { name: name.trim(), emoji, destination: destination.trim(), startDate: startDate || null, endDate: endDate || startDate || null, budget: Number(budget) || 0 };
    if (trip) {
      updateTrip(trip.id, fields);
      setPeople(trip.id, list);
    } else {
      onCreated?.(createTrip({ ...fields, people: list.map((p) => p.name.trim()) }));
    }
    onClose();
  };

  return (
    <Sheet open onClose={onClose} eyebrow={trip ? "Edit trip" : "New trip"} title={trip ? trip.name : "Where are you going?"}>
      <form onSubmit={submit} className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {TRIP_EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEmoji(e)}
              aria-pressed={emoji === e}
              className={`grid h-10 w-10 place-items-center rounded-xl text-[20px] transition ${emoji === e ? "bg-[#047857]/12 ring-2 ring-[#047857] dark:ring-[#34d399]" : "bg-[#f4f7f2] hover:scale-105 dark:bg-[#ffffff]/[0.05]"}`}
            >
              {e}
            </button>
          ))}
        </div>
        <label className={fieldClass}>
          <span className={fieldLabel}>Trip name</span>
          <input required autoFocus={!trip} maxLength={50} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Goa with college friends" className={fieldInput} />
        </label>
        <label className={fieldClass}>
          <span className={fieldLabel}>Destination (optional)</span>
          <input maxLength={60} value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="e.g. North Goa" className={fieldInput} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={fieldClass}>
            <span className={fieldLabel}>From</span>
            <input type="date" value={startDate} onChange={(e) => setStart(e.target.value)} className={fieldInput} />
          </label>
          <label className={fieldClass}>
            <span className={fieldLabel}>To</span>
            <input type="date" min={startDate || undefined} value={endDate} onChange={(e) => setEnd(e.target.value)} className={fieldInput} />
          </label>
        </div>
        <label className={fieldClass}>
          <span className={fieldLabel}>Budget for the whole trip ({symbol}, optional)</span>
          <input type="number" inputMode="decimal" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="60000" className={numInput} />
        </label>

        <div className={fieldClass}>
          <span className={fieldLabel}>Who's going</span>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {people.map((p, i) => (
              <li key={p.id || i} className="flex items-center gap-1 rounded-full bg-[#ffffff] py-1 pl-1 pr-1.5 ring-1 ring-[#111814]/10 dark:bg-[#eef1ec]/8 dark:ring-[#eef1ec]/10">
                <Avatar person={{ name: p.name || "?", color: p.color || ["#047857", "#d97706", "#2563eb", "#db2777", "#7c3aed", "#0891b2", "#65a30d", "#dc2626"][i % 8] }} size={22} />
                <input
                  value={p.name}
                  aria-label={`Person ${i + 1} name`}
                  onChange={(e) => setPeopleState((ps) => ps.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                  className="w-[9ch] bg-transparent text-[13px] font-semibold text-[#111814] outline-none dark:text-[#eef1ec]"
                />
                {people.length > 1 && !(p.id && used.has(p.id)) && (
                  <button type="button" aria-label={`Remove ${p.name}`} onClick={() => setPeopleState((ps) => ps.filter((_, j) => j !== i))} className="text-[#111814]/35 hover:text-[#9a3412] dark:text-[#eef1ec]/35">
                    <X size={14} />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addPerson();
                }
              }}
              placeholder="Add a name"
              maxLength={20}
              className="h-9 flex-1 rounded-full bg-[#ffffff] px-3 text-[13px] text-[#111814] outline-none ring-1 ring-[#111814]/10 focus:ring-[#047857] dark:bg-[#eef1ec]/8 dark:text-[#eef1ec] dark:ring-[#eef1ec]/10"
            />
            <button type="button" onClick={addPerson} className="inline-flex h-9 items-center gap-1 rounded-full bg-[#047857] px-3 text-[12.5px] font-bold text-white dark:bg-[#34d399] dark:text-[#0b1210]">
              <Plus size={14} /> Add
            </button>
          </div>
          <p className="mt-2 text-[11.5px] text-[#111814]/45 dark:text-[#eef1ec]/40">Going alone? Keep just “You”. Add friends to split costs.</p>
        </div>

        <button type="submit" className={`${primaryBtn} w-full`}>
          {trip ? "Save trip" : "Create trip"}
        </button>
      </form>
    </Sheet>
  );
}

// --------------------------------------------------------------- expense
export function ExpenseSheet({ trip, expense = null, onClose, onSaved }) {
  const symbol = useSymbol();
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, false, v % 1 ? 2 : 0);
  const today = new Date().toISOString().slice(0, 10);
  const inTrip = trip.startDate && trip.endDate && today >= trip.startDate && today <= trip.endDate;

  const [title, setTitle] = useState(expense?.title ?? "");
  const [amount, setAmount] = useState(expense ? String(expense.amount) : "");
  const [category, setCategory] = useState(expense?.category ?? null); // null = auto
  const [paidBy, setPaidBy] = useState(expense?.paidBy ?? trip.people[0]?.id);
  const [mode, setMode] = useState(expense?.splitMode ?? "equal");
  const [among, setAmong] = useState(expense?.among ?? trip.people.map((p) => p.id));
  const [amounts, setAmounts] = useState(() => expense?.amounts ?? {});
  const [date, setDate] = useState(expense?.date ?? (inTrip ? today : trip.startDate || today));

  const n = Number(amount) || 0;
  const cat = category ?? guessCategory(title);
  const exactSum = Object.values(amounts).reduce((t, v) => t + (Number(v) || 0), 0);
  const exactOff = mode === "exact" ? Math.round((n - exactSum) * 100) / 100 : 0;
  const solo = trip.people.length === 1;
  const valid = title.trim() && n > 0 && (solo || (mode === "equal" ? among.length > 0 : Math.abs(exactOff) < 0.01));

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    saveExpense(trip.id, {
      id: expense?.id,
      title: title.trim(),
      amount: n,
      category: cat,
      paidBy,
      splitMode: solo ? "equal" : mode,
      among: solo ? [paidBy] : mode === "equal" ? among : undefined,
      amounts: !solo && mode === "exact" ? Object.fromEntries(Object.entries(amounts).map(([k, v]) => [k, Number(v) || 0])) : undefined,
      date,
      createdAt: expense?.createdAt,
    });
    onSaved?.(expense ? "Expense updated" : `Added ${fmt(n)} · ${CATEGORIES.find((c) => c.id === cat).label}`);
    onClose();
  };

  return (
    <Sheet open onClose={onClose} eyebrow={`${trip.emoji} ${trip.name}`} title={expense ? "Edit expense" : "Add an expense"}>
      <form onSubmit={submit} className="space-y-3">
        <label className={fieldClass}>
          <span className={fieldLabel}>What was it?</span>
          <input required autoFocus={!expense} maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Dinner at the beach shack" className={fieldInput} />
        </label>
        <label className={fieldClass}>
          <span className={fieldLabel}>Amount ({symbol})</span>
          <input required type="number" inputMode="decimal" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="2400" className={`${numInput} text-[24px]`} />
        </label>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((c) => (
            <button key={c.id} type="button" onClick={() => setCategory(c.id)} className={chip(cat === c.id)}>
              {c.emoji} {c.label}
            </button>
          ))}
          {category === null && title.trim() && cat !== "other" && <span className="text-[11.5px] font-semibold text-[#047857] dark:text-[#34d399]">auto</span>}
        </div>

        {!solo && (
          <>
            <div className={fieldClass}>
              <span className={fieldLabel}>Who paid?</span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {trip.people.map((p) => (
                  <button key={p.id} type="button" onClick={() => setPaidBy(p.id)} className={`${chip(paidBy === p.id)} inline-flex items-center gap-1.5 !pl-1`}>
                    <Avatar person={p} size={20} /> {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className={fieldClass}>
              <div className="flex items-center justify-between">
                <span className={fieldLabel}>Split</span>
                <div className="flex rounded-full bg-[#111814]/[0.06] p-0.5 dark:bg-[#eef1ec]/8">
                  {[
                    ["equal", "Equally"],
                    ["exact", "Exact amounts"],
                  ].map(([m, l]) => (
                    <button key={m} type="button" onClick={() => setMode(m)} className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${mode === m ? "bg-[#ffffff] text-[#111814] shadow-sm dark:bg-[#0b1210] dark:text-[#eef1ec]" : "text-[#111814]/55 dark:text-[#eef1ec]/55"}`}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              {mode === "equal" ? (
                <>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {trip.people.map((p) => {
                      const on = among.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setAmong((a) => (on ? a.filter((x) => x !== p.id) : [...a, p.id]))}
                          className={`${chip(on)} inline-flex items-center gap-1.5 !pl-1 ${on ? "" : "opacity-60"}`}
                        >
                          <Avatar person={p} size={20} /> {p.name}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[12px] text-[#111814]/55 dark:text-[#eef1ec]/50">
                    {among.length ? (
                      <>
                        <span className="font-mono-tech font-semibold text-[#111814] dark:text-[#eef1ec]">{fmt(n / among.length)}</span> each for {among.length} {among.length === 1 ? "person" : "people"}
                      </>
                    ) : (
                      "Pick at least one person."
                    )}
                  </p>
                </>
              ) : (
                <>
                  <div className="mt-2 space-y-1.5">
                    {trip.people.map((p) => (
                      <div key={p.id} className="flex items-center gap-2">
                        <Avatar person={p} size={22} />
                        <span className="flex-1 text-[13px] font-semibold text-[#111814] dark:text-[#eef1ec]">{p.name}</span>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="0.01"
                          aria-label={`${p.name}'s amount`}
                          value={amounts[p.id] ?? ""}
                          onChange={(e) => setAmounts((a) => ({ ...a, [p.id]: e.target.value }))}
                          placeholder="0"
                          className="font-mono-tech h-9 w-28 rounded-xl bg-[#ffffff] px-3 text-right text-[14px] tabular-nums text-[#111814] outline-none ring-1 ring-[#111814]/10 focus:ring-[#047857] dark:bg-[#eef1ec]/8 dark:text-[#eef1ec] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>
                    ))}
                  </div>
                  <p className={`mt-2 text-[12px] font-semibold ${Math.abs(exactOff) < 0.01 ? "text-[#047857] dark:text-[#34d399]" : "text-[#9a3412] dark:text-[#fb923c]"}`}>
                    {Math.abs(exactOff) < 0.01 ? "Adds up ✓" : exactOff > 0 ? `${fmt(exactOff)} left to assign` : `${fmt(-exactOff)} too much`}
                  </p>
                </>
              )}
            </div>
          </>
        )}

        <label className={fieldClass}>
          <span className={fieldLabel}>Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={fieldInput} />
        </label>

        <button type="submit" disabled={!valid} className={`${primaryBtn} w-full disabled:opacity-50`}>
          {expense ? "Save expense" : n ? `Add ${fmt(n)}` : "Add expense"}
        </button>
        {expense && (
          <button
            type="button"
            onClick={() => {
              deleteExpense(trip.id, expense.id);
              onSaved?.("Expense deleted");
              onClose();
            }}
            className="w-full py-2 text-[13px] font-semibold text-[#9a3412] dark:text-[#fb923c]"
          >
            Delete this expense
          </button>
        )}
      </form>
    </Sheet>
  );
}

// ------------------------------------------------------------- plan item
export function PlanItemSheet({ trip, item = null, day = null, onClose }) {
  const symbol = useSymbol();
  const days = dayList(trip);
  const [title, setTitle] = useState(item?.title ?? "");
  const [date, setDate] = useState(item?.date ?? day ?? days[0] ?? "");
  const [time, setTime] = useState(item?.time ?? "");
  const [place, setPlace] = useState(item?.place ?? "");
  const [cost, setCost] = useState(item?.cost ? String(item.cost) : "");
  const [note, setNote] = useState(item?.note ?? "");

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    savePlanItem(trip.id, { id: item?.id, title: title.trim(), date: date || null, time, place: place.trim(), cost: Number(cost) || 0, note: note.trim(), done: item?.done ?? false });
    onClose();
  };

  return (
    <Sheet open onClose={onClose} eyebrow={`${trip.emoji} ${trip.name}`} title={item ? "Edit plan" : "Add to the plan"}>
      <form onSubmit={submit} className="space-y-3">
        <label className={fieldClass}>
          <span className={fieldLabel}>What</span>
          <input required autoFocus={!item} maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Sunset at Chapora Fort" className={fieldInput} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={fieldClass}>
            <span className={fieldLabel}>Day</span>
            {days.length ? (
              <select value={date} onChange={(e) => setDate(e.target.value)} className={fieldInput}>
                {days.map((d, i) => (
                  <option key={d} value={d}>
                    Day {i + 1} · {new Date(d).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
                  </option>
                ))}
              </select>
            ) : (
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={fieldInput} />
            )}
          </label>
          <label className={fieldClass}>
            <span className={fieldLabel}>Time (optional)</span>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={fieldInput} />
          </label>
        </div>
        <label className={fieldClass}>
          <span className={fieldLabel}>Place (optional)</span>
          <input maxLength={60} value={place} onChange={(e) => setPlace(e.target.value)} placeholder="e.g. Vagator" className={fieldInput} />
        </label>
        <label className={fieldClass}>
          <span className={fieldLabel}>Expected cost ({symbol}, optional)</span>
          <input type="number" inputMode="decimal" min="0" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0" className={numInput} />
        </label>
        <label className={fieldClass}>
          <span className={fieldLabel}>Note (optional)</span>
          <input maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Book tickets a day before" className={fieldInput} />
        </label>
        <button type="submit" className={`${primaryBtn} w-full`}>
          {item ? "Save" : "Add to plan"}
        </button>
        {item && (
          <button
            type="button"
            onClick={() => {
              deletePlanItem(trip.id, item.id);
              onClose();
            }}
            className="w-full py-2 text-[13px] font-semibold text-[#9a3412] dark:text-[#fb923c]"
          >
            Remove from plan
          </button>
        )}
      </form>
    </Sheet>
  );
}
