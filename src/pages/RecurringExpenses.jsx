import { useMemo } from 'react';
import { formatCurrency, getTodayStr, ACCOUNTS_CONFIG } from '../utils';

export default function RecurringExpenses({ data, onAdd, onEdit, onToggle, onApply }) {
  const today = getTodayStr();

  const todayApplied = useMemo(() =>
    data.recurringExpenses
      .filter(r => r.appliedDates.includes(today))
      .reduce((s, r) => s + r.amount, 0),
    [data.recurringExpenses, today]
  );

  const totalEnabled = useMemo(() =>
    data.recurringExpenses
      .filter(r => r.enabled && !r.appliedDates.includes(today))
      .reduce((s, r) => s + r.amount, 0),
    [data.recurringExpenses, today]
  );

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="flex items-center px-5 py-4" style={{ borderBottom: '1px solid #1e293b' }}>
        <h1 className="text-white font-bold text-xl">Gastos Recurrentes</h1>
      </div>

      {/* Resumen del día */}
      <div className="mx-4 mt-4 rounded-2xl p-5" style={{ background: '#1a1a2e', border: '1px solid #1e3a8a' }}>
        <div className="flex items-center justify-between mb-1">
          <p className="text-gray-400 text-sm">Aplicado hoy</p>
          <span className="text-emerald-400 text-sm font-medium">{formatCurrency(todayApplied)}</span>
        </div>
        {totalEnabled > 0 && (
          <p className="text-blue-300 text-xs mb-3">Pendiente: {formatCurrency(totalEnabled)}</p>
        )}
        <button
          onClick={onApply}
          className="w-full h-12 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 hover:opacity-90"
          style={{ background: '#10b981' }}
        >
          <span>➕</span>
          <span>Aplicar Todos Hoy</span>
        </button>
      </div>

      {/* Lista */}
      <div className="px-4 mt-5">
        <h2 className="text-white font-semibold text-base mb-3">
          Gastos ({data.recurringExpenses.length})
        </h2>

        {data.recurringExpenses.length === 0 ? (
          <div className="rounded-2xl p-8 text-center" style={{ background: '#1a1a2e' }}>
            <p className="text-4xl mb-3">📅</p>
            <p className="text-gray-400 text-sm">No hay gastos recurrentes aún</p>
            <p className="text-gray-600 text-xs mt-1">Agrega tus gastos diarios como Netflix, Spotify, etc.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {data.recurringExpenses.map(r => {
              const acc = ACCOUNTS_CONFIG[r.account];
              const appliedToday = r.appliedDates.includes(today);
              return (
                <div
                  key={r.id}
                  className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                  style={{ background: '#1a1a2e', border: '1px solid #1e293b' }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-white text-sm font-semibold">{r.name}</p>
                      {appliedToday && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-emerald-900 text-emerald-400">Aplicado</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-emerald-400 text-sm font-medium">{formatCurrency(r.amount)}</span>
                      <span className="text-gray-500 text-xs">· {acc?.icon} {acc?.name}</span>
                    </div>
                  </div>

                  {/* Toggle */}
                  <button
                    onClick={() => onToggle(r.id)}
                    className="relative w-11 h-6 rounded-full transition-all flex-shrink-0"
                    style={{ background: r.enabled ? '#1e40af' : '#374151' }}
                  >
                    <span
                      className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all"
                      style={{ left: r.enabled ? '24px' : '4px' }}
                    />
                  </button>

                  <button
                    onClick={() => onEdit(r)}
                    className="text-gray-500 hover:text-white text-base w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-700 transition-colors flex-shrink-0"
                  >
                    ✏️
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Botón agregar */}
        <button
          onClick={onAdd}
          className="w-full h-12 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 mt-4 transition-all active:scale-95 hover:opacity-90"
          style={{ background: '#1e40af' }}
        >
          <span>+</span>
          <span>Nuevo Gasto Recurrente</span>
        </button>
      </div>
    </div>
  );
}
