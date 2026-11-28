// views.js — one render function per page. Each returns an HTML string;
// main.js injects it and wires up the controls. All numbers come from the
// live state, so adding a transaction re-renders every total and chart.
import { CATEGORIES, HOUSEHOLD, MONTHLY_HISTORY, PLAN_503020 } from "./data.js";
import { drawDonut, drawTrend, drawCategoryBars } from "./charts.js";

export function money(n) {
  return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || { id: "other", label: "Other", color: "#64748b", budget: 0 };
}

export function monthIncome(state) {
  return state.transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
}

export function monthSpent(state) {
  return state.transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
}

export function spentByCategory(state) {
  const totals = {};
  for (const t of state.transactions) {
    if (t.type !== "expense") continue;
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  }
  return CATEGORIES.map((c) => ({
    ...c,
    budget: state.budgets ? (state.budgets[c.id] ?? c.budget) : c.budget,
    spent: totals[c.id] || 0,
  })).sort((a, b) => b.spent - a.spent);
}

function progressBar(spent, budget) {
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const over = spent > budget;
  const cls = over ? "bar-fill over" : pct >= 85 ? "bar-fill warm" : "bar-fill";
  return `<div class="bar"><div class="${cls}" style="width:${pct}%"></div></div>
    <p class="bar-note">${money(spent)} of ${money(budget)} &middot; ${pct}%${over ? " &middot; over budget" : ""}</p>`;
}

function donutLegend(rows) {
  return rows.filter((r) => r.spent > 0).map((r) => `
    <li><span class="dot" style="background:${r.color}"></span>${r.label}
      <strong>${money(r.spent)}</strong></li>`).join("");
}

export function renderDashboard(state) {
  const income = monthIncome(state);
  const spent = monthSpent(state);
  const saved = income - spent;
  const rate = income > 0 ? Math.round((saved / income) * 100) : 0;
  const rows = spentByCategory(state);
  const upcoming = state.bills.filter((b) => !b.paid).sort((a, b) => a.due - b.due).slice(0, 3);
  const topGoal = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
  const goalPct = Math.round((topGoal.saved / topGoal.target) * 100);

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">${HOUSEHOLD.month} &middot; ${HOUSEHOLD.name}</p>
      <h1>Your money, in one calm place.</h1>
      <p class="lede">Income, spending, bills and savings goals for the whole household —
        updated the moment you add a transaction. No spreadsheets, no surprises.</p>
    </div>
    <div class="hero-card">
      <p class="stat-label">Left to spend this month</p>
      <p class="stat-big">${money(Math.max(0, income - spent))}</p>
      <p class="stat-note">Income ${money(income)} &minus; spending ${money(spent)}</p>
      <a class="btn primary" href="#/transactions">Add a transaction</a>
    </div>
  </section>

  <section class="stat-grid">
    <article class="stat-card"><p class="stat-label">Income</p><p class="stat-value income">${money(income)}</p><p class="stat-note">2 salaries, paid 1st &amp; 15th</p></article>
    <article class="stat-card"><p class="stat-label">Spending</p><p class="stat-value">${money(spent)}</p><p class="stat-note">${state.transactions.filter((t) => t.type === "expense").length} expenses so far</p></article>
    <article class="stat-card"><p class="stat-label">Saved</p><p class="stat-value savings">${money(saved)}</p><p class="stat-note">Savings rate ${rate}% &middot; target 20%</p></article>
    <article class="stat-card"><p class="stat-label">Bills due</p><p class="stat-value">${upcoming.length} unpaid</p><p class="stat-note">${upcoming.length ? "Next: " + upcoming[0].name + " — " + money(upcoming[0].amount) : "All bills paid"}</p></article>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Where November's money went</h2>
      <canvas id="donut" aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend">${donutLegend(rows)}</ul>
    </article>
    <article class="card">
      <h2>Six-month trend</h2>
      <p class="card-note">Income vs spending, June to November. November is on track to be the best saving month yet.</p>
      <canvas id="trend" aria-label="Bar chart of income versus spending for six months"></canvas>
    </article>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Budgets to watch</h2>
      ${rows.slice(0, 3).map((r) => `
        <div class="budget-row"><div class="budget-head"><span>${r.label}</span><span>${Math.round((r.spent / r.budget) * 100)}%</span></div>
        ${progressBar(r.spent, r.budget)}</div>`).join("")}
      <a class="link-more" href="#/budgets">See all budgets &rarr;</a>
    </article>
    <article class="card">
      <h2>Closest goal: ${topGoal.name}</h2>
      <p class="card-note">${topGoal.note}</p>
      <p class="goal-big">${money(topGoal.saved)} <span>of ${money(topGoal.target)}</span></p>
      ${progressBar(topGoal.saved, topGoal.target)}
      <a class="link-more" href="#/goals">See all savings goals &rarr;</a>
    </article>
  </section>`;
}

export function drawDashboardCharts(state) {
  const rows = spentByCategory(state).map((r) => ({ label: r.label, value: r.spent, color: r.color }));
  const donut = document.getElementById("donut");
  if (donut) drawDonut(donut, rows);
  const trend = document.getElementById("trend");
  if (trend) {
    const months = MONTHLY_HISTORY.map((m) => ({ ...m }));
    months[months.length - 1].spent = monthSpent(state);
    months[months.length - 1].income = monthIncome(state);
    drawTrend(trend, months);
  }
}

export function renderTransactions(state, filter) {
  const list = state.transactions.filter((t) => {
    if (filter.category !== "all" && t.category !== filter.category) return false;
    if (filter.type !== "all" && t.type !== filter.type) return false;
    if (filter.query && !t.note.toLowerCase().includes(filter.query.toLowerCase())) return false;
    return true;
  });
  const spent = monthSpent(state);
  const income = monthIncome(state);
  return `
  <section class="page-head">
    <div><h1>Transactions</h1><p class="lede">Every dollar in and out, November 2026. Add, edit or delete — totals and charts update everywhere.</p></div>
    <p class="page-total">In ${money(income)} &middot; Out ${money(spent)}</p>
  </section>

  <section class="card form-card">
    <h2>Add a transaction</h2>
    <form id="add-form">
      <label>Date <input type="date" name="date" value="2026-11-28" required></label>
      <label>Description <input type="text" name="note" placeholder="e.g. Weekly shop at Trader Joe's" required maxlength="80"></label>
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}</select></label>
      <label>Type <select name="type"><option value="expense">Spending</option><option value="income">Income</option></select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button class="btn primary" type="submit">Add transaction</button>
    </form>
  </section>

  <section class="card">
    <div class="filters">
      <label>Category
        <select id="filter-category">
          <option value="all">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${filter.category === c.id ? "selected" : ""}>${c.label}</option>`).join("")}
        </select>
      </label>
      <label>Type
        <select id="filter-type">
          <option value="all" ${filter.type === "all" ? "selected" : ""}>All</option>
          <option value="expense" ${filter.type === "expense" ? "selected" : ""}>Spending</option>
          <option value="income" ${filter.type === "income" ? "selected" : ""}>Income</option>
        </select>
      </label>
      <label>Search
        <input type="search" id="filter-query" placeholder="Search descriptions" value="${filter.query}">
      </label>
    </div>
    <p class="result-count">${list.length} of ${state.transactions.length} transactions</p>
    <ul class="tx-list">
      ${list.map((t) => {
        const cat = categoryOf(t.category);
        return `<li class="tx">
          <span class="dot" style="background:${cat.color}"></span>
          <span class="tx-main"><strong>${escapeHtml(t.note)}</strong><small>${t.date} &middot; ${cat.label}</small></span>
          <span class="tx-amount ${t.type}">${t.type === "income" ? "+" : "&minus;"}${money(t.amount)}</span>
          <button class="btn small" data-edit="${t.id}">Edit</button>
          <button class="btn small danger" data-delete="${t.id}">Delete</button>
        </li>`;
      }).join("") || `<li class="empty">No transactions match these filters.</li>`}
    </ul>
  </section>`;
}

export function renderBudgets(state) {
  const rows = spentByCategory(state);
  const income = monthIncome(state);
  const needs = rows.filter((r) => PLAN_503020.needsCategories.includes(r.id)).reduce((s, r) => s + r.spent, 0);
  const wants = rows.filter((r) => PLAN_503020.wantsCategories.includes(r.id)).reduce((s, r) => s + r.spent, 0);
  const saved = Math.max(0, income - monthSpent(state));
  const pct = (n) => (income > 0 ? Math.round((n / income) * 100) : 0);
  return `
  <section class="page-head">
    <div><h1>Budgets</h1><p class="lede">A monthly cap for every category. Bars fill as you spend; anything over its cap is flagged in red.</p></div>
    <p class="page-total">Budgeted ${money(rows.reduce((s, r) => s + r.budget, 0))} &middot; Spent ${money(monthSpent(state))}</p>
  </section>

  <section class="card">
    <h2>The 50 / 30 / 20 plan</h2>
    <p class="card-note">A classic split of take-home pay: half for needs, 30% for wants, 20% for savings. Here's where November stands against it.</p>
    <div class="plan-grid">
      <article class="plan"><p class="plan-label">Needs &middot; target 50%</p><p class="plan-value">${pct(needs)}%</p><p class="plan-note">${money(needs)} on housing, groceries, transport, utilities, health and kids</p>${progressBar(needs, income * 0.5)}</article>
      <article class="plan"><p class="plan-label">Wants &middot; target 30%</p><p class="plan-value">${pct(wants)}%</p><p class="plan-note">${money(wants)} on dining, entertainment and shopping</p>${progressBar(wants, income * 0.3)}</article>
      <article class="plan"><p class="plan-label">Savings &middot; target 20%</p><p class="plan-value">${pct(saved)}%</p><p class="plan-note">${money(saved)} set aside so far this month</p>${progressBar(saved, income * 0.2)}</article>
    </div>
  </section>

  <section class="card">
    <h2>Category budgets</h2>
    <div class="budget-list">
      ${rows.map((r) => `
        <article class="budget-row">
          <div class="budget-head"><span><span class="dot" style="background:${r.color}"></span>${r.label}</span>
          <span>${money(r.spent)} / ${money(r.budget)}</span></div>
          ${progressBar(r.spent, r.budget)}
        </article>`).join("")}
    </div>
    <p class="card-note">Tip: caps are monthly. Change a cap by editing the budget below — tap a category to adjust it.</p>
    <form id="budget-form" class="inline-form">
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}</select></label>
      <label>New monthly cap ($) <input type="number" name="budget" min="0" step="10" required></label>
      <button class="btn" type="submit">Update cap</button>
    </form>
  </section>`;
}

export function renderBills(state) {
  const unpaid = state.bills.filter((b) => !b.paid);
  const dueSoon = unpaid.reduce((s, b) => s + b.amount, 0);
  const monthlyTotal = state.bills.reduce((s, b) => s + b.amount, 0);
  return `
  <section class="page-head">
    <div><h1>Bills &amp; subscriptions</h1><p class="lede">Fixed costs and recurring subscriptions, with due days and autopay status. Mark a bill paid when the money leaves the account.</p></div>
    <p class="page-total">${money(dueSoon)} still due &middot; ${money(monthlyTotal)} / month total</p>
  </section>
  <section class="card">
    <ul class="bill-list">
      ${[...state.bills].sort((a, b) => a.due - b.due).map((b) => `
        <li class="bill ${b.paid ? "paid" : ""}">
          <span class="bill-main"><strong>${escapeHtml(b.name)}</strong><small>Due day ${b.due} &middot; ${b.frequency}${b.autopay ? " &middot; Autopay on" : " &middot; Manual"}</small></span>
          <span class="bill-amount">${money(b.amount)}</span>
          <span class="bill-status">${b.paid ? "Paid" : "Due"}</span>
          <button class="btn small" data-toggle-bill="${b.id}">${b.paid ? "Mark unpaid" : "Mark paid"}</button>
        </li>`).join("")}
    </ul>
  </section>
  <section class="card">
    <h2>Subscription check</h2>
    <p class="card-note">Streaming and memberships add up quietly. This household pays
    <strong>${money(state.bills.filter((b) => ["Netflix", "Spotify Family", "Gym — Riverside Fitness"].includes(b.name)).reduce((s, b) => s + b.amount, 0))} a month</strong>
    for Netflix, Spotify and the gym — ${money(state.bills.filter((b) => ["Netflix", "Spotify Family", "Gym — Riverside Fitness"].includes(b.name)).reduce((s, b) => s + b.amount, 0) * 12)} a year.
    Review them every quarter and cancel what nobody opened in the last month.</p>
  </section>`;
}

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <section class="page-head">
    <div><h1>Savings goals</h1><p class="lede">What the household is saving for, and how close each goal is. Add money to a goal when you move it to savings.</p></div>
    <p class="page-total">${money(totalSaved)} saved of ${money(totalTarget)}</p>
  </section>
  <section class="goal-grid">
    ${state.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return `<article class="card goal-card">
        <h2>${escapeHtml(g.name)}</h2>
        <p class="card-note">${escapeHtml(g.note)}</p>
        <p class="goal-big">${money(g.saved)} <span>of ${money(g.target)}</span></p>
        ${progressBar(g.saved, g.target)}
        <form class="inline-form" data-goal="${g.id}">
          <label>Add to this goal ($) <input type="number" name="amount" min="1" step="1" placeholder="100" required></label>
          <button class="btn" type="submit">Add savings</button>
        </form>
      </article>`;
    }).join("")}
  </section>
  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="inline-form">
      <label>Goal name <input type="text" name="name" placeholder="e.g. Holiday fund" required maxlength="60"></label>
      <label>Target ($) <input type="number" name="target" min="1" step="50" required></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="10" value="0"></label>
      <button class="btn primary" type="submit">Create goal</button>
    </form>
  </section>`;
}

export function renderReports(state) {
  const rows = spentByCategory(state);
  const income = monthIncome(state);
  const spent = monthSpent(state);
  const biggest = rows[0];
  const avgDaily = spent / 27;
  return `
  <section class="page-head">
    <div><h1>Reports</h1><p class="lede">November in numbers: where the money went, how the trend looks, and what to change next month.</p></div>
    <p class="page-total">Savings rate ${income > 0 ? Math.round(((income - spent) / income) * 100) : 0}%</p>
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>Spending by category</h2>
      <canvas id="cat-bars" aria-label="Bar chart of spending by category"></canvas>
    </article>
    <article class="card">
      <h2>What November says</h2>
      <ul class="insights">
        <li><strong>Biggest category:</strong> ${biggest.label} at ${money(biggest.spent)} — rent is fixed, so the lever is elsewhere.</li>
        <li><strong>Daily average:</strong> ${money(avgDaily)} a day across 27 days of spending.</li>
        <li><strong>Groceries:</strong> ${money(rows.find((r) => r.id === "groceries").spent)} of a ${money(rows.find((r) => r.id === "groceries").budget)} cap — meal planning kept the weekly shop steady.</li>
        <li><strong>Dining out:</strong> ${money(rows.find((r) => r.id === "dining").spent)} is well under its ${money(rows.find((r) => r.id === "dining").budget)} cap; the saved money went to the trip fund.</li>
        <li><strong>Next month:</strong> the car insurance renews in December — budget ${money(132)} for it and keep the savings rate above 20%.</li>
      </ul>
    </article>
  </section>
  <section class="card">
    <h2>Six-month trend</h2>
    <p class="card-note">Spending fell in November while income stayed flat — the household saved ${money(income - spent)} this month, its best month since June.</p>
    <canvas id="trend2" aria-label="Bar chart of income versus spending for six months"></canvas>
  </section>`;
}

export function drawReportsCharts(state) {
  const rows = spentByCategory(state).filter((r) => r.spent > 0);
  const bars = document.getElementById("cat-bars");
  if (bars) drawCategoryBars(bars, rows.map((r) => ({ label: r.label, value: r.spent, color: r.color })));
  const trend = document.getElementById("trend2");
  if (trend) {
    const months = MONTHLY_HISTORY.map((m) => ({ ...m }));
    months[months.length - 1].spent = monthSpent(state);
    months[months.length - 1].income = monthIncome(state);
    drawTrend(trend, months);
  }
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
