export const ACCOUNTS_CONFIG = {
  nequi:       { id: 'nequi',       name: 'Nequi',       color: '#6366f1', icon: '💳' },
  bancolombia: { id: 'bancolombia', name: 'Bancolombia', color: '#3b82f6', icon: '🏦' },
  nu:          { id: 'nu',          name: 'Nu',           color: '#ec4899', icon: '💜' },
  cash:        { id: 'cash',        name: 'Cash',         color: '#f59e0b', icon: '💵' },
};

export const CATEGORIES = [
  { value: 'Ventas',      label: '💼 Ventas' },
  { value: 'Compras',     label: '🛒 Compras' },
  { value: 'Servicios',   label: '💼 Servicios' },
  { value: 'Comida',      label: '🍔 Comida' },
  { value: 'Transporte',  label: '🚗 Transporte' },
  { value: 'Arriendo',    label: '🏠 Arriendo' },
  { value: 'Salud',       label: '💊 Salud' },
  { value: 'Otros',       label: '❓ Otros' },
];

export function formatCurrency(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return '$0';
  const num = Math.abs(Math.round(amount));
  const formatted = num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$${formatted}`;
}

export function formatCurrencyFull(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return '$0';
  const num = Math.round(amount);
  const abs = Math.abs(num);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = num < 0 ? '-' : '';
  return `${sign}$${formatted}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
}

export function formatDateGroup(dateStr) {
  if (!dateStr) return '';
  const today = getTodayStr();
  const yesterday = getDateStr(1);
  if (dateStr === today) return 'Hoy';
  if (dateStr === yesterday) return 'Ayer';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function formatTime(timestamp) {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
}

export function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDateStr(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 5);
}

export function getLast30Days() {
  return Array.from({ length: 30 }, (_, i) => getDateStr(29 - i));
}

export function buildDefaultData() {
  const today = getTodayStr();
  return {
    accounts: {
      nequi:       { ...ACCOUNTS_CONFIG.nequi,       balance: 0, transactions: [] },
      bancolombia: { ...ACCOUNTS_CONFIG.bancolombia, balance: 0, transactions: [] },
      nu:          { ...ACCOUNTS_CONFIG.nu,          balance: 0, transactions: [] },
      cash:        { ...ACCOUNTS_CONFIG.cash,        balance: 0, transactions: [] },
    },
    recurringExpenses: [],
    globalStats: { totalIncome: 0, totalExpenses: 0, dateCreated: today },
  };
}

export function recalcBalance(transactions) {
  return transactions.reduce((acc, t) => {
    return t.type === 'income' ? acc + t.amount : acc - t.amount;
  }, 0);
}

export function buildChartData(data) {
  const days = getLast30Days();
  return days.map(date => {
    let totalBalance = 0;
    let dayIncome = 0;
    let dayExpenses = 0;
    const accountBalances = {};

    Object.values(data.accounts).forEach(account => {
      const txUntilDay = account.transactions
        .filter(t => t.date <= date)
        .reduce((acc, t) => t.type === 'income' ? acc + t.amount : acc - t.amount, 0);
      accountBalances[account.id] = txUntilDay;
      totalBalance += txUntilDay;

      account.transactions
        .filter(t => t.date === date)
        .forEach(t => {
          if (t.type === 'income') dayIncome += t.amount;
          else dayExpenses += t.amount;
        });
    });

    return {
      date,
      label: formatDateShort(date),
      total: totalBalance,
      income: dayIncome,
      expenses: dayExpenses,
      ...accountBalances,
    };
  });
}

export function getMinDate() {
  return getDateStr(90);
}
