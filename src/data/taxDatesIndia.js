// India's income tax dates for individuals. Set by the Income-tax Act, 2025:
// returns by section 263 (as changed by the Finance Act, 2026, which moved
// business returns without an audit to 31 August), advance tax by section 408.
// The government sometimes extends a date for one year, so check these every
// April and whenever an extension is announced, then update CHECKED.
export const CHECKED = "28 December 2026";
export const OFFICIAL = "https://www.incometax.gov.in/iec/foportal/";

export const TAX_WHO = [
  { id: "none", label: "Don't show" },
  { id: "salary", label: "Salary or pension" },
  { id: "business", label: "Business or freelance" },
];

export const TAX_DATES = [
  { id: "adv1", month: 6, day: 15, name: "Advance tax: 15% paid by today", advance: true },
  { id: "itr-salary", month: 7, day: 31, name: "Income tax return due", who: "salary" },
  { id: "itr-business", month: 8, day: 31, name: "Income tax return due (no audit)", who: "business" },
  { id: "adv2", month: 9, day: 15, name: "Advance tax: 45% paid by today", advance: true },
  { id: "adv3", month: 12, day: 15, name: "Advance tax: 75% paid by today", advance: true },
  { id: "late", month: 12, day: 31, name: "Last day to file a late return" },
  { id: "adv4", month: 3, day: 15, name: "Advance tax: 100% paid by today", advance: true },
];

// The same dates as a table for the page, with the audited returns too.
export const TAX_TABLE = [
  ["15 June", "Advance tax, 15%", "Anyone who owes advance tax"],
  ["31 July", "Income tax return", "Salary, pension and others without business income"],
  ["31 August", "Income tax return", "Business or profession, no audit"],
  ["15 September", "Advance tax, 45% in total", "Anyone who owes advance tax"],
  ["31 October", "Income tax return", "Accounts that must be audited"],
  ["15 December", "Advance tax, 75% in total", "Anyone who owes advance tax"],
  ["31 December", "Late return, last day", "Anyone who missed their date"],
  ["15 March", "Advance tax, 100%", "Anyone who owes advance tax"],
];
