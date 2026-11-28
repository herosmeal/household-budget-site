// HomeLedger sample data — one household's real-looking numbers.
// The Rivera household: two incomes, one home, November 2026.
// Every figure here is a fixed starting point; the app lets the household
// edit, add and delete records, and saves changes in localStorage.

export const HOUSEHOLD = {
  name: "The Rivera Household",
  month: "November 2026",
  members: ["Maya Rivera", "Daniel Rivera"],
  income: {
    salaryMaya: 4350,
    salaryDaniel: 3500,
  },
  payday: "1st and 15th of the month",
};

export const CATEGORIES = [
  { id: "housing", label: "Housing", color: "#4f46e5", budget: 1950 },
  { id: "groceries", label: "Groceries", color: "#059669", budget: 640 },
  { id: "transport", label: "Transport", color: "#0284c7", budget: 380 },
  { id: "utilities", label: "Utilities", color: "#d97706", budget: 310 },
  { id: "dining", label: "Dining out", color: "#db2777", budget: 260 },
  { id: "entertainment", label: "Entertainment", color: "#7c3aed", budget: 150 },
  { id: "health", label: "Health", color: "#0891b2", budget: 220 },
  { id: "kids", label: "Kids & school", color: "#65a30d", budget: 300 },
  { id: "shopping", label: "Shopping", color: "#e11d48", budget: 200 },
  { id: "other", label: "Other", color: "#64748b", budget: 120 },
];

// Six months of income and spending, oldest first.
export const MONTHLY_HISTORY = [
  { month: "Jun", income: 7850, spent: 5890 },
  { month: "Jul", income: 7850, spent: 6120 },
  { month: "Aug", income: 8100, spent: 6340 },
  { month: "Sep", income: 7850, spent: 5760 },
  { month: "Oct", income: 7850, spent: 6010 },
  { month: "Nov", income: 7850, spent: 5240 },
];

// November transactions, newest first. Amounts are spending unless type is "income".
export const SEED_TRANSACTIONS = [
  { id: "t01", date: "2026-11-27", note: "Whole Foods weekly shop", category: "groceries", amount: 142.60, type: "expense" },
  { id: "t02", date: "2026-11-27", note: "Electric bill — City Power", category: "utilities", amount: 118.40, type: "expense" },
  { id: "t03", date: "2026-11-26", note: "Daniel salary — Northwind Logistics", category: "other", amount: 1750.00, type: "income" },
  { id: "t04", date: "2026-11-26", note: "Gas — Shell, Daniel's car", category: "transport", amount: 46.20, type: "expense" },
  { id: "t05", date: "2026-11-25", note: "Piano lessons — Sofia", category: "kids", amount: 85.00, type: "expense" },
  { id: "t06", date: "2026-11-24", note: "Takeout — Thai Orchid", category: "dining", amount: 38.75, type: "expense" },
  { id: "t07", date: "2026-11-23", note: "Trader Joe's weekly shop", category: "groceries", amount: 96.35, type: "expense" },
  { id: "t08", date: "2026-11-22", note: "Internet — FiberLink", category: "utilities", amount: 69.00, type: "expense" },
  { id: "t09", date: "2026-11-21", note: "Cinema — family movie night", category: "entertainment", amount: 54.00, type: "expense" },
  { id: "t10", date: "2026-11-20", note: "Pharmacy — CVS", category: "health", amount: 32.90, type: "expense" },
  { id: "t11", date: "2026-11-19", note: "Rent — Maple Court Apartments", category: "housing", amount: 1850.00, type: "expense" },
  { id: "t12", date: "2026-11-18", note: "Kids' winter coats", category: "shopping", amount: 124.50, type: "expense" },
  { id: "t13", date: "2026-11-17", note: "Bus pass — Maya", category: "transport", amount: 72.00, type: "expense" },
  { id: "t14", date: "2026-11-15", note: "Maya salary — Brightpath Clinic", category: "other", amount: 2175.00, type: "income" },
  { id: "t15", date: "2026-11-14", note: "Water bill", category: "utilities", amount: 58.30, type: "expense" },
  { id: "t16", date: "2026-11-13", note: "Groceries — Costco run", category: "groceries", amount: 188.90, type: "expense" },
  { id: "t17", date: "2026-11-12", note: "Dentist checkup — Sofia", category: "health", amount: 45.00, type: "expense" },
  { id: "t25", date: "2026-11-12", note: "Daniel salary — Northwind Logistics", category: "other", amount: 1750.00, type: "income" },
  { id: "t18", date: "2026-11-10", note: "Lunch — Bistro Verde", category: "dining", amount: 27.40, type: "expense" },
  { id: "t19", date: "2026-11-08", note: "School supplies — art class", category: "kids", amount: 41.25, type: "expense" },
  { id: "t20", date: "2026-11-07", note: "Streaming — Netflix + Spotify", category: "entertainment", amount: 32.98, type: "expense" },
  { id: "t21", date: "2026-11-05", note: "Groceries — farmers market", category: "groceries", amount: 63.40, type: "expense" },
  { id: "t22", date: "2026-11-03", note: "Car insurance — monthly", category: "transport", amount: 132.00, type: "expense" },
  { id: "t23", date: "2026-11-02", note: "Gym — Riverside Fitness", category: "health", amount: 59.00, type: "expense" },
  { id: "t24", date: "2026-11-01", note: "Maya salary — Brightpath Clinic", category: "other", amount: 2175.00, type: "income" },
];

export const BILLS = [
  { id: "b01", name: "Rent — Maple Court Apartments", amount: 1850.00, due: 1, frequency: "Monthly", autopay: true, paid: true },
  { id: "b02", name: "Internet — FiberLink 500 Mbps", amount: 69.00, due: 5, frequency: "Monthly", autopay: true, paid: true },
  { id: "b03", name: "Electric — City Power", amount: 118.40, due: 10, frequency: "Monthly", autopay: false, paid: true },
  { id: "b04", name: "Water — City Water", amount: 58.30, due: 12, frequency: "Monthly", autopay: false, paid: true },
  { id: "b05", name: "Car insurance — SafeDrive", amount: 132.00, due: 3, frequency: "Monthly", autopay: true, paid: true },
  { id: "b06", name: "Mobile — two lines", amount: 96.00, due: 18, frequency: "Monthly", autopay: true, paid: false },
  { id: "b07", name: "Netflix", amount: 15.49, due: 20, frequency: "Monthly", autopay: true, paid: false },
  { id: "b08", name: "Spotify Family", amount: 17.99, due: 20, frequency: "Monthly", autopay: true, paid: false },
  { id: "b09", name: "Gym — Riverside Fitness", amount: 59.00, due: 2, frequency: "Monthly", autopay: false, paid: true },
  { id: "b10", name: "Piano lessons — Sofia", amount: 85.00, due: 25, frequency: "Monthly", autopay: false, paid: false },
];

export const GOALS = [
  { id: "g01", name: "Emergency fund", target: 12000, saved: 8450, note: "Six months of essentials, kept in a high-yield savings account." },
  { id: "g02", name: "Family summer trip", target: 3200, saved: 1980, note: "Two weeks by the coast next July — flights, stay and food." },
  { id: "g03", name: "New family car", target: 9000, saved: 2650, note: "Replace the 2014 sedan before next winter." },
  { id: "g04", name: "Sofia's college fund", target: 25000, saved: 4300, note: "Monthly $150 automatic transfer into a 529 plan." },
];

// The 50 / 30 / 20 rule applied to this household's take-home pay.
export const PLAN_503020 = {
  needs: 0.50,
  wants: 0.30,
  savings: 0.20,
  needsCategories: ["housing", "groceries", "transport", "utilities", "health", "kids"],
  wantsCategories: ["dining", "entertainment", "shopping"],
  savingsCategories: ["other"],
};
