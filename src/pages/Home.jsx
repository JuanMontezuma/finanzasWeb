import { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Area, AreaChart, Legend,
} from 'recharts';
import { formatCurrency, formatCurrencyFull, formatDate, formatTime, buildChartData, ACCOUNTS_CONFIG } from '../utils';

const CHART_TABS = ['Evolución', 'Comparativa', 'Por Cuenta'];

function AccountCard({ account, onClick }) {
  const cfg = ACCOUNTS_CONFIG[account.id];
  return (
    <button
      onClick={() => onClick(account)}
      className="rounded-2xl p-4 flex flex-col gap-2 text-left transition-all active:scale-95 hover:opacity-90"
      style={{
        background: cfg.color + '18',
        border: `1px solid ${cfg.color}40`,
        minHeight: '100px',
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-2xl">{cfg.icon}</span>
        <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: cfg.color + '33', color: cfg.color }}>
          {cfg.name}
        </span>
      </div>
      <div>
        <p className="text-white font-bold text-lg leading-tight">{formatCurrency(account.balance)}</p>
        <p className="text-gray-500 text-xs mt-0.5">
          {account.transactions.length > 0
            ? `${account.transactions.length} movimiento${account.transactions.length !== 1 ? 's' : ''}`
            : 'Sin movimientos'}
        </p>
      </div>
    </button>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl px-3 py-2 text-xs shadow-xl" style={{ background: '#1a1a2e', border: '1px solid #374151' }}>
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-medium">
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
}

export default function Home({ data, dataVersion, onAccountClick, onApplyRecurring, onQuickIncome }) {
  const [chartTab, setChartTab] = useState(0);

  const allTransactions = useMemo(() =>
    Object.values(data.accounts)
      .flatMap(acc => acc.transactions.map(t => ({ ...t, accountId: acc.id, accountName: ACCOUNTS_CONFIG[acc.id].name, accountIcon: ACCOUNTS_CONFIG[acc.id].icon })))
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 10),
    [data, dataVersion]
  );

  const totalBalance = useMemo(() =>
    Object.values(data.accounts).reduce((s, a) => s + a.balance, 0),
    [data, dataVersion]
  );

  const totalIncome = useMemo(() =>
    Object.values(data.accounts).flatMap(a => a.transactions).filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    [data, dataVersion]
  );

  const totalExpenses = useMemo(() =>
    Object.values(data.accounts).flatMap(a => a.transactions).filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [data, dataVersion]
  );

  const chartData = useMemo(() => buildChartData(data), [data, dataVersion]);

  const todayApplied = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return data.recurringExpenses
      .filter(r => r.enabled && r.appliedDates.includes(today))
      .reduce((s, r) => s + r.amount, 0);
  }, [data, dataVersion]);

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #1e293b' }}>
        <h1 className="text-white font-bold text-xl">Mis Finanzas</h1>
        <span className="text-xl">⚙️</span>
      </div>

      {/* Saldo total */}
      <div className="mx-4 mt-4 rounded-2xl p-5" style={{ background: '#1a1a2e', border: '1px solid #1e3a8a' }}>
        <p className="text-gray-400 text-sm font-medium">Saldo Total</p>
        <p className="text-white font-bold mt-1" style={{ fontSize: '42px', lineHeight: 1.1 }}>
          {formatCurrency(totalBalance)}
        </p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-emerald-400 text-sm font-medium">+{formatCurrency(totalIncome)}</span>
          <span className="text-red-400 text-sm font-medium">-{formatCurrency(totalExpenses)}</span>
        </div>
      </div>

      {/* Tarjetas de cuentas */}
      <div className="px-4 mt-4 grid grid-cols-2 gap-3">
        {Object.values(data.accounts).map(account => (
          <AccountCard key={account.id} account={account} onClick={onAccountClick} />
        ))}
      </div>

      {/* BOTÓN PRINCIPAL: Me entró dinero */}
      <div className="px-4 mt-4">
        <button
          onClick={onQuickIncome}
          className="w-full rounded-2xl text-white font-bold text-base flex items-center justify-center gap-3 transition-all active:scale-95 hover:opacity-90"
          style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            height: '60px',
            boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
          }}
        >
          <span className="text-2xl">💰</span>
          <span>Me entró dinero</span>
        </button>
      </div>

      {/* Botón aplicar recurrentes */}
      <div className="px-4 mt-3">
        <button
          onClick={onApplyRecurring}
          className="w-full h-12 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 hover:opacity-90"
          style={{ background: '#1e40af' }}
        >
          <span>📅</span>
          <span>Aplicar Gastos del Día</span>
          {todayApplied > 0 && (
            <span className="ml-1 text-blue-200 text-xs">({formatCurrency(todayApplied)} aplicado)</span>
          )}
        </button>
      </div>

      {/* Gráficos */}
      <div className="px-4 mt-5">
        <div className="rounded-2xl overflow-hidden" style={{ background: '#1a1a2e', border: '1px solid #1e293b' }}>
          {/* Tabs */}
          <div className="flex border-b border-gray-800">
            {CHART_TABS.map((tab, i) => (
              <button
                key={tab}
                onClick={() => setChartTab(i)}
                className="flex-1 py-3 text-sm font-medium transition-colors"
                style={{ color: chartTab === i ? '#3b82f6' : '#6b7280', borderBottom: chartTab === i ? '2px solid #3b82f6' : '2px solid transparent' }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="p-3 pt-4">
            {/* TAB 0: Evolución */}
            {chartTab === 0 && (
              <>
                <p className="text-gray-400 text-xs text-center mb-2">Evolución del Saldo Total (30 días)</p>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                    <defs>
                      <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1e40af" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#1e40af" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="label" tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => v >= 1000000 ? `$${(v/1000000).toFixed(1)}M` : v >= 1000 ? `$${(v/1000).toFixed(0)}K` : `$${v}`} width={50} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="total" name="Saldo" stroke="#1e40af" strokeWidth={3} fill="url(#gradTotal)" dot={false} activeDot={{ r: 4, fill: '#1e40af' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </>
            )}

            {/* TAB 1: Comparativa */}
            {chartTab === 1 && (
              <>
                <p className="text-gray-400 text-xs text-center mb-2">Ingresos vs Gastos (30 días)</p>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="label" tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => v >= 1000000 ? `$${(v/1000000).toFixed(1)}M` : v >= 1000 ? `$${(v/1000).toFixed(0)}K` : `$${v}`} width={50} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                    <Line type="monotone" dataKey="income" name="Ingresos" stroke="#10b981" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                    <Line type="monotone" dataKey="expenses" name="Gastos" stroke="#ef4444" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </>
            )}

            {/* TAB 2: Por cuenta */}
            {chartTab === 2 && (
              <>
                <p className="text-gray-400 text-xs text-center mb-2">Saldo por Cuenta (30 días)</p>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="label" tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => v >= 1000000 ? `$${(v/1000000).toFixed(1)}M` : v >= 1000 ? `$${(v/1000).toFixed(0)}K` : `$${v}`} width={50} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    {Object.values(ACCOUNTS_CONFIG).map(acc => (
                      <Line key={acc.id} type="monotone" dataKey={acc.id} name={acc.name} stroke={acc.color} strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Últimas transacciones */}
      <div className="px-4 mt-5">
        <h2 className="text-white font-semibold text-base mb-3">Movimientos Recientes</h2>
        {allTransactions.length === 0 ? (
          <div className="rounded-2xl p-6 text-center" style={{ background: '#1a1a2e' }}>
            <p className="text-gray-500 text-sm">No hay movimientos aún</p>
            <p className="text-gray-600 text-xs mt-1">Presiona una cuenta para agregar tu primer ingreso</p>
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden divide-y" style={{ background: '#1a1a2e', borderColor: '#1e293b' }}>
            {allTransactions.map(t => (
              <div key={t.id} className="flex items-center gap-3 px-4 py-3">
                <span className="text-xl flex-shrink-0">{t.type === 'income' ? '📥' : '📤'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{t.description}</p>
                  <p className="text-gray-500 text-xs">{formatDate(t.date)} · {t.accountIcon} {t.accountName}</p>
                </div>
                <span className={`text-sm font-semibold flex-shrink-0 ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
