import { useState, useEffect } from 'react';
import { ACCOUNTS_CONFIG, getTodayStr, formatCurrency } from '../utils';

const defaultForm = { account: 'nequi', amount: '', description: '' };

export default function QuickIncomeModal({ isOpen, onSave, onClose }) {
  const [form, setForm] = useState(defaultForm);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm(defaultForm);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  function handleSubmit() {
    if (!form.amount || Number(form.amount) <= 0) {
      setError('Por favor ingresa un monto válido');
      return;
    }
    onSave({
      accountId: form.account,
      transaction: {
        type: 'income',
        amount: Number(form.amount),
        date: getTodayStr(),
        description: form.description.trim() || 'Ingreso',
        category: 'Ventas',
      },
    });
  }

  const selectedAcc = ACCOUNTS_CONFIG[form.account];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.65)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl animate-slide-up"
        style={{ background: '#1a1a2e', border: '1px solid #374151', paddingBottom: '20px' }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-gray-600" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h2 className="text-white font-bold text-xl">💰 ¿Cuánto te entró?</h2>
            <p className="text-gray-500 text-xs mt-0.5">Selecciona la cuenta y el monto</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-700 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="px-6 space-y-4">
          {/* Selector de cuenta */}
          <div>
            <p className="text-gray-400 text-sm font-medium mb-2">¿A qué cuenta entró?</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(ACCOUNTS_CONFIG).map(acc => (
                <button
                  key={acc.id}
                  onClick={() => setForm(f => ({ ...f, account: acc.id }))}
                  className="h-14 rounded-2xl flex items-center gap-2 px-3 transition-all active:scale-95"
                  style={{
                    background: form.account === acc.id ? acc.color + '25' : '#0f172a',
                    border: `2px solid ${form.account === acc.id ? acc.color : '#1e293b'}`,
                  }}
                >
                  <span className="text-2xl">{acc.icon}</span>
                  <div className="text-left">
                    <p className="text-sm font-semibold" style={{ color: form.account === acc.id ? acc.color : '#d1d5db' }}>
                      {acc.name}
                    </p>
                  </div>
                  {form.account === acc.id && (
                    <span className="ml-auto text-sm" style={{ color: acc.color }}>✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Monto */}
          <div>
            <p className="text-gray-400 text-sm font-medium mb-2">Monto (COP)</p>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg font-semibold">$</span>
              <input
                type="number"
                value={form.amount}
                onChange={e => { setForm(f => ({ ...f, amount: e.target.value })); setError(''); }}
                placeholder="0"
                autoFocus
                className="w-full h-16 pl-9 pr-4 rounded-2xl text-white font-bold text-2xl outline-none transition-all"
                style={{
                  background: '#0f172a',
                  border: `2px solid ${error ? '#ef4444' : form.amount ? selectedAcc.color : '#1e293b'}`,
                  caretColor: selectedAcc.color,
                }}
              />
              {form.amount && Number(form.amount) > 0 && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-500">
                  {formatCurrency(Number(form.amount))}
                </span>
              )}
            </div>
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
          </div>

          {/* Descripción opcional */}
          <div>
            <p className="text-gray-400 text-sm font-medium mb-2">Descripción <span className="text-gray-600">(opcional)</span></p>
            <input
              type="text"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value.slice(0, 100) }))}
              placeholder="Ej: Pago cliente, Ventas del día…"
              className="w-full h-12 px-4 rounded-xl text-white text-sm outline-none"
              style={{ background: '#0f172a', border: '2px solid #1e293b' }}
            />
          </div>

          {/* Botón guardar */}
          <button
            onClick={handleSubmit}
            className="w-full h-14 rounded-2xl text-white font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-95 hover:opacity-90"
            style={{ background: `linear-gradient(135deg, #10b981, #059669)` }}
          >
            <span className="text-xl">💸</span>
            <span>Guardar Ingreso en {selectedAcc.name}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
