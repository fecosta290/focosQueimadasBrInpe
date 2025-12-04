import { useEffect, useState } from 'react';
import { Flame, Satellite, MapPin, AlertTriangle, RefreshCw } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FireSpot } from '../types/fire';
import { fireApi } from '../services/fireApi';
import StatCard from '../components/StatCard';

const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16'];

export default function RealtimeView() {
  const [data, setData] = useState<FireSpot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBiome, setSelectedBiome] = useState<string>('all');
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
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const filteredData = data.filter(item => {
    if (selectedBiome !== 'all' && item.biome !== selectedBiome) return false;
    if (selectedRisk !== 'all' && item.risk !== selectedRisk) return false;
    return true;
  });

  const stateCount = filteredData.reduce((acc, item) => {
    acc[item.state] = (acc[item.state] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const biomeCount = filteredData.reduce((acc, item) => {
    acc[item.biome] = (acc[item.biome] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const riskCount = filteredData.reduce((acc, item) => {
    acc[item.risk] = (acc[item.risk] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const stateData = Object.entries(stateCount)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  const biomeData = Object.entries(biomeCount).map(([name, value]) => ({ name, value }));

  const uniqueBiomes = Array.from(new Set(data.map(item => item.biome)));
  const uniqueRisks = ['Baixo', 'Médio', 'Alto', 'Crítico'];

  const highRiskCount = filteredData.filter(item => item.risk === 'Alto' || item.risk === 'Crítico').length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Focos em Tempo Real</h1>
          <p className="text-gray-600 mt-1">Últimos 10 minutos • Atualização automática</p>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total de Focos"
          value={filteredData.length}
          icon={<Flame className="w-6 h-6" />}
          color="red"
        />
        <StatCard
          title="Alto Risco"
          value={highRiskCount}
          icon={<AlertTriangle className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="Estados Afetados"
          value={Object.keys(stateCount).length}
          icon={<MapPin className="w-6 h-6" />}
          color="green"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Bioma</label>
            <select
              value={selectedBiome}
              onChange={(e) => setSelectedBiome(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Todos os biomas</option>
              {uniqueBiomes.map(biome => (
                <option key={biome} value={biome}>{biome}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nível de Risco</label>
            <select
              value={selectedRisk}
              onChange={(e) => setSelectedRisk(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Todos os níveis</option>
              {uniqueRisks.map(risk => (
                <option key={risk} value={risk}>{risk}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Focos por Estado</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stateData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Distribuição por Bioma</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={biomeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {biomeData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Últimos Focos Detectados</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Horário</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Município</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bioma</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risco</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Coordenadas</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.slice(0, 20).map((spot) => {
                const time = new Date(spot.timestamp);
                const riskColors = {
                  'Baixo': 'bg-green-100 text-green-800',
                  'Médio': 'bg-yellow-100 text-yellow-800',
                  'Alto': 'bg-orange-100 text-orange-800',
                  'Crítico': 'bg-red-100 text-red-800',
                };

                return (
                  <tr key={spot.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {time.toLocaleTimeString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {spot.state}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {spot.municipality}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {spot.biome}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${riskColors[spot.risk as keyof typeof riskColors]}`}>
                        {spot.risk}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {spot.satellite}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {spot.latitude.toFixed(4)}, {spot.longitude.toFixed(4)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
