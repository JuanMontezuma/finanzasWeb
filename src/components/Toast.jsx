export default function Toast({ toast }) {
  if (!toast) return null;
  const isError = toast.type === 'error';
  const isInfo = toast.type === 'info';
  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 animate-fade-in" style={{ maxWidth: '360px', width: 'calc(100% - 32px)' }}>
      <div
        className={`px-4 py-3 rounded-xl text-white text-sm font-medium shadow-xl flex items-center gap-2 ${
          isError ? 'bg-red-600' : isInfo ? 'bg-blue-600' : 'bg-emerald-600'
        }`}
      >
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
