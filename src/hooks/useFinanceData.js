import { useState, useEffect, useCallback } from 'react';
import { buildDefaultData, recalcBalance, generateId, getTodayStr } from '../utils';

const STORAGE_KEY = 'financeApp';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed.accounts || !parsed.recurringExpenses) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export default function useFinanceData() {
  const [data, setData] = useState(() => {
    const stored = loadFromStorage();
    return stored || buildDefaultData();
  });
  const [toast, setToast] = useState(null);
  const [dataVersion, setDataVersion] = useState(0);

  useEffect(() => {
    saveToStorage(data);
  }, [data]);

  const showToast = useCallback((message, type = 'success') => {
    const id = generateId();
    setToast({ id, message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const addTransaction = useCallback((accountId, transaction) => {
    setData(prev => {
      const account = prev.accounts[accountId];
      const newTx = {
        id: generateId(),
        type: transaction.type,
        amount: Number(transaction.amount),
        date: transaction.date,
        description: transaction.description.trim(),
        category: transaction.category,
        timestamp: Date.now(),
      };
      const newTransactions = [...account.transactions, newTx];
      const newBalance = recalcBalance(newTransactions);
      const newData = {
        ...prev,
        accounts: {
          ...prev.accounts,
          [accountId]: { ...account, transactions: newTransactions, balance: newBalance },
        },
      };
      return newData;
    });
    setDataVersion(v => v + 1);
    showToast('✓ Transacción guardada');
  }, [showToast]);

  const updateTransaction = useCallback((accountId, txId, updates) => {
    setData(prev => {
      const account = prev.accounts[accountId];
      const newTransactions = account.transactions.map(t =>
        t.id === txId ? { ...t, ...updates, amount: Number(updates.amount) } : t
      );
      const newBalance = recalcBalance(newTransactions);
      return {
        ...prev,
        accounts: {
          ...prev.accounts,
          [accountId]: { ...account, transactions: newTransactions, balance: newBalance },
        },
      };
    });
    setDataVersion(v => v + 1);
    showToast('✓ Transacción actualizada');
  }, [showToast]);

  const deleteTransaction = useCallback((accountId, txId) => {
    setData(prev => {
      const account = prev.accounts[accountId];
      const newTransactions = account.transactions.filter(t => t.id !== txId);
      const newBalance = recalcBalance(newTransactions);
      return {
        ...prev,
        accounts: {
          ...prev.accounts,
          [accountId]: { ...account, transactions: newTransactions, balance: newBalance },
        },
      };
    });
    setDataVersion(v => v + 1);
    showToast('✓ Transacción eliminada');
  }, [showToast]);

  const addRecurring = useCallback((recurring) => {
    setData(prev => {
      const newItem = {
        id: 'rec_' + generateId(),
        name: recurring.name.trim(),
        amount: Number(recurring.amount),
        account: recurring.account,
        enabled: true,
        createdDate: getTodayStr(),
        appliedDates: [],
      };
      return { ...prev, recurringExpenses: [...prev.recurringExpenses, newItem] };
    });
    showToast('✓ Gasto recurrente agregado');
  }, [showToast]);

  const updateRecurring = useCallback((id, updates) => {
    setData(prev => ({
      ...prev,
      recurringExpenses: prev.recurringExpenses.map(r =>
        r.id === id ? { ...r, ...updates, amount: Number(updates.amount || r.amount) } : r
      ),
    }));
    showToast('✓ Gasto recurrente actualizado');
  }, [showToast]);

  const deleteRecurring = useCallback((id) => {
    setData(prev => ({
      ...prev,
      recurringExpenses: prev.recurringExpenses.filter(r => r.id !== id),
    }));
    showToast('✓ Gasto recurrente eliminado');
  }, [showToast]);

  const toggleRecurring = useCallback((id) => {
    setData(prev => ({
      ...prev,
      recurringExpenses: prev.recurringExpenses.map(r =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  }, []);

  const applyRecurring = useCallback((currentData) => {
    const today = getTodayStr();
    const source = currentData || null;

    setData(prev => {
      const enabledToday = prev.recurringExpenses.filter(
        r => r.enabled && !r.appliedDates.includes(today)
      );
      if (enabledToday.length === 0) return prev;

      let newAccounts = { ...prev.accounts };
      let totalApplied = 0;
      const newRecurring = prev.recurringExpenses.map(r => {
        if (!r.enabled || r.appliedDates.includes(today)) return r;
        const account = newAccounts[r.account];
        if (!account) return r;
        const newTx = {
          id: generateId(),
          type: 'expense',
          amount: r.amount,
          date: today,
          description: r.name + ' (recurrente)',
          category: 'Servicios',
          timestamp: Date.now(),
        };
        const newTransactions = [...account.transactions, newTx];
        const newBalance = recalcBalance(newTransactions);
        newAccounts = {
          ...newAccounts,
          [r.account]: { ...account, transactions: newTransactions, balance: newBalance },
        };
        totalApplied += r.amount;
        return { ...r, appliedDates: [...r.appliedDates, today] };
      });

      return { ...prev, accounts: newAccounts, recurringExpenses: newRecurring };
    });

    const enabledToday = (source?.recurringExpenses ?? []).filter(
      r => r.enabled && !r.appliedDates.includes(today)
    );
    if (enabledToday.length === 0) {
      showToast('No hay gastos pendientes para hoy', 'info');
    } else {
      const total = enabledToday.reduce((s, r) => s + r.amount, 0);
      showToast(`✓ ${formatTotalApplied(total)} en gastos aplicados`);
    }
    setDataVersion(v => v + 1);
  }, [showToast]);

  return {
    data,
    dataVersion,
    toast,
    showToast,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addRecurring,
    updateRecurring,
    deleteRecurring,
    toggleRecurring,
    applyRecurring,
  };
}

function formatTotalApplied(amount) {
  const num = Math.round(amount);
  return '$' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
