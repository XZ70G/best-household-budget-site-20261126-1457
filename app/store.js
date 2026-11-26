// Hearth & Ledger — state store.
//
// Holds the household's budget data, persists it in localStorage, and
// computes every total the views show, so the numbers always agree:
// the planner, the dashboard and the reports all read from here.

import { CATEGORIES, DAYS_ELAPSED, DAYS_IN_MONTH, INCOME_SOURCES, MONTHLY_HISTORY, SEED_EXPENSES, SEED_GOALS } from "./data.js";

const STORAGE_KEY = "hearth-ledger-v1";

function freshState() {
  return {
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    expenses: SEED_EXPENSES.map((e) => ({ ...e })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    nextExpenseId: SEED_EXPENSES.length + 1,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.expenses) || !Array.isArray(parsed.goals)) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return freshState();
}

// --- Money helpers -------------------------------------------------------

export function money(n) {
  return "$" + Number(n).toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return "$" + Math.round(Number(n)).toLocaleString("en-AU");
}

export function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

// --- Totals --------------------------------------------------------------

export function totalIncome() {
  return round2(INCOME_SOURCES.reduce((sum, s) => sum + s.amount, 0));
}

export function totalSpent(state) {
  return round2(state.expenses.reduce((sum, e) => sum + Number(e.amount), 0));
}

export function totalBudget(state) {
  return round2(Object.values(state.budgets).reduce((sum, b) => sum + Number(b), 0));
}

export function spentByCategory(state) {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const e of state.expenses) {
    if (out[e.category] !== undefined) out[e.category] = round2(out[e.category] + Number(e.amount));
  }
  return out;
}

export function categoryName(id) {
  return (CATEGORIES.find((c) => c.id === id) || { name: id }).name;
}

export function categoryColour(id) {
  return (CATEGORIES.find((c) => c.id === id) || { colour: "#888888" }).colour;
}

export function totalSaved(state) {
  return round2(state.goals.reduce((sum, g) => sum + Number(g.saved), 0));
}

export function daysLeft() {
  return DAYS_IN_MONTH - DAYS_ELAPSED;
}

// Average daily spend so far, and the month-end projection if the
// household keeps spending at that daily rate.
export function dailyAverage(state) {
  return round2(totalSpent(state) / DAYS_ELAPSED);
}

export function projectedMonthEnd(state) {
  return round2(dailyAverage(state) * DAYS_IN_MONTH);
}

export function monthlyHistory(state) {
  // The current month's figure follows the live expenses, so the
  // reports chart always matches the dashboard.
  return MONTHLY_HISTORY.map((m) =>
    m.month === "Nov 2026" ? { ...m, spent: totalSpent(state) } : m,
  );
}

// --- Mutations (each caller saves and re-renders afterwards) -------------

export function addExpense(state, { date, category, description, amount }) {
  const expense = {
    id: "e" + String(state.nextExpenseId).padStart(2, "0"),
    date,
    category,
    description: description.trim(),
    amount: round2(amount),
  };
  state.nextExpenseId += 1;
  state.expenses.push(expense);
  state.expenses.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return expense;
}

export function updateExpense(state, id, fields) {
  const expense = state.expenses.find((e) => e.id === id);
  if (!expense) return false;
  Object.assign(expense, {
    date: fields.date,
    category: fields.category,
    description: fields.description.trim(),
    amount: round2(fields.amount),
  });
  state.expenses.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return true;
}

export function deleteExpense(state, id) {
  const before = state.expenses.length;
  state.expenses = state.expenses.filter((e) => e.id !== id);
  return state.expenses.length < before;
}

export function setBudget(state, categoryId, amount) {
  state.budgets[categoryId] = round2(Math.max(0, amount));
}

export function addToGoal(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.saved = round2(Math.max(0, Number(goal.saved) + round2(amount)));
  return true;
}

export function setGoalTarget(state, goalId, target) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.target = round2(Math.max(1, target));
  return true;
}
