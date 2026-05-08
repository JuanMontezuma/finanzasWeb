export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.6)' }}>
      <div className="w-full max-w-sm rounded-2xl p-6 animate-fade-in" style={{ background: '#1a1a2e', border: '1px solid #374151' }}>
        <h3 className="text-white font-semibold text-lg mb-2">{title || '¿Estás seguro?'}</h3>
        <p className="text-gray-400 text-sm mb-6">{message || 'Esta acción no se puede deshacer.'}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 h-11 rounded-xl border border-gray-600 text-gray-300 font-medium text-sm transition-opacity hover:opacity-80"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 h-11 rounded-xl bg-red-600 text-white font-semibold text-sm transition-opacity hover:opacity-80"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
