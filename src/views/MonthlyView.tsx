import { useEffect, useState } from 'react';
import { Calendar, Flame, TrendingUp, Map } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { MonthlyData } from '../types/fire';
import { fireApi } from '../services/fireApi';
import StatCard from '../components/StatCard';

export default function MonthlyView() {
  const [data, setData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedBiome, setSelectedBiome] = useState<string>('all');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fireApi.getMonthlyData();
        setData(result);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredData = data.filter(item => {
    if (selectedBiome !== 'all' && item.biome !== selectedBiome) return false;
    return true;
  });

  const currentYearData = filteredData.filter(item => item.year === selectedYear);
  const previousYearData = filteredData.filter(item => item.year === selectedYear - 1);

  const monthlyTotals = currentYearData.reduce((acc, item) => {
    const existing = acc.find(d => d.month === item.month);
    if (existing) {
      existing.current += item.count;
    } else {
      acc.push({ month: item.month, current: item.count, previous: 0 });
    }
    return acc;
  }, [] as { month: string; current: number; previous: number }[]);

  previousYearData.forEach(item => {
    const existing = monthlyTotals.find(d => d.month === item.month);
    if (existing) {
      existing.previous += item.count;
    }
  });

  const monthOrder = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const sortedMonthlyTotals = monthlyTotals.sort((a, b) => monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month));

  const biomeByMonth = currentYearData.reduce((acc, item) => {
    const key = item.month;
    if (!acc[key]) {
      acc[key] = {};
    }
    acc[key][item.biome] = (acc[key][item.biome] || 0) + item.count;
    return acc;
  }, {} as Record<string, Record<string, number>>);

  const biomeChartData = Object.entries(biomeByMonth).map(([month, biomes]) => ({
    month,
    ...biomes,
  })).sort((a, b) => monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month));

  const uniqueBiomes = Array.from(new Set(data.map(item => item.biome)));
  const availableYears = Array.from(new Set(data.map(item => item.year))).sort((a, b) => b - a);

  const totalCurrentYear = currentYearData.reduce((sum, item) => sum + item.count, 0);
  const totalPreviousYear = previousYearData.reduce((sum, item) => sum + item.count, 0);
  const yearTrend = totalPreviousYear > 0
    ? Math.round(((totalCurrentYear - totalPreviousYear) / totalPreviousYear) * 100)
    : 0;

  const avgMonthly = Math.round(totalCurrentYear / (sortedMonthlyTotals.length || 1));
  const peakMonth = sortedMonthlyTotals.length > 0
    ? sortedMonthlyTotals.reduce((max, item) => item.current > max.current ? item : max)
    : { month: '-', current: 0 };

  const stateRanking = currentYearData.reduce((acc, item) => {
    acc[item.state] = (acc[item.state] || 0) + item.count;
    return acc;
  }, {} as Record<string, number>);

  const topStates = Object.entries(stateRanking)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const BIOME_COLORS: Record<string, string> = {
    'Amazônia': '#10b981',
    'Cerrado': '#f59e0b',
    'Mata Atlântica': '#3b82f6',
    'Caatinga': '#ef4444',
    'Pantanal': '#8b5cf6',
    'Pampa': '#ec4899',
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Análise Mensal</h1>
        <p className="text-gray-600 mt-1">Comparação mensal e tendências ao longo do ano</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title={`Total ${selectedYear}`}
          value={totalCurrentYear.toLocaleString('pt-BR')}
          icon={<Flame className="w-6 h-6" />}
          color="red"
          trend={yearTrend}
        />
        <StatCard
          title="Média Mensal"
          value={avgMonthly.toLocaleString('pt-BR')}
          icon={<Calendar className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="Pico Mensal"
          value={peakMonth.current.toLocaleString('pt-BR')}
          icon={<TrendingUp className="w-6 h-6" />}
          color="amber"
          subtitle={peakMonth.month}
        />
        <StatCard
          title="Estados Ativos"
          value={Object.keys(stateRanking).length}
          icon={<Map className="w-6 h-6" />}
          color="green"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ano</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              {availableYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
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
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Comparação: {selectedYear} vs {selectedYear - 1}
        </h2>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={sortedMonthlyTotals}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="current"
              stroke="#ef4444"
              strokeWidth={2}
              name={`${selectedYear}`}
              dot={{ fill: '#ef4444', r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="previous"
              stroke="#94a3b8"
              strokeWidth={2}
              name={`${selectedYear - 1}`}
              dot={{ fill: '#94a3b8', r: 4 }}
              strokeDasharray="5 5"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Focos por Bioma ao Longo do Ano</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={biomeChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            {uniqueBiomes.map(biome => (
              <Bar
                key={biome}
                dataKey={biome}
                stackId="a"
                fill={BIOME_COLORS[biome] || '#6b7280'}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Top 5 Estados em {selectedYear}</h2>
        <div className="space-y-4">
          {topStates.map(([state, count], index) => {
            const percentage = totalCurrentYear > 0 ? (count / totalCurrentYear) * 100 : 0;
            return (
              <div key={state}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl font-bold text-gray-400">#{index + 1}</span>
                    <span className="font-semibold text-gray-900">{state}</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900">{count.toLocaleString('pt-BR')}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-red-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">{percentage.toFixed(1)}% do total</p>
              </div>
            );
          })}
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
