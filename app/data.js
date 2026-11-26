// Hearth & Ledger — seed data for November 2026.
//
// One Perth household, two adults. Every figure below is example data,
// chosen so the totals add up exactly:
//   income  $9,120.00  (salaries $6,400 + $2,550, bank interest $170)
//   spent   $4,592.55  (the 26 expenses listed here, grouped by category)
//   left    $4,527.45  (income minus spent, as at 26 November)
// Category budgets total $5,140.00; category actuals total $4,592.55.

export const MONTH_LABEL = "November 2026";
export const DAYS_IN_MONTH = 30;
export const DAYS_ELAPSED = 26; // figures are as at 26 November 2026

export const INCOME_SOURCES = [
  { label: "Salary — Alex (full-time)", amount: 6400.00 },
  { label: "Salary — Sam (part-time)", amount: 2550.00 },
  { label: "Bank interest", amount: 170.00 },
];

export const CATEGORIES = [
  { id: "rent",       name: "Rent & housing",  budget: 2400.00, colour: "#1f4d3a" },
  { id: "groceries",  name: "Groceries",       budget: 950.00,  colour: "#c96f4a" },
  { id: "utilities",  name: "Utilities",       budget: 320.00,  colour: "#d9a441" },
  { id: "transport",  name: "Transport",       budget: 420.00,  colour: "#4a7a96" },
  { id: "dining",     name: "Dining out",      budget: 300.00,  colour: "#8a5a9e" },
  { id: "entertain",  name: "Entertainment",   budget: 180.00,  colour: "#5a9e6f" },
  { id: "health",     name: "Health",          budget: 220.00,  colour: "#b0483e" },
  { id: "clothing",   name: "Clothing",        budget: 150.00,  colour: "#7a6a4f" },
  { id: "household",  name: "Household",       budget: 200.00,  colour: "#3e6b8a" },
];

// Each expense belongs to one category; per-category sums equal the
// actuals shown in the planner (rent 2400.00, groceries 812.40,
// utilities 286.10, transport 348.75, dining 264.50, entertainment
// 142.00, health 96.00, clothing 88.20, household 154.60).
export const SEED_EXPENSES = [
  { id: "e01", date: "2026-11-01", category: "rent",       description: "Monthly rent — 2-bed unit, Maylands", amount: 2400.00 },
  { id: "e02", date: "2026-11-03", category: "groceries",  description: "Woolworths weekly shop",            amount: 186.20 },
  { id: "e03", date: "2026-11-04", category: "household",  description: "Cleaning supplies",                 amount: 62.35 },
  { id: "e04", date: "2026-11-05", category: "utilities",  description: "Synergy electricity bill",           amount: 142.80 },
  { id: "e05", date: "2026-11-06", category: "entertain",  description: "Cinema tickets — two adults",        amount: 46.00 },
  { id: "e06", date: "2026-11-02", category: "transport",  description: "SmartRider top-up",                  amount: 120.00 },
  { id: "e07", date: "2026-11-07", category: "dining",     description: "Dinner — Thai on Beaufort St",       amount: 68.50 },
  { id: "e08", date: "2026-11-08", category: "transport",  description: "Fuel — BP",                          amount: 86.40 },
  { id: "e09", date: "2026-11-09", category: "health",     description: "Pharmacy — prescriptions",           amount: 41.50 },
  { id: "e10", date: "2026-11-10", category: "groceries",  description: "Coles weekly shop",                  amount: 172.45 },
  { id: "e11", date: "2026-11-11", category: "clothing",   description: "Work shoes",                         amount: 88.20 },
  { id: "e12", date: "2026-11-12", category: "utilities",  description: "Water Corporation bill",             amount: 68.40 },
  { id: "e13", date: "2026-11-13", category: "entertain",  description: "Streaming — Netflix + Stan",         amount: 38.00 },
  { id: "e14", date: "2026-11-14", category: "dining",     description: "Lunch — cafe in Fremantle",          amount: 42.00 },
  { id: "e15", date: "2026-11-15", category: "transport",  description: "Fuel — Ampol",                       amount: 92.35 },
  { id: "e16", date: "2026-11-16", category: "health",     description: "GP visit — gap fee",                 amount: 54.50 },
  { id: "e17", date: "2026-11-17", category: "groceries",  description: "Woolworths weekly shop",            amount: 198.60 },
  { id: "e18", date: "2026-11-18", category: "utilities",  description: "Internet — Aussie Broadband",        amount: 74.90 },
  { id: "e19", date: "2026-11-19", category: "household",  description: "Replacement kettle",                 amount: 92.25 },
  { id: "e20", date: "2026-11-20", category: "entertain",  description: "Gig tickets — local band",           amount: 58.00 },
  { id: "e21", date: "2026-11-21", category: "dining",     description: "Takeaway pizza",                     amount: 38.90 },
  { id: "e22", date: "2026-11-21", category: "transport",  description: "Parking — Perth CBD",                amount: 50.00 },
  { id: "e23", date: "2026-11-23", category: "dining",     description: "Brunch — Leederville",               amount: 74.20 },
  { id: "e24", date: "2026-11-24", category: "groceries",  description: "Coles top-up shop",                  amount: 145.30 },
  { id: "e25", date: "2026-11-25", category: "groceries",  description: "Spudshed fruit & veg",               amount: 109.85 },
  { id: "e26", date: "2026-11-25", category: "dining",     description: "Coffee & pastries",                  amount: 40.90 },
];

export const SEED_GOALS = [
  { id: "g1", name: "Emergency fund",      note: "Three months of essential costs", target: 12000.00, saved: 7450.00 },
  { id: "g2", name: "Japan trip — 2027",   note: "Two weeks in Kyoto and Tokyo",    target: 6000.00,  saved: 2380.00 },
  { id: "g3", name: "Next car",            note: "Deposit for a replacement car",    target: 15000.00, saved: 5200.00 },
];

// Past months, for the reports chart: total spending per month.
export const MONTHLY_HISTORY = [
  { month: "Jul 2026", spent: 5320.40 },
  { month: "Aug 2026", spent: 5104.75 },
  { month: "Sep 2026", spent: 5486.10 },
  { month: "Oct 2026", spent: 5210.85 },
  { month: "Nov 2026", spent: 4592.55 }, // so far, 26 of 30 days
];
