// Hearth Ledger — state, routing and the two working forms.
// The ledger lives in localStorage when the browser allows it, so a
// transaction added on the Transactions page is still there after a
// reload and is reflected on the Dashboard, Budget and Insights pages.

import { CATEGORIES, TRANSACTIONS } from './data.js';
import { renderBudget, renderDashboard, renderInsights, renderTransactions } from './views.js';

const STORE_KEY = 'hearth-ledger-v1';

function loadState() {
  const base = { transactions: TRANSACTIONS.map((t) => ({ ...t })), budgets: {} };
  for (const c of CATEGORIES) base.budgets[c.id] = c.budget;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.transactions) && saved.transactions.length) base.transactions = saved.transactions;
    if (saved.budgets) {
      for (const c of CATEGORIES) {
        if (typeof saved.budgets[c.id] === 'number' && saved.budgets[c.id] >= 0) base.budgets[c.id] = saved.budgets[c.id];
      }
    }
  } catch {
    // Storage unavailable or unreadable: the seed ledger still works.
  }
  return base;
}

function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or blocked storage: keep working in memory only.
  }
}

// Budgets edited in the form replace the seed plan for this session.
function applyBudgets(state) {
  for (const c of CATEGORIES) c.budget = state.budgets[c.id];
}

const state = loadState();
applyBudgets(state);

const view = document.getElementById('view');

function setActiveNav(route) {
  for (const a of document.querySelectorAll('.topbar nav a')) {
    a.classList.toggle('active', (a.dataset.route || '') === route);
  }
}

function render() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [route, qs] = hash.split('?');
  const query = new URLSearchParams(qs || '');
  let html;
  if (route === 'transactions') html = renderTransactions(state, query);
  else if (route === 'budget') html = renderBudget(state);
  else if (route === 'insights') html = renderInsights(state);
  else html = renderDashboard(state);
  view.innerHTML = html;
  setActiveNav(route === '' ? '' : route);
  window.scrollTo(0, 0);
  wireForms(route);
}

function wireForms(route) {
  const filter = document.getElementById('filter-form');
  if (filter) {
    filter.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(filter);
      const q = String(data.get('q') || '').trim();
      const cat = String(data.get('cat') || 'all');
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (cat !== 'all') params.set('cat', cat);
      const suffix = params.toString() ? '?' + params.toString() : '';
      history.replaceState(null, '', '#/transactions' + suffix);
      render();
    });
  }

  const add = document.getElementById('add-form');
  if (add) {
    add.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(add);
      const amount = Number(data.get('amount'));
      const merchant = String(data.get('merchant') || '').trim();
      if (!merchant || !(amount > 0)) return;
      state.transactions.push({
        date: String(data.get('date') || '2026-11-26'),
        merchant,
        category: String(data.get('category') || 'groceries'),
        amount: Math.round(amount * 100) / 100,
        note: String(data.get('note') || '').trim(),
      });
      saveState(state);
      const status = document.getElementById('add-status');
      if (status) status.textContent = `Added ${merchant} — $${amount.toFixed(2)}. The dashboard, budget and insights pages now include it.`;
      add.reset();
      add.querySelector('input[name="date"]').value = '2026-11-26';
    });
  }

  const plan = document.getElementById('plan-form');
  if (plan) {
    plan.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(plan);
      const amount = Number(data.get('amount'));
      const id = String(data.get('category') || '');
      const cat = CATEGORIES.find((c) => c.id === id);
      if (!cat || !(amount >= 0)) return;
      state.budgets[id] = Math.round(amount);
      applyBudgets(state);
      saveState(state);
      render();
      const status = document.getElementById('plan-status');
      if (status) status.textContent = `${cat.label} is now planned at $${Math.round(amount)} a month.`;
    });
  }
}

window.addEventListener('hashchange', render);
render();
