// Hearth & Ledger — router and boot.
//
// Reads the hash route (#/, #/planner, #/expenses, #/goals, #/reports),
// renders the matching view into #app, runs its setup hook, and marks
// the matching navigation link active. One shared state object is
// loaded once and passed to every view.

import { loadState } from "./store.js";
import {
  afterDashboard, afterExpenses, afterGoals, afterPlanner, afterReports,
  viewDashboard, viewExpenses, viewGoals, viewPlanner, viewReports,
} from "./views.js";

const state = loadState();
const app = document.getElementById("app");

const ROUTES = {
  "": { view: viewDashboard, after: afterDashboard },
  planner: { view: viewPlanner, after: afterPlanner },
  expenses: { view: viewExpenses, after: afterExpenses },
  goals: { view: viewGoals, after: afterGoals },
  reports: { view: viewReports, after: afterReports },
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "").split("/")[0];
  return ROUTES[hash] ? hash : "";
}

function render() {
  const route = currentRoute();
  const { view, after } = ROUTES[route];
  app.innerHTML = view(state);
  document.querySelectorAll(".site-nav a").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === route);
  });
  if (after) after(state, render);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
