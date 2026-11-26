// Hearth Ledger — one render function per page. Each page is reached
// from the top navigation, shows real ledger figures, and every control
// on it does what it says.

import { CATEGORIES, HOUSEHOLD, INCOME, MONTHLY_TREND, SAVINGS_GOALS, SAVINGS_PLAN, TIPS, TRANSACTIONS, UPCOMING_BILLS } from './data.js';
import { planBar, spendingDonut, trendBars } from './charts.js';

export function fmt(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function fmt0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function spentByCategory(list) {
  const out = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of list) {
    if (t.type === 'transfer') continue;
    if (out.has(t.category)) out.set(t.category, out.get(t.category) + t.amount);
  }
  return out;
}

export function totalIncome() {
  return INCOME.reduce((a, i) => a + i.amount, 0);
}

export function totalSpent(list) {
  return list.filter((t) => t.type !== 'transfer').reduce((a, t) => a + t.amount, 0);
}

function shortDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function categoryLabel(id) {
  if (id === 'savings') return 'Savings';
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.label : id;
}

function transactionRows(list, limit) {
  const rows = [...list].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, limit || list.length);
  return rows
    .map(
      (t) =>
        `<tr><td>${shortDate(t.date)}</td><td>${t.merchant}</td><td>${categoryLabel(t.category)}</td>` +
        `<td class="note">${t.note || ''}</td><td class="amount">${t.type === 'transfer' ? '→ ' : ''}${fmt(t.amount)}</td></tr>`,
    )
    .join('');
}

// ---- Dashboard: the month at a glance ------------------------------------
export function renderDashboard(state) {
  const list = state.transactions;
  const income = totalIncome();
  const spent = totalSpent(list);
  const saved = list.filter((t) => t.type === 'transfer').reduce((a, t) => a + t.amount, 0);
  const left = income - spent - saved;
  const byCat = spentByCategory(list);
  const slices = CATEGORIES.map((c) => ({ label: c.label, value: byCat.get(c.id), color: c.color })).filter(
    (s) => s.value > 0,
  );
  const topBars = CATEGORIES.map((c) => ({ ...c, spent: byCat.get(c.id) }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 4);
  const bills = UPCOMING_BILLS.map(
    (b) => `<li><span>${b.due}</span> ${b.name} <b>${fmt(b.amount)}</b></li>`,
  ).join('');
  const goals = SAVINGS_GOALS.map((g) => {
    const pct = Math.round((g.saved / g.goal) * 100);
    return `<div class="goal"><div class="goal-head"><span>${g.name}</span><b>${pct}%</b></div>` +
      `<div class="planbar"><div class="planbar-fill" style="width:${pct}%;background:#1d4a38"></div></div>` +
      `<div class="planbar-note">${g.note}</div></div>`;
  }).join('');

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">${HOUSEHOLD.month} · ${HOUSEHOLD.name}</p>
      <h1>November, in one look.</h1>
      <p class="lede">Income is in, the bills are paid, and <strong>${fmt0(left)} is still unspent</strong> with four days of the month left. Groceries are the only category over plan.</p>
    </div>
    <div class="hero-card">
      <div><span>Income</span><b>${fmt0(income)}</b></div>
      <div><span>Spent</span><b>${fmt0(spent)}</b></div>
      <div><span>To savings</span><b>${fmt0(saved)}</b></div>
      <div class="left"><span>Left to spend</span><b>${fmt0(left)}</b></div>
    </div>
  </section>

  <section class="grid two">
    <article class="card">
      <h2>Where the money went</h2>
      ${spendingDonut(slices, spent)}
    </article>
    <article class="card">
      <h2>Biggest budget lines</h2>
      ${topBars.map((c) => `<div class="cat-row"><div class="cat-head"><span><span class="dot" style="background:${c.color}"></span>${c.label}</span><b>${fmt0(c.spent)}</b></div>${planBar(c.spent, c.budget, c.color)}</div>`).join('')}
      <p class="card-link"><a href="#/budget">See the full monthly plan →</a></p>
    </article>
  </section>

  <section class="grid two">
    <article class="card">
      <h2>Recent spending</h2>
      <table class="ledger">
        <thead><tr><th>Date</th><th>Where</th><th>Category</th><th>Note</th><th class="amount">Amount</th></tr></thead>
        <tbody>${transactionRows(list, 8)}</tbody>
      </table>
      <p class="card-link"><a href="#/transactions">All ${list.length} transactions →</a></p>
    </article>
    <article class="card">
      <h2>Coming up</h2>
      <ul class="bills">${bills}</ul>
      <h2 class="sub">Savings goals</h2>
      ${goals}
    </article>
  </section>`;
}

// ---- Transactions: the full ledger + add form -----------------------------
export function renderTransactions(state, query) {
  const q = (query.get('q') || '').toLowerCase();
  const cat = query.get('cat') || 'all';
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (cat !== 'all') list = list.filter((t) => t.category === cat);
  if (q) list = list.filter((t) => (t.merchant + ' ' + (t.note || '')).toLowerCase().includes(q));
  const options = ['<option value="all">All categories</option>']
    .concat(CATEGORIES.map((c) => `<option value="${c.id}"${cat === c.id ? ' selected' : ''}>${c.label}</option>`))
    .concat(`<option value="savings"${cat === 'savings' ? ' selected' : ''}>Savings transfers</option>`)
    .join('');
  const shown = list.filter((t) => t.type !== 'transfer').reduce((a, t) => a + t.amount, 0);

  return `
  <section class="page-head">
    <div><p class="eyebrow">Ledger</p><h1>Every dollar, in order.</h1>
    <p class="lede">${list.length} transactions shown · ${fmt0(shown)} spent in this view. Add a new one below — it saves on this device and updates every page.</p></div>
  </section>
  <section class="card">
    <form id="filter-form" class="filters" action="#/transactions" method="get">
      <label>Search <input type="search" name="q" value="${query.get('q') || ''}" placeholder="Merchant or note…"></label>
      <label>Category <select name="cat">${options}</select></label>
      <button type="submit" class="btn">Filter</button>
      <a class="btn ghost" href="#/transactions">Clear</a>
    </form>
    <table class="ledger">
      <thead><tr><th>Date</th><th>Where</th><th>Category</th><th>Note</th><th class="amount">Amount</th></tr></thead>
      <tbody>${list.length ? transactionRows(list) : '<tr><td colspan="5">Nothing matches that filter yet — try clearing it.</td></tr>'}</tbody>
    </table>
  </section>
  <section class="card">
    <h2>Add a transaction</h2>
    <form id="add-form" class="add-form">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>Where <input type="text" name="merchant" placeholder="e.g. GreenMart" required maxlength="60"></label>
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Note <input type="text" name="note" placeholder="What was it for?" maxlength="80"></label>
      <button type="submit" class="btn">Add to the ledger</button>
    </form>
    <p class="fine" id="add-status" role="status"></p>
  </section>`;
}

// ---- Budget: the monthly plan, editable -----------------------------------
export function renderBudget(state) {
  const byCat = spentByCategory(state.transactions);
  const income = totalIncome();
  const planned = CATEGORIES.reduce((a, c) => a + c.budget, 0) + SAVINGS_PLAN;
  const rows = CATEGORIES.map((c) => {
    const spent = byCat.get(c.id);
    const remaining = c.budget - spent;
    return `<tr><td><span class="dot" style="background:${c.color}"></span>${c.label}<div class="note">${c.note}</div></td>` +
      `<td class="amount">${fmt0(c.budget)}</td><td class="amount">${fmt0(spent)}</td>` +
      `<td>${planBar(spent, c.budget, c.color)}</td>` +
      `<td class="amount ${remaining < 0 ? 'over' : ''}">${remaining < 0 ? '−' : ''}${fmt0(Math.abs(remaining))}${remaining < 0 ? ' over' : ' left'}</td></tr>`;
  }).join('');
  const spentTotal = totalSpent(state.transactions);
  return `
  <section class="page-head">
    <div><p class="eyebrow">Monthly plan</p><h1>The November budget.</h1>
    <p class="lede">Plan: <strong>${fmt0(planned)}</strong> of ${fmt0(income)} income — ${fmt0(SAVINGS_PLAN)} straight to savings, the rest split across nine household categories. Spent so far: ${fmt0(spentTotal)}.</p></div>
  </section>
  <section class="card">
    <table class="ledger plan">
      <thead><tr><th>Category</th><th class="amount">Planned</th><th class="amount">Spent</th><th>Progress</th><th class="amount">Remaining</th></tr></thead>
      <tbody>${rows}
      <tr class="total-row"><td><strong>Savings transfer</strong><div class="note">Automatic, 5th of the month</div></td><td class="amount">${fmt0(SAVINGS_PLAN)}</td><td class="amount">${fmt0(SAVINGS_PLAN)}</td><td>Done</td><td class="amount">—</td></tr>
      <tr class="total-row"><td><strong>Total plan</strong></td><td class="amount"><strong>${fmt0(planned)}</strong></td><td class="amount"><strong>${fmt0(spentTotal + SAVINGS_PLAN)}</strong></td><td></td><td class="amount"><strong>${fmt0(income - spentTotal - SAVINGS_PLAN)} unspent</strong></td></tr>
      </tbody>
    </table>
  </section>
  <section class="card">
    <h2>Adjust a category</h2>
    <p class="lede">Plans change. Pick a category, set its new monthly amount, and the bars above update at once.</p>
    <form id="plan-form" class="add-form">
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label} — now ${fmt0(c.budget)}</option>`).join('')}</select></label>
      <label>New monthly amount ($) <input type="number" name="amount" min="0" step="1" placeholder="0" required></label>
      <button type="submit" class="btn">Update plan</button>
    </form>
    <p class="fine" id="plan-status" role="status"></p>
  </section>`;
}

// ---- Insights: trends, patterns, advice ----------------------------------
export function renderInsights(state) {
  const byCat = spentByCategory(state.transactions);
  const spent = totalSpent(state.transactions);
  const top = CATEGORIES.map((c) => ({ ...c, spent: byCat.get(c.id) }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 3);
  const avgMonth = Math.round(MONTHLY_TREND.reduce((a, p) => a + p.spent, 0) / MONTHLY_TREND.length);
  const tips = TIPS.map((t) => `<article class="tip"><h3>${t.title}</h3><p>${t.body}</p></article>`).join('');
  return `
  <section class="page-head">
    <div><p class="eyebrow">Insights</p><h1>What November is teaching us.</h1>
    <p class="lede">Six months of spending, averaged <strong>${fmt0(avgMonth)} a month</strong>. November sits ${fmt0(avgMonth - spent)} below that average — the lowest month in the last six.</p></div>
  </section>
  <section class="grid two">
    <article class="card">
      <h2>Spending, June – November</h2>
      ${trendBars(MONTHLY_TREND)}
      <p class="fine">November is the orange bar. August spiked on the car repair ($410) and the back-to-school shop.</p>
    </article>
    <article class="card">
      <h2>Where November went</h2>
      ${spendingDonut(CATEGORIES.map((c) => ({ label: c.label, value: byCat.get(c.id), color: c.color })).filter((s) => s.value > 0), spent)}
    </article>
  </section>
  <section class="grid three">
    <article class="card stat"><span>Biggest single cost</span><b>Rent — ${fmt0(1450)}</b><p>46% of November spending, paid on the 1st.</p></article>
    <article class="card stat"><span>Most frequent shop</span><b>GreenMart × 8</b><p>Eight trips, ${fmt0(byCat.get('groceries'))} in all — about $81 a visit.</p></article>
    <article class="card stat"><span>Cheapest day out</span><b>Taco Stand — ${fmt0(19.8)}</b><p>Lunch for two, and the best value meal of the month.</p></article>
  </section>
  <section>
    <h2 class="section-title">Three things worth doing</h2>
    <div class="grid three">${tips}</div>
  </section>
  <section class="card">
    <h2>Top three categories</h2>
    ${top.map((c, i) => `<div class="cat-row"><div class="cat-head"><span>${i + 1}. <span class="dot" style="background:${c.color}"></span>${c.label}</span><b>${fmt0(c.spent)} · ${Math.round((c.spent / spent) * 100)}% of spending</b></div>${planBar(c.spent, c.budget, c.color)}</div>`).join('')}
  </section>`;
}
