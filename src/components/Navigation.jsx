const tabs = [
  { id: 'home',      label: 'Inicio',    icon: '🏠' },
  { id: 'recurring', label: 'Gastos',    icon: '📅' },
  { id: 'history',   label: 'Historial', icon: '📊' },
];

export default function Navigation({ active, onChange }) {
  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 flex items-center justify-around border-t border-gray-700 z-40"
      style={{ width: '100%', maxWidth: '480px', height: '56px', background: '#1a1a2e' }}
    >
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className="flex flex-col items-center gap-0.5 px-4 py-1 transition-all"
          style={{ minWidth: '64px' }}
        >
          <span className="text-xl">{tab.icon}</span>
          <span
            className="text-xs font-medium"
            style={{ color: active === tab.id ? '#3b82f6' : '#6b7280' }}
          >
            {tab.label}
          </span>
          {active === tab.id && (
            <span className="absolute bottom-0 h-0.5 w-8 rounded-full bg-blue-500" />
          )}
        </button>
      ))}
    </nav>
  );
}
