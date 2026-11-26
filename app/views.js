// Hearth & Ledger — route views.
//
// Each view renders one page into #app from the store, then wires up
// its controls. Every button and input on every page does something
// real: editing a budget, an expense or a goal updates the totals on
// every other page, because they all read the same store.

import { CATEGORIES, DAYS_ELAPSED, DAYS_IN_MONTH, INCOME_SOURCES, MONTH_LABEL } from "./data.js";
import {
  addExpense, addToGoal, categoryColour, categoryName, dailyAverage, deleteExpense,
  daysLeft, money, money0, monthlyHistory, projectedMonthEnd, resetState, round2,
  saveState, setBudget, setGoalTarget, spentByCategory, totalBudget, totalIncome,
  totalSaved, totalSpent, updateExpense,
} from "./store.js";
import { drawBars, drawDonut } from "./charts.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function fmtDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[m - 1]} ${y}`;
}

function pct(part, whole) {
  if (whole <= 0) return 0;
  return Math.min(100, Math.round((part / whole) * 100));
}

function statCard(label, value, note, cls) {
  return `<div class="card"><div class="stat-label">${label}</div>
    <div class="stat-value ${cls || ""}">${value}</div>
    <div class="stat-note">${note}</div></div>`;
}

function expenseRows(expenses, limit) {
  return expenses.slice(0, limit).map((e) => `<tr>
    <td>${fmtDate(e.date)}</td><td>${esc(e.description)}</td>
    <td>${esc(categoryName(e.category))}</td><td class="num">${money(e.amount)}</td>
  </tr>`).join("");
}

// --- Dashboard -----------------------------------------------------------

export function viewDashboard(state) {
  const income = totalIncome();
  const spent = totalSpent(state);
  const left = round2(income - spent);
  const budget = totalBudget(state);
  const budgetLeft = round2(budget - spent);
  const byCat = spentByCategory(state);
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: byCat[c.id], colour: c.colour }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const topCats = [...CATEGORIES]
    .map((c) => ({ ...c, spent: byCat[c.id] }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 4);
  const recent = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1));

  return `<h1>November budget at a glance</h1>
  <p class="lede">Example household data for ${MONTH_LABEL}, as at 26 November — ${daysLeft()} days left in the month.
  Add an expense, change a budget or top up a goal and every figure on this page moves with it.</p>

  <div class="grid grid-4">
    ${statCard("Income this month", money(income), INCOME_SOURCES.map((s) => esc(s.label)).join(" · "))}
    ${statCard("Spent so far", money(spent), `${DAYS_ELAPSED} of ${DAYS_IN_MONTH} days · ${money(dailyAverage(state))} a day on average`)}
    ${statCard("Money left", money(left), "Income minus spending", "positive")}
    ${statCard("Budget remaining", money(budgetLeft), `of ${money(budget)} planned for the month`, budgetLeft < 0 ? "warning" : "positive")}
  </div>

  <div class="grid grid-2">
    <section class="card">
      <h2>Where the money went</h2>
      <div class="chart-wrap">
        <canvas class="chart" id="donut" width="240" height="240" role="img"
          aria-label="Doughnut chart of spending by category"></canvas>
        <ul class="legend">${slices.map((s) => `<li><span class="swatch" style="background:${s.colour}"></span>
          ${esc(s.label)}<span class="amt">${money(s.value)}</span></li>`).join("")}</ul>
      </div>
    </section>
    <section class="card">
      <h2>Biggest categories</h2>
      ${topCats.map((c) => `<div class="progress-row"><span class="cat">${esc(c.name)}</span>
        <span class="bar-track"><span class="bar-fill" style="display:block;width:${pct(c.spent, state.budgets[c.id])}%"></span></span>
        <span class="num">${money0(c.spent)} / ${money0(state.budgets[c.id])}</span></div>`).join("")}
      <p class="muted">Bars show spending against each category's monthly budget.
      <a href="#/planner">Adjust the budgets</a> or <a href="#/expenses">see every expense</a>.</p>
    </section>
  </div>

  <div class="grid grid-2">
    <section class="card">
      <h2>Recent expenses</h2>
      <div class="table-scroll"><table>
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
        <tbody>${expenseRows(recent, 6)}</tbody>
      </table></div>
      <p style="margin-top:12px"><a class="btn btn-secondary btn-small" href="#/expenses">All ${state.expenses.length} expenses</a></p>
    </section>
    <section class="card">
      <h2>Savings goals</h2>
      <p class="muted">${money(totalSaved(state))} saved across ${state.goals.length} goals.</p>
      ${state.goals.map((g) => `<div class="progress-row"><span class="cat">${esc(g.name)}</span>
        <span class="bar-track"><span class="bar-fill" style="display:block;width:${pct(g.saved, g.target)}%"></span></span>
        <span class="num">${pct(g.saved, g.target)}%</span></div>`).join("")}
      <p style="margin-top:12px"><a class="btn btn-secondary btn-small" href="#/goals">Add funds to a goal</a></p>
    </section>
  </div>`;
}

export function afterDashboard(state) {
  const byCat = spentByCategory(state);
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: byCat[c.id], colour: c.colour }));
  drawDonut(document.getElementById("donut"), slices);
}

// --- Budget planner ------------------------------------------------------

export function viewPlanner(state) {
  const byCat = spentByCategory(state);
  const budget = totalBudget(state);
  const spent = totalSpent(state);
  return `<h1>Budget planner</h1>
  <p class="lede">Set what each category may cost this month. Type a new amount and press Enter, or click
  outside the box — the totals below update straight away, and the change is saved in this browser.</p>

  <div class="grid grid-4">
    ${statCard("Total planned", money(budget), "Sum of all category budgets", "", "total-budget")}
    ${statCard("Spent so far", money(spent), `${DAYS_ELAPSED} of ${DAYS_IN_MONTH} days gone`)}
    ${statCard("Budget remaining", money(round2(budget - spent)), "Planned minus spent", budget - spent < 0 ? "warning" : "positive")}
    ${statCard("Income", money(totalIncome()), "Left after spending: " + money(round2(totalIncome() - spent)), "positive")}
  </div>

  <section class="card">
    <h2>Monthly budgets by category</h2>
    <div class="table-scroll"><table>
      <thead><tr><th>Category</th><th class="num">Budgeted</th><th class="num">Spent</th><th class="num">Remaining</th><th>Status</th></tr></thead>
      <tbody>
      ${CATEGORIES.map((c) => {
        const spentCat = byCat[c.id];
        const remaining = round2(state.budgets[c.id] - spentCat);
        const status = remaining < 0 ? "Over budget" : pct(spentCat, state.budgets[c.id]) >= 90 ? "Nearly used up" : "On track";
        return `<tr>
          <td><strong>${esc(c.name)}</strong></td>
          <td class="num"><label class="muted" for="budget-${c.id}" style="display:none">Budget for ${esc(c.name)}</label>
            <input id="budget-${c.id}" type="number" min="0" step="1" value="${state.budgets[c.id]}"
              data-budget="${c.id}" style="max-width:120px;text-align:right" aria-label="Monthly budget for ${esc(c.name)}"></td>
          <td class="num">${money(spentCat)}</td>
          <td class="num">${money(remaining)}</td>
          <td>${status}</td>
        </tr>`;
      }).join("")}
      </tbody>
      <tfoot><tr class="total-row"><td>Total</td>
        <td class="num" id="planner-total-budget">${money(budget)}</td>
        <td class="num">${money(spent)}</td>
        <td class="num" id="planner-total-remaining">${money(round2(budget - spent))}</td><td></td></tr></tfoot>
    </table></div>
    <p class="muted">Tip: rent is the fixed cost here — the flexible categories are groceries, dining out and
    entertainment. If one goes over, pull the same amount back from another to keep the month balanced.</p>
    <p><button class="btn btn-secondary" id="reset-data">Reset to the example data</button></p>
  </section>`;
}

export function afterPlanner(state, rerender) {
  document.querySelectorAll("[data-budget]").forEach((input) => {
    input.addEventListener("change", () => {
      const value = Number(input.value);
      if (!Number.isFinite(value) || value < 0) {
        input.value = state.budgets[input.dataset.budget];
        return;
      }
      setBudget(state, input.dataset.budget, value);
      saveState(state);
      rerender();
    });
  });
  document.getElementById("reset-data").addEventListener("click", () => {
    if (window.confirm("Reset everything back to the example data? Your edits will be lost.")) {
      const fresh = resetState();
      Object.assign(state, fresh);
      rerender();
    }
  });
}

// --- Expense tracker -----------------------------------------------------

export function viewExpenses(state) {
  const spent = totalSpent(state);
  const sorted = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1));
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
  return `<h1>Expense tracker</h1>
  <p class="lede">${state.expenses.length} expenses recorded for ${MONTH_LABEL}, totalling
  <strong>${money(spent)}</strong>. Add a new one below, or edit and delete entries in the list —
  the dashboard, planner and reports all update at once.</p>

  <section class="card">
    <h2 id="expense-form-title">Add an expense</h2>
    <form id="expense-form">
      <input type="hidden" id="exp-id" value="">
      <div class="form-row form-row-4">
        <div><label for="exp-date">Date</label><input id="exp-date" type="date" value="2026-11-26" required></div>
        <div><label for="exp-category">Category</label><select id="exp-category">${options}</select></div>
        <div><label for="exp-desc">Description</label><input id="exp-desc" type="text" maxlength="80" placeholder="e.g. Woolworths weekly shop" required></div>
        <div><label for="exp-amount">Amount (AUD)</label><input id="exp-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      </div>
      <button type="submit" id="exp-submit">Add expense</button>
      <button type="button" class="btn btn-secondary" id="exp-cancel" hidden>Cancel edit</button>
      <span class="muted" id="exp-message" role="status"></span>
    </form>
  </section>

  <section class="card">
    <h2>All expenses</h2>
    <div class="table-scroll"><table>
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
      ${sorted.map((e) => `<tr>
        <td>${fmtDate(e.date)}</td><td>${esc(e.description)}</td>
        <td>${esc(categoryName(e.category))}</td><td class="num">${money(e.amount)}</td>
        <td class="num"><button class="btn btn-secondary btn-small" data-edit="${e.id}">Edit</button>
        <button class="btn-danger" data-delete="${e.id}">Delete</button></td>
      </tr>`).join("")}
      </tbody>
      <tfoot><tr class="total-row"><td colspan="3">Total</td><td class="num" id="expenses-total">${money(spent)}</td><td></td></tr></tfoot>
    </table></div>
  </section>`;
}

export function afterExpenses(state, rerender) {
  const form = document.getElementById("expense-form");
  const message = document.getElementById("exp-message");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const id = document.getElementById("exp-id").value;
    const fields = {
      date: document.getElementById("exp-date").value,
      category: document.getElementById("exp-category").value,
      description: document.getElementById("exp-desc").value,
      amount: Number(document.getElementById("exp-amount").value),
    };
    if (!fields.date || !fields.description.trim() || !(fields.amount > 0)) {
      message.textContent = "Please fill in a date, a description and an amount over $0.";
      return;
    }
    if (id) {
      updateExpense(state, id, fields);
      message.textContent = "Expense updated.";
    } else {
      addExpense(state, fields);
      message.textContent = "Expense added.";
    }
    saveState(state);
    rerender();
  });
  document.getElementById("exp-cancel").addEventListener("click", rerender);
  document.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const e = state.expenses.find((x) => x.id === btn.dataset.edit);
      if (!e) return;
      document.getElementById("exp-id").value = e.id;
      document.getElementById("exp-date").value = e.date;
      document.getElementById("exp-category").value = e.category;
      document.getElementById("exp-desc").value = e.description;
      document.getElementById("exp-amount").value = e.amount.toFixed(2);
      document.getElementById("expense-form-title").textContent = "Edit expense";
      document.getElementById("exp-submit").textContent = "Save changes";
      document.getElementById("exp-cancel").hidden = false;
      document.getElementById("expense-form").scrollIntoView({ behavior: "smooth" });
    });
  });
  document.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const e = state.expenses.find((x) => x.id === btn.dataset.delete);
      if (!e) return;
      if (window.confirm(`Delete "${e.description}" (${money(e.amount)})?`)) {
        deleteExpense(state, e.id);
        saveState(state);
        rerender();
      }
    });
  });
}

// --- Savings goals -------------------------------------------------------

export function viewGoals(state) {
  const saved = totalSaved(state);
  return `<h1>Savings goals</h1>
  <p class="lede"><strong>${money(saved)}</strong> saved across ${state.goals.length} goals.
  Add money to a goal as you set it aside, or raise a target when plans change — progress bars and totals update immediately.</p>

  <div class="grid grid-3">
    ${state.goals.map((g) => {
      const p = pct(g.saved, g.target);
      return `<section class="card">
        <div class="goal-head"><h2>${esc(g.name)}</h2><span class="badge">${p}%</span></div>
        <p class="muted">${esc(g.note)}</p>
        <div class="goal-amount">${money(g.saved)} <span class="muted">of ${money(g.target)}</span></div>
        <div class="bar-track" style="margin:10px 0 6px"><span class="bar-fill" style="display:block;width:${p}%"></span></div>
        <p class="muted">${money(round2(g.target - g.saved))} to go${g.saved >= g.target ? " — goal reached!" : ""}</p>
        <form class="inline-form" data-goal-add="${g.id}">
          <div><label for="add-${g.id}">Add funds ($)</label>
            <input id="add-${g.id}" type="number" min="1" step="1" placeholder="100"></div>
          <button type="submit" class="btn-small">Add funds</button>
        </form>
        <form class="inline-form" data-goal-target="${g.id}">
          <div><label for="target-${g.id}">New target ($)</label>
            <input id="target-${g.id}" type="number" min="1" step="1" value="${g.target}"></div>
          <button type="submit" class="btn-small btn-secondary">Set target</button>
        </form>
      </section>`;
    }).join("")}
  </div>

  <section class="card">
    <h2>How the goals fit the month</h2>
    <p>Income ${money(totalIncome())} minus spending so far ${money(totalSpent(state))} leaves
    <strong>${money(round2(totalIncome() - totalSpent(state)))}</strong> unspent. A steady habit that works for this
    household is moving <strong>$1,800 a month</strong> into savings on payday — $900 to the emergency fund,
    $500 to the Japan trip and $400 to the next car — which would finish the emergency fund in about five months.</p>
  </section>`;
}

export function afterGoals(state, rerender) {
  document.querySelectorAll("[data-goal-add]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = form.querySelector("input");
      const amount = Number(input.value);
      if (!(amount > 0)) return;
      addToGoal(state, form.dataset.goalAdd, amount);
      saveState(state);
      rerender();
    });
  });
  document.querySelectorAll("[data-goal-target]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = form.querySelector("input");
      const target = Number(input.value);
      if (!(target > 0)) return;
      setGoalTarget(state, form.dataset.goalTarget, target);
      saveState(state);
      rerender();
    });
  });
}

// --- Reports & insights --------------------------------------------------

export function viewReports(state) {
  const spent = totalSpent(state);
  const income = totalIncome();
  const byCat = spentByCategory(state);
  const biggest = [...CATEGORIES].map((c) => ({ ...c, spent: byCat[c.id] }))
    .sort((a, b) => b.spent - a.spent)[0];
  const history = monthlyHistory(state);
  const avgMonth = round2(history.reduce((s, m) => s + m.spent, 0) / history.length);
  const projected = projectedMonthEnd(state);
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: byCat[c.id], colour: c.colour }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const over = CATEGORIES.filter((c) => byCat[c.id] > state.budgets[c.id]);
  const near = CATEGORIES.filter((c) => byCat[c.id] <= state.budgets[c.id] && pct(byCat[c.id], state.budgets[c.id]) >= 90);

  return `<h1>Reports &amp; insights</h1>
  <p class="lede">What five months of spending say about this household. Every insight below is computed from
  the same expenses you can edit on the <a href="#/expenses">expenses page</a> — change a figure there and it changes here.</p>

  <div class="callout"><strong>Headline:</strong> at ${money(dailyAverage(state))} a day, November is on track to
  finish at about ${money(projected)} of spending — ${money(round2(income - projected))} under the month's
  ${money(income)} income. Rent is the biggest cost at ${money(biggest.spent)}; groceries are the biggest cost you can still change.</div>

  <div class="grid grid-2">
    <section class="card">
      <h2>Spending by month</h2>
      <canvas class="chart" id="bars" width="560" height="260" role="img"
        aria-label="Bar chart of monthly spending, July to November 2026"></canvas>
      <p class="muted">November is part-month (${DAYS_ELAPSED} of ${DAYS_IN_MONTH} days). Average month over the five shown: ${money(avgMonth)}.</p>
    </section>
    <section class="card">
      <h2>Spending by category — November</h2>
      <div class="chart-wrap">
        <canvas class="chart" id="donut2" width="240" height="240" role="img"
          aria-label="Doughnut chart of November spending by category"></canvas>
        <ul class="legend">${slices.map((s) => `<li><span class="swatch" style="background:${s.colour}"></span>
          ${esc(s.label)}<span class="amt">${money(s.value)}</span></li>`).join("")}</ul>
      </div>
    </section>
  </div>

  <section class="card">
    <h2>Insights</h2>
    <ul class="insight-list">
      <li><strong>Biggest category:</strong> ${esc(biggest.name)} at ${money(biggest.spent)} — ${pct(biggest.spent, spent)}% of all spending so far. It is fixed (rent), so savings have to come from elsewhere.</li>
      <li><strong>Daily pace:</strong> ${money(dailyAverage(state))} a day over ${DAYS_ELAPSED} days. Keeping that pace gives a projected month-end total of ${money(projected)}.</li>
      <li><strong>Groceries watch:</strong> ${money(byCat.groceries)} of a ${money(state.budgets.groceries)} budget with ${daysLeft()} days left — about ${money(round2((state.budgets.groceries - byCat.groceries) / Math.max(1, daysLeft())))} a day left for food shopping.</li>
      <li><strong>Budget health:</strong> ${over.length === 0 ? "no category is over budget" : over.map((c) => esc(c.name)).join(", ") + " over budget"}${near.length ? "; " + near.map((c) => esc(c.name)).join(", ") + " nearly used up" : ""}.</li>
      <li><strong>Five-month average:</strong> ${money(avgMonth)} a month. November so far (${money(spent)}) sits below that average, mostly because the month is not over yet.</li>
      <li><strong>Savings rate:</strong> income minus projected spending is ${money(round2(income - projected))}, about ${pct(income - projected, income)}% of income — enough to keep the $1,800 monthly savings habit on track.</li>
    </ul>
  </section>`;
}

export function afterReports(state) {
  const history = monthlyHistory(state);
  drawBars(document.getElementById("bars"), history.map((m) => ({
    label: m.month.replace(" 2026", ""),
    value: m.spent,
    highlight: m.month === "Nov 2026",
  })));
  const byCat = spentByCategory(state);
  drawDonut(document.getElementById("donut2"), CATEGORIES.map((c) => ({ label: c.name, value: byCat[c.id], colour: c.colour })));
}
