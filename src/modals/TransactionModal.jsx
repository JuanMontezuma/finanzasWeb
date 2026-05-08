import { useState, useEffect } from 'react';
import { CATEGORIES, getTodayStr, getMinDate, ACCOUNTS_CONFIG } from '../utils';

const defaultForm = {
  amount: '',
  type: 'income',
  date: getTodayStr(),
  description: '',
  category: 'Otros',
};

export default function TransactionModal({ isOpen, account, transaction, onSave, onClose }) {
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (transaction) {
        setForm({
          amount: String(transaction.amount),
          type: transaction.type,
          date: transaction.date,
          description: transaction.description,
          category: transaction.category,
        });
      } else {
        setForm({ ...defaultForm, date: getTodayStr() });
      }
      setErrors({});
      setTouched({});
    }
  }, [isOpen, transaction]);

  if (!isOpen || !account) return null;

  const cfg = ACCOUNTS_CONFIG[account.id] || account;

  function validate(f) {
    const errs = {};
    if (!f.amount || Number(f.amount) <= 0) errs.amount = 'Por favor ingresa un monto válido';
    if (!f.description.trim()) errs.description = 'La descripción es requerida';
    if (!f.date) errs.date = 'Selecciona una fecha válida';
    if (f.date > getTodayStr()) errs.date = 'La fecha no puede ser futura';
    return errs;
  }

  function handleChange(field, value) {
    setForm(f => ({ ...f, [field]: value }));
    if (touched[field]) {
      const errs = validate({ ...form, [field]: value });
      setErrors(errs);
    }
  }

  function handleBlur(field) {
    setTouched(t => ({ ...t, [field]: true }));
    const errs = validate(form);
    setErrors(errs);
  }

  function handleSubmit() {
    const allTouched = { amount: true, description: true, date: true };
    setTouched(allTouched);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSave({ ...form, amount: Number(form.amount) });
  }

  const isValid = Object.keys(validate(form)).length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)' }}>
      <div
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl animate-slide-up overflow-y-auto"
        style={{ background: '#1a1a2e', border: '1px solid #374151', maxHeight: '92vh', paddingBottom: '16px' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{cfg.icon}</span>
            <h2 className="text-white font-semibold text-lg">
              {transaction ? 'Editar en ' : 'Agregar a '}{cfg.name}
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl w-8 h-8 flex items-center justify-center rounded-full">✕</button>
        </div>

        <div className="px-6 space-y-4">
          {/* Tipo */}
          <div className="flex gap-3">
            {[
              { value: 'income',  label: '📥 Ingreso', color: '#10b981' },
              { value: 'expense', label: '📤 Gasto',   color: '#ef4444' },
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => handleChange('type', opt.value)}
                className="flex-1 h-11 rounded-xl font-medium text-sm transition-all"
                style={{
                  background: form.type === opt.value ? opt.color + '22' : '#0f172a',
                  border: `2px solid ${form.type === opt.value ? opt.color : '#374151'}`,
                  color: form.type === opt.value ? opt.color : '#9ca3af',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Monto */}
          <div>
            <label className="block text-gray-400 text-sm mb-1.5 font-medium">Monto (COP)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">$</span>
              <input
                type="number"
                value={form.amount}
                onChange={e => handleChange('amount', e.target.value)}
                onBlur={() => handleBlur('amount')}
                placeholder="0"
                className="w-full h-12 pl-7 pr-4 rounded-xl text-white text-base outline-none transition-all"
                style={{
                  background: '#0f172a',
                  border: `2px solid ${errors.amount && touched.amount ? '#ef4444' : '#374151'}`,
                }}
                onFocus={e => e.target.style.borderColor = '#1e40af'}
                onBlurCapture={e => { handleBlur('amount'); if (!errors.amount) e.target.style.borderColor = '#374151'; }}
              />
            </div>
            {errors.amount && touched.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
          </div>

          {/* Fecha */}
          <div>
            <label className="block text-gray-400 text-sm mb-1.5 font-medium">Fecha</label>
            <input
              type="date"
              value={form.date}
              min={getMinDate()}
              max={getTodayStr()}
              onChange={e => handleChange('date', e.target.value)}
              onBlur={() => handleBlur('date')}
              className="w-full h-12 px-4 rounded-xl text-white text-base outline-none transition-all"
              style={{
                background: '#0f172a',
                border: `2px solid ${errors.date && touched.date ? '#ef4444' : '#374151'}`,
                colorScheme: 'dark',
              }}
            />
            {errors.date && touched.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
          </div>

          {/* Descripción */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-gray-400 text-sm font-medium">Descripción</label>
              <span className="text-gray-500 text-xs">{form.description.length}/100</span>
            </div>
            <input
              type="text"
              value={form.description}
              onChange={e => handleChange('description', e.target.value.slice(0, 100))}
              onBlur={() => handleBlur('description')}
              placeholder="Ej: Venta en línea"
              className="w-full h-12 px-4 rounded-xl text-white text-base outline-none transition-all"
              style={{
                background: '#0f172a',
                border: `2px solid ${errors.description && touched.description ? '#ef4444' : '#374151'}`,
              }}
            />
            {errors.description && touched.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
          </div>

          {/* Categoría */}
          <div>
            <label className="block text-gray-400 text-sm mb-1.5 font-medium">Categoría</label>
            <select
              value={form.category}
              onChange={e => handleChange('category', e.target.value)}
              className="w-full h-12 px-4 rounded-xl text-white text-base outline-none transition-all appearance-none"
              style={{ background: '#0f172a', border: '2px solid #374151', colorScheme: 'dark' }}
            >
              {CATEGORIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Botones */}
          <div className="flex gap-3 pt-2 pb-2">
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
