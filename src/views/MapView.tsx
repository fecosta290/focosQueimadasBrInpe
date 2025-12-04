import { useEffect, useState } from 'react';
import { Map as MapIcon, Flame, MapPin, RefreshCw } from 'lucide-react';
import { FireSpot } from '../types/fire';
import { fireApi } from '../services/fireApi';
import StatCard from '../components/StatCard';

export default function MapView() {
  const [data, setData] = useState<FireSpot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRisk, setSelectedRisk] = useState<string>('all');

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await fireApi.getRealtimeData();
      setData(result);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredData = selectedRisk === 'all'
    ? data
    : data.filter(item => item.risk === selectedRisk);

  const riskLevels = ['Baixo', 'Médio', 'Alto', 'Crítico'];

  const riskColors: Record<string, string> = {
    'Crítico': 'bg-red-500',
    'Alto': 'bg-orange-500',
    'Médio': 'bg-yellow-500',
    'Baixo': 'bg-green-500',
  };

  const latRange = { min: -33, max: 5 };
  const lonRange = { min: -74, max: -34 };

  const normalizeCoord = (value: number, min: number, max: number) => {
    return ((value - min) / (max - min)) * 100;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mapa de Focos</h1>
          <p className="text-gray-600 mt-1">Visualização geográfica dos focos de queimadas</p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Atualizar</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Focos Ativos"
          value={filteredData.length}
          icon={<Flame className="w-6 h-6" />}
          color="red"
        />
        <StatCard
          title="Regiões Afetadas"
          value={new Set(filteredData.map(f => f.state)).size}
          icon={<MapPin className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="Alta Prioridade"
          value={filteredData.filter(f => f.risk === 'Crítico' || f.risk === 'Alto').length}
          icon={<MapIcon className="w-6 h-6" />}
          color="amber"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtrar por Nível de Risco</h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedRisk('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedRisk === 'all'
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Todos ({data.length})
          </button>
          {riskLevels.map(risk => {
            const count = data.filter(item => item.risk === risk).length;
            return (
              <button
                key={risk}
                onClick={() => setSelectedRisk(risk)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedRisk === risk
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {risk} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Distribuição Geográfica</h2>
          <div className="flex items-center space-x-4 text-sm">
            {riskLevels.map(risk => (
              <div key={risk} className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${riskColors[risk]}`} />
                <span className="text-gray-600">{risk}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative w-full bg-gradient-to-br from-green-100 via-yellow-50 to-green-100 rounded-lg border-2 border-gray-300 overflow-hidden" style={{ height: '600px' }}>
          <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxkZWZzPjxwYXR0ZXJuIGlkPSJncmlkIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiPjxwYXRoIGQ9Ik0gNDAgMCBMIDAgMCAwIDQwIiBmaWxsPSJub25lIiBzdHJva2U9ImdyYXkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')]" />

          <div className="absolute top-4 left-4 bg-white px-3 py-2 rounded-lg shadow-md text-sm font-medium text-gray-700">
            Brasil
          </div>

          {filteredData.map((spot) => {
            const x = normalizeCoord(spot.longitude, lonRange.min, lonRange.max);
            const y = 100 - normalizeCoord(spot.latitude, latRange.min, latRange.max);

            return (
              <div
                key={spot.id}
                className="absolute group"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <div
                  className={`w-3 h-3 rounded-full ${riskColors[spot.risk]} animate-pulse cursor-pointer transition-transform hover:scale-150`}
                  title={`${spot.municipality}, ${spot.state} - ${spot.risk}`}
                />
                <div className="absolute hidden group-hover:block bg-white p-3 rounded-lg shadow-xl z-10 -top-2 left-4 w-56 border border-gray-200">
                  <p className="font-semibold text-gray-900">{spot.municipality}</p>
                  <p className="text-sm text-gray-600">{spot.state} - {spot.biome}</p>
                  <p className="text-xs text-gray-500 mt-1">Risco: {spot.risk}</p>
                  <p className="text-xs text-gray-500">Satélite: {spot.satellite}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {spot.latitude.toFixed(4)}, {spot.longitude.toFixed(4)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Lista de Focos no Mapa</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredData.slice(0, 12).map((spot) => (
            <div
              key={spot.id}
              className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{spot.municipality}</h3>
                  <p className="text-sm text-gray-600">{spot.state}</p>
                </div>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full text-white ${riskColors[spot.risk]}`}
                >
                  {spot.risk}
                </span>
              </div>
              <p className="text-xs text-gray-500">{spot.biome}</p>
              <p className="text-xs text-gray-400 mt-2">
                {spot.latitude.toFixed(4)}, {spot.longitude.toFixed(4)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
        </div>
      )}
    </div>
  );
}
