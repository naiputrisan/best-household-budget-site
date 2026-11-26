// Hearth Ledger — seed data for the Alvarez household, November 2026.
// Every figure is a real line in the ledger below; the views add them up,
// so the totals on screen always match the transactions listed.

export const HOUSEHOLD = {
  name: 'The Alvarez Household',
  month: 'November 2026',
  members: ['Maya', 'Jordan', 'Sofia (9)', 'Leo (6)'],
  currency: 'USD',
};

export const INCOME = [
  { source: 'Maya — salary, Northwind Clinic', amount: 2900, date: '2026-11-01' },
  { source: 'Jordan — salary, Harbor Logistics', amount: 1950, date: '2026-11-01' },
];

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1d4a38', budget: 1450, note: 'Rent + renter insurance' },
  { id: 'groceries', label: 'Groceries', color: '#c96f3f', budget: 620, note: 'Weekly shop at GreenMart' },
  { id: 'utilities', label: 'Utilities', color: '#3e7a8c', budget: 210, note: 'Power, water, internet' },
  { id: 'transport', label: 'Transport', color: '#7a5c3e', budget: 340, note: 'Fuel, metro passes, parking' },
  { id: 'dining', label: 'Dining out', color: '#b8452f', budget: 180, note: 'Restaurants and takeaway' },
  { id: 'kids', label: 'Kids & school', color: '#5b7a3a', budget: 260, note: 'Lunches, clothes, books' },
  { id: 'health', label: 'Health', color: '#8c5a7a', budget: 150, note: 'Pharmacy and check-ups' },
  { id: 'fun', label: 'Fun & streaming', color: '#d9a441', budget: 120, note: 'Cinema, books, subscriptions' },
  { id: 'household', label: 'Household', color: '#6b7280', budget: 140, note: 'Cleaning and repairs' },
];

export const SAVINGS_PLAN = 800;

// type: 'spend' counts against a category budget; 'transfer' moves money
// to savings and is shown apart from spending.
export const TRANSACTIONS = [
  { date: '2026-11-01', merchant: 'Maple Court Apartments', category: 'housing', amount: 1450.0, note: 'November rent' },
  { date: '2026-11-01', merchant: 'GreenMart', category: 'groceries', amount: 86.4, note: 'Weekly shop' },
  { date: '2026-11-02', merchant: 'City Power', category: 'utilities', amount: 96.4, note: 'October electricity' },
  { date: '2026-11-03', merchant: 'Corner Bakery', category: 'dining', amount: 34.5, note: 'Family brunch' },
  { date: '2026-11-04', merchant: 'Metro Transit', category: 'transport', amount: 85.0, note: 'Two monthly passes' },
  { date: '2026-11-05', merchant: 'Emergency fund', category: 'savings', amount: 800.0, type: 'transfer', note: 'Automatic transfer' },
  { date: '2026-11-05', merchant: 'GreenMart', category: 'groceries', amount: 74.2, note: 'Weekly shop' },
  { date: '2026-11-06', merchant: 'Pharmacy Plus', category: 'health', amount: 45.0, note: 'Allergy medicine' },
  { date: '2026-11-07', merchant: 'FuelStop', category: 'transport', amount: 64.0, note: 'Petrol' },
  { date: '2026-11-08', merchant: 'GreenMart', category: 'groceries', amount: 92.15, note: 'Weekly shop + pantry' },
  { date: '2026-11-09', merchant: 'Riverside Cinema', category: 'fun', amount: 24.0, note: 'Saturday film, four tickets' },
  { date: '2026-11-10', merchant: 'Water Board', category: 'utilities', amount: 58.2, note: 'Water bill' },
  { date: '2026-11-11', merchant: 'Noodle House', category: 'dining', amount: 28.75, note: 'Takeaway dinner' },
  { date: '2026-11-12', merchant: 'GreenMart', category: 'groceries', amount: 58.9, note: 'Weekly shop' },
  { date: '2026-11-13', merchant: 'School Office', category: 'kids', amount: 95.0, note: 'November school lunches' },
  { date: '2026-11-14', merchant: 'FuelStop', category: 'transport', amount: 58.0, note: 'Petrol' },
  { date: '2026-11-15', merchant: 'GreenMart', category: 'groceries', amount: 112.4, note: 'Weekly shop + Thanksgiving prep' },
  { date: '2026-11-16', merchant: 'BrightNet', category: 'utilities', amount: 42.0, note: 'Internet, monthly' },
  { date: '2026-11-17', merchant: 'Pizza Corner', category: 'dining', amount: 41.2, note: 'Friday pizza night' },
  { date: '2026-11-18', merchant: 'KidSteps Shoes', category: 'kids', amount: 68.0, note: 'Winter shoes for Leo' },
  { date: '2026-11-19', merchant: 'GreenMart', category: 'groceries', amount: 67.8, note: 'Weekly shop' },
  { date: '2026-11-20', merchant: 'Dental Care', category: 'health', amount: 60.0, note: 'Sofia check-up copay' },
  { date: '2026-11-21', merchant: 'StreamBox', category: 'fun', amount: 15.99, note: 'Monthly subscription' },
  { date: '2026-11-22', merchant: 'GreenMart', category: 'groceries', amount: 88.3, note: 'Weekly shop' },
  { date: '2026-11-23', merchant: 'City Parking', category: 'transport', amount: 42.0, note: 'Downtown parking' },
  { date: '2026-11-24', merchant: 'Taco Stand', category: 'dining', amount: 19.8, note: 'Lunch, two tacos' },
  { date: '2026-11-25', merchant: 'Book Nook', category: 'kids', amount: 54.0, note: 'Reading books for Sofia' },
  { date: '2026-11-25', merchant: 'CleanCo', category: 'household', amount: 32.4, note: 'Cleaning supplies' },
  { date: '2026-11-26', merchant: 'GreenMart', category: 'groceries', amount: 68.1, note: 'Weekly shop' },
  { date: '2026-11-26', merchant: 'Burger Joint', category: 'dining', amount: 22.4, note: 'Lunch with Jordan' },
  { date: '2026-11-26', merchant: 'Hardware Depot', category: 'household', amount: 47.79, note: 'Light bulbs + draught seal' },
  { date: '2026-11-26', merchant: 'Book Nook', category: 'fun', amount: 18.5, note: 'Paperback for Maya' },
];

export const MONTHLY_TREND = [
  { month: 'Jun', spent: 3410 },
  { month: 'Jul', spent: 3285 },
  { month: 'Aug', spent: 3520 },
  { month: 'Sep', spent: 3190 },
  { month: 'Oct', spent: 3305 },
  { month: 'Nov', spent: 3151 },
];

export const UPCOMING_BILLS = [
  { due: 'Dec 1', name: 'Rent — Maple Court Apartments', amount: 1450.0 },
  { due: 'Dec 3', name: 'Internet — BrightNet', amount: 42.0 },
  { due: 'Dec 5', name: 'Electricity — City Power (estimate)', amount: 98.0 },
  { due: 'Dec 10', name: 'School lunches — December', amount: 95.0 },
];

export const SAVINGS_GOALS = [
  { name: 'Emergency fund', saved: 4150, goal: 6000, note: '$4150 of $6000 — 69% there' },
  { name: 'Summer holiday', saved: 640, goal: 1200, note: '$640 of $1200 — 53% there' },
];

export const TIPS = [
  { title: 'Groceries ran $28 over plan', body: 'Eight GreenMart trips averaged $81. The Thanksgiving shop ($112) pushed the month over. A $620 plan still holds if December drops one midweek top-up.' },
  { title: 'Dining out is $33 under budget', body: 'Five meals out cost $147. One more takeaway night fits the plan — or bank it and the month ends $33 ahead on eating out.' },
  { title: 'Transport has $91 spare', body: 'Fuel and passes came in light because Jordan worked from home twice a week. That spare covers the December parking rise.' },
];
