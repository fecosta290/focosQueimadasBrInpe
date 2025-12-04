import { useEffect, useState } from 'react';
import { Calendar, TrendingUp, Flame, MapPin } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DailyData } from '../types/fire';
import { fireApi } from '../services/fireApi';
import StatCard from '../components/StatCard';

const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e'];

export default function DailyView() {
  const [data, setData] = useState<DailyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('all');
  const [daysRange, setDaysRange] = useState<number>(30);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fireApi.getDailyData(daysRange);
        setData(result);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [daysRange]);

  const filteredData = selectedState === 'all'
    ? data
    : data.filter(item => item.state === selectedState);

  const dailyTotals = filteredData.reduce((acc, item) => {
    const existing = acc.find(d => d.date === item.date);
    if (existing) {
      existing.count += item.count;
    } else {
      acc.push({ date: item.date, count: item.count });
    }
    return acc;
  }, [] as { date: string; count: number }[]);

  const sortedDailyTotals = dailyTotals
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(item => ({
      ...item,
      date: new Date(item.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
    }));

  const stateRanking = data.reduce((acc, item) => {
    acc[item.state] = (acc[item.state] || 0) + item.count;
    return acc;
  }, {} as Record<string, number>);

  const stateData = Object.entries(stateRanking)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  const biomeDistribution = filteredData.reduce((acc, item) => {
    acc[item.biome] = (acc[item.biome] || 0) + item.count;
    return acc;
  }, {} as Record<string, number>);

  const biomeData = Object.entries(biomeDistribution).map(([name, value]) => ({ name, value }));

  const uniqueStates = Array.from(new Set(data.map(item => item.state))).sort();

  const totalFires = filteredData.reduce((sum, item) => sum + item.count, 0);
  const avgDaily = Math.round(totalFires / (dailyTotals.length || 1));
  const maxDay = dailyTotals.length > 0 ? Math.max(...dailyTotals.map(d => d.count)) : 0;

  const recentDays = dailyTotals.slice(-7);
  const previousDays = dailyTotals.slice(-14, -7);
  const recentTotal = recentDays.reduce((sum, d) => sum + d.count, 0);
  const previousTotal = previousDays.reduce((sum, d) => sum + d.count, 0);
  const trend = previousTotal > 0 ? Math.round(((recentTotal - previousTotal) / previousTotal) * 100) : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Análise Diária</h1>
        <p className="text-gray-600 mt-1">Evolução dos focos de queimadas por dia</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total do Período"
          value={totalFires.toLocaleString('pt-BR')}
          icon={<Flame className="w-6 h-6" />}
          color="red"
          trend={trend}
        />
        <StatCard
          title="Média Diária"
          value={avgDaily.toLocaleString('pt-BR')}
          icon={<Calendar className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="Pico Diário"
          value={maxDay.toLocaleString('pt-BR')}
          icon={<TrendingUp className="w-6 h-6" />}
          color="amber"
        />
        <StatCard
          title="Estados Afetados"
          value={Object.keys(stateRanking).length}
          icon={<MapPin className="w-6 h-6" />}
          color="green"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Estado</label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Todos os estados</option>
              {uniqueStates.map(state => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Período</label>
            <select
              value={daysRange}
              onChange={(e) => setDaysRange(Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value={7}>Últimos 7 dias</option>
              <option value={15}>Últimos 15 dias</option>
              <option value={30}>Últimos 30 dias</option>
              <option value={60}>Últimos 60 dias</option>
              <option value={90}>Últimos 90 dias</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Evolução Diária dos Focos</h2>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={sortedDailyTotals}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="count"
              stroke="#ef4444"
              strokeWidth={2}
              name="Focos de incêndio"
              dot={{ fill: '#ef4444', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Ranking de Estados</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={stateData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={50} />
              <Tooltip />
              <Bar dataKey="value" fill="#ef4444" name="Total de focos" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Distribuição por Bioma</h2>
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={biomeData}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                outerRadius={120}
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

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
        </div>
      )}
    </div>
  );
}
