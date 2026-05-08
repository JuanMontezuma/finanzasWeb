import { useState, useMemo } from 'react';
import { formatCurrency, formatDate, formatDateGroup, formatTime, ACCOUNTS_CONFIG } from '../utils';

const FILTERS = [
  { id: 'all',        label: 'Todas' },
  { id: 'income',     label: '📥 Ingresos' },
  { id: 'expense',    label: '📤 Gastos' },
  { id: 'nequi',      label: '💳 Nequi' },
  { id: 'bancolombia',label: '🏦 Bancolombia' },
  { id: 'nu',         label: '💜 Nu' },
  { id: 'cash',       label: '💵 Cash' },
];

export default function History({ data, dataVersion, onEdit, onDelete }) {
  const [filter, setFilter] = useState('all');

  const allTransactions = useMemo(() => {
    const txs = Object.values(data.accounts).flatMap(acc =>
      acc.transactions.map(t => ({
        ...t,
        accountId: acc.id,
        accountName: ACCOUNTS_CONFIG[acc.id].name,
        accountIcon: ACCOUNTS_CONFIG[acc.id].icon,
        accountColor: ACCOUNTS_CONFIG[acc.id].color,
      }))
    ).sort((a, b) => b.timestamp - a.timestamp);

    if (filter === 'all') return txs;
    if (filter === 'income') return txs.filter(t => t.type === 'income');
    if (filter === 'expense') return txs.filter(t => t.type === 'expense');
    return txs.filter(t => t.accountId === filter);
  }, [data, dataVersion, filter]);

  const grouped = useMemo(() => {
    const groups = {};
    allTransactions.forEach(t => {
      if (!groups[t.date]) groups[t.date] = [];
      groups[t.date].push(t);
    });
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [allTransactions]);

  const summary = useMemo(() => {
    const income = allTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = allTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expenses, net: income - expenses };
  }, [allTransactions]);

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="flex items-center px-5 py-4" style={{ borderBottom: '1px solid #1e293b' }}>
        <h1 className="text-white font-bold text-xl">Historial</h1>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 overflow-x-auto px-4 py-3 scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
        {FILTERS.map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className="flex-shrink-0 h-8 px-3 rounded-full text-xs font-medium transition-all"
            style={{
              background: filter === f.id ? '#1e40af' : '#1a1a2e',
              color: filter === f.id ? '#fff' : '#9ca3af',
              border: `1px solid ${filter === f.id ? '#1e40af' : '#374151'}`,
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista agrupada */}
      <div className="px-4">
        {grouped.length === 0 ? (
          <div className="rounded-2xl p-8 text-center mt-2" style={{ background: '#1a1a2e' }}>
            <p className="text-4xl mb-3">📊</p>
            <p className="text-gray-400 text-sm">No hay transacciones en este periodo</p>
          </div>
        ) : (
          grouped.map(([date, txs]) => (
            <div key={date} className="mb-4">
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-2 px-1">
                {formatDateGroup(date)}
              </p>
              <div className="rounded-2xl overflow-hidden" style={{ background: '#1a1a2e' }}>
                {txs.map((t, idx) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-3 px-4 py-3"
                    style={{ borderTop: idx > 0 ? '1px solid #1e293b' : 'none' }}
                  >
                    <span className="text-lg flex-shrink-0">{t.type === 'income' ? '📥' : '📤'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{t.description}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: '#1e293b', color: '#9ca3af' }}>
                          {t.category}
                        </span>
                        <span className="text-gray-500 text-xs">{formatTime(t.timestamp)}</span>
                        <span className="text-xs" style={{ color: t.accountColor }}>{t.accountIcon} {t.accountName}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                      </span>
                      <button
                        onClick={() => onEdit(t)}
                        className="text-gray-600 hover:text-gray-400 text-sm w-7 h-7 flex items-center justify-center"
                      >✏️</button>
                      <button
                        onClick={() => onDelete(t.accountId, t.id)}
                        className="text-gray-600 hover:text-red-400 text-sm w-7 h-7 flex items-center justify-center"
                      >🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}

        {/* Resumen */}
        {allTransactions.length > 0 && (
          <div className="mt-2 rounded-2xl p-4 mb-4" style={{ background: '#1a1a2e', border: '1px solid #1e293b' }}>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-3">Resumen del período</p>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">📥 Ingresos</span>
                <span className="text-emerald-400 font-medium">+{formatCurrency(summary.income)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">📤 Gastos</span>
                <span className="text-red-400 font-medium">-{formatCurrency(summary.expenses)}</span>
              </div>
              <div className="h-px bg-gray-700 my-1" />
              <div className="flex justify-between text-sm">
                <span className="text-white font-semibold">Neto</span>
                <span className={`font-bold ${summary.net >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {summary.net >= 0 ? '+' : ''}{formatCurrency(summary.net)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
