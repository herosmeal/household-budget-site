// main.js — the app's wiring: state, hash routing and every control.
// State lives in localStorage under "homeledger-v1" so edits survive a
// reload; the first visit seeds it from data.js. Every change re-renders
// the current page, so totals and charts always match the transactions.

import { SEED_TRANSACTIONS, BILLS, GOALS, CATEGORIES } from "./data.js";
import {
  renderDashboard, drawDashboardCharts,
  renderTransactions, renderBudgets, renderBills,
  renderGoals, renderReports, drawReportsCharts,
  money,
} from "./views.js";

const STORE_KEY = "homeledger-v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.transactions) && Array.isArray(parsed.bills) && Array.isArray(parsed.goals)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("HomeLedger: stored state unreadable, reseeding.", err);
  }
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
  };
}

function saveState() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

let state = loadState();
if (!state.budgets) {
  state.budgets = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget]));
}

const app = document.getElementById("app");
const filter = { category: "all", type: "all", query: "" };

function route() {
  const hash = location.hash || "#/";
  const page = hash.replace(/^#\/?/, "").split("/")[0] || "dashboard";
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === page);
  });
  if (page === "transactions") {
    app.innerHTML = renderTransactions(state, filter);
    wireTransactions();
  } else if (page === "budgets") {
    app.innerHTML = renderBudgets(state);
    wireBudgets();
  } else if (page === "bills") {
    app.innerHTML = renderBills(state);
    wireBills();
  } else if (page === "goals") {
    app.innerHTML = renderGoals(state);
    wireGoals();
  } else if (page === "reports") {
    app.innerHTML = renderReports(state);
    drawReportsCharts(state);
  } else {
    app.innerHTML = renderDashboard(state);
    drawDashboardCharts(state);
  }
  window.scrollTo(0, 0);
}

function rerender() {
  saveState();
  route();
}

function nextId(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
}

function wireTransactions() {
  const form = document.getElementById("add-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const amount = Number(data.get("amount"));
    if (!Number.isFinite(amount) || amount <= 0) return;
    state.transactions.unshift({
      id: nextId("t"),
      date: String(data.get("date") || "2026-11-28"),
      note: String(data.get("note") || "").trim() || "Untitled transaction",
      category: String(data.get("category") || "other"),
      amount: Math.round(amount * 100) / 100,
      type: String(data.get("type") || "expense"),
    });
    rerender();
    announce("Transaction added.");
  });

  document.getElementById("filter-category").addEventListener("change", (event) => {
    filter.category = event.target.value;
    route();
  });
  document.getElementById("filter-type").addEventListener("change", (event) => {
    filter.type = event.target.value;
    route();
  });
  document.getElementById("filter-query").addEventListener("input", (event) => {
    filter.query = event.target.value;
    route();
    const box = document.getElementById("filter-query");
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  });

  app.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      state.transactions = state.transactions.filter((t) => t.id !== button.dataset.delete);
      rerender();
      announce("Transaction deleted.");
    });
  });
  app.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => {
      const tx = state.transactions.find((t) => t.id === button.dataset.edit);
      if (!tx) return;
      const note = window.prompt("Description", tx.note);
      if (note === null) return;
      const amount = window.prompt("Amount ($)", String(tx.amount));
      if (amount === null) return;
      const parsed = Number(amount);
      if (Number.isFinite(parsed) && parsed > 0) tx.amount = Math.round(parsed * 100) / 100;
      if (note.trim()) tx.note = note.trim();
      rerender();
      announce("Transaction updated.");
    });
  });
}

function wireBudgets() {
  const form = document.getElementById("budget-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const cap = Number(data.get("budget"));
    if (!Number.isFinite(cap) || cap < 0) return;
    state.budgets[String(data.get("category"))] = cap;
    rerender();
    announce("Budget cap updated.");
  });
}

function wireBills() {
  app.querySelectorAll("[data-toggle-bill]").forEach((button) => {
    button.addEventListener("click", () => {
      const bill = state.bills.find((b) => b.id === button.dataset.toggleBill);
      if (!bill) return;
      bill.paid = !bill.paid;
      rerender();
      announce(bill.paid ? "Bill marked paid." : "Bill marked unpaid.");
    });
  });
}

function wireGoals() {
  app.querySelectorAll("form[data-goal]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const amount = Number(new FormData(form).get("amount"));
      if (!Number.isFinite(amount) || amount <= 0) return;
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (!goal) return;
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      rerender();
      announce(`Added ${money(amount)} to ${goal.name}.`);
    });
  });
  const form = document.getElementById("goal-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const target = Number(data.get("target"));
    const saved = Number(data.get("saved")) || 0;
    if (!Number.isFinite(target) || target <= 0) return;
    state.goals.push({
      id: nextId("g"),
      name: String(data.get("name") || "").trim() || "New goal",
      target: Math.round(target * 100) / 100,
      saved: Math.round(saved * 100) / 100,
      note: "Added by the household.",
    });
    rerender();
    announce("Goal created.");
  });
}

function announce(message) {
  const live = document.getElementById("live");
  if (live) live.textContent = message;
}

document.getElementById("reset-data").addEventListener("click", () => {
  if (window.confirm("Reset HomeLedger to the sample household data? Your edits will be lost.")) {
    localStorage.removeItem(STORE_KEY);
    state = loadState();
    rerender();
  }
});

window.addEventListener("hashchange", route);
window.addEventListener("resize", () => {
  // Redraw charts at the new width so they never look stretched.
  if (document.getElementById("donut")) drawDashboardCharts(state);
  if (document.getElementById("cat-bars")) drawReportsCharts(state);
});

route();
