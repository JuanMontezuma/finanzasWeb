import { useState, useEffect } from 'react';
import { ACCOUNTS_CONFIG } from '../utils';

const defaultForm = { name: '', amount: '', account: 'nequi' };

export default function RecurringModal({ isOpen, recurring, onSave, onDelete, onClose }) {
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm(recurring
        ? { name: recurring.name, amount: String(recurring.amount), account: recurring.account }
        : defaultForm
      );
      setErrors({});
    }
  }, [isOpen, recurring]);

  if (!isOpen) return null;

  function validate(f) {
    const errs = {};
    if (!f.name.trim()) errs.name = 'El nombre es requerido';
    if (!f.amount || Number(f.amount) <= 0) errs.amount = 'Por favor ingresa un monto válido';
    return errs;
  }

  function handleSubmit() {
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSave({ ...form, amount: Number(form.amount) });
  }

  const isValid = Object.keys(validate(form)).length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)' }}>
      <div
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl animate-slide-up"
        style={{ background: '#1a1a2e', border: '1px solid #374151', paddingBottom: '16px' }}
      >
        <div className="flex items-center justify-between p-6 pb-4">
          <h2 className="text-white font-semibold text-lg">
            {recurring ? 'Editar gasto' : 'Nuevo gasto recurrente'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl w-8 h-8 flex items-center justify-center">✕</button>
        </div>

        <div className="px-6 space-y-4">
          {/* Nombre */}
          <div>
            <label className="block text-gray-400 text-sm mb-1.5 font-medium">Nombre</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value.slice(0, 50) }))}
              placeholder="Ej: Netflix, Spotify"
              className="w-full h-12 px-4 rounded-xl text-white text-base outline-none"
              style={{ background: '#0f172a', border: `2px solid ${errors.name ? '#ef4444' : '#374151'}` }}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Monto */}
          <div>
            <label className="block text-gray-400 text-sm mb-1.5 font-medium">Monto Diario (COP)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">$</span>
              <input
                type="number"
                value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                placeholder="0"
                className="w-full h-12 pl-7 pr-4 rounded-xl text-white text-base outline-none"
                style={{ background: '#0f172a', border: `2px solid ${errors.amount ? '#ef4444' : '#374151'}` }}
              />
            </div>
            {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
          </div>

          {/* Cuenta */}
          <div>
            <label className="block text-gray-400 text-sm mb-1.5 font-medium">Descontar de</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(ACCOUNTS_CONFIG).map(acc => (
                <button
                  key={acc.id}
                  onClick={() => setForm(f => ({ ...f, account: acc.id }))}
                  className="h-11 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5"
                  style={{
                    background: form.account === acc.id ? acc.color + '22' : '#0f172a',
                    border: `2px solid ${form.account === acc.id ? acc.color : '#374151'}`,
                    color: form.account === acc.id ? acc.color : '#9ca3af',
                  }}
                >
                  <span>{acc.icon}</span>
                  <span>{acc.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-3 pt-2 pb-2">
            {recurring && (
              <button
                onClick={() => onDelete(recurring.id)}
                className="h-12 px-4 rounded-xl bg-red-600 bg-opacity-20 text-red-400 font-medium text-sm border border-red-800 transition-opacity hover:opacity-80"
              >
                🗑️
              </button>
            )}
            <button
              onClick={onClose}
              className="flex-1 h-12 rounded-xl border border-gray-600 text-gray-300 font-medium text-sm transition-opacity hover:opacity-80"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={!isValid}
              className="flex-1 h-12 rounded-xl text-white font-semibold text-sm transition-all"
              style={{ background: isValid ? '#1e40af' : '#374151', opacity: isValid ? 1 : 0.6 }}
            >
              Guardar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
