import { ReactNode } from 'react';
import { Flame, Clock, Calendar, BarChart3, TrendingUp, Map } from 'lucide-react';
import { ViewType } from '../types/fire';

interface LayoutProps {
  children: ReactNode;
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const menuItems = [
  { id: 'realtime' as ViewType, label: 'Últimos 10 minutos', icon: Clock, color: 'text-red-600' },
  { id: 'daily' as ViewType, label: 'Diário', icon: Calendar, color: 'text-orange-600' },
  { id: 'monthly' as ViewType, label: 'Mensal', icon: BarChart3, color: 'text-amber-600' },
  { id: 'annual' as ViewType, label: 'Anual', icon: TrendingUp, color: 'text-yellow-600' },
  { id: 'map' as ViewType, label: 'Mapa', icon: Map, color: 'text-green-600' },
];

export default function Layout({ children, currentView, onViewChange }: LayoutProps) {
  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-white shadow-lg">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Flame className="w-8 h-8 text-red-500" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">Queimadas BR</h1>
              <p className="text-xs text-gray-500">Sistema de Monitoramento</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-red-50 border-l-4 border-red-500 text-red-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? item.color : 'text-gray-400'}`} />
                <span className={`font-medium ${isActive ? 'text-red-700' : 'text-gray-700'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 w-64 p-4 border-t border-gray-200 bg-white">
          <div className="text-xs text-gray-500 text-center">
            <p>Dados atualizados em tempo real</p>
            <p className="mt-1 text-gray-400">INPE • {new Date().getFullYear()}</p>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
