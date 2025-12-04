import { useEffect, useState } from 'react';
import { TrendingUp, Flame, MapPin, Activity } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AnnualData } from '../types/fire';
import { fireApi } from '../services/fireApi';
import StatCard from '../components/StatCard';

export default function AnnualView() {
  const [data, setData] = useState<AnnualData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBiome, setSelectedBiome] = useState<string>('all');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fireApi.getAnnualData();
        setData(result);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredData = selectedBiome === 'all'
    ? data
    : data.filter(item => item.biome === selectedBiome);

  const yearlyTotals = filteredData.reduce((acc, item) => {
    const existing = acc.find(d => d.year === item.year);
    if (existing) {
      existing.count += item.count;
    } else {
      acc.push({ year: item.year, count: item.count });
    }
    return acc;
  }, [] as { year: number; count: number }[]);

  const sortedYearlyTotals = yearlyTotals.sort((a, b) => a.year - b.year);

  const biomeByYear = filteredData.reduce((acc, item) => {
    const key = item.year;
    if (!acc[key]) {
      acc[key] = {};
    }
    acc[key][item.biome] = (acc[key][item.biome] || 0) + item.count;
    return acc;
  }, {} as Record<number, Record<string, number>>);

  const biomeChartData = Object.entries(biomeByYear)
    .map(([year, biomes]) => ({
      year: Number(year),
      ...biomes,
    }))
    .sort((a, b) => a.year - b.year);

  const stateByYear = filteredData.reduce((acc, item) => {
    const key = item.year;
    if (!acc[key]) {
      acc[key] = {};
    }
    acc[key][item.state] = (acc[key][item.state] || 0) + item.count;
    return acc;
  }, {} as Record<number, Record<string, number>>);

  const currentYear = new Date().getFullYear();
  const currentYearData = filteredData.filter(item => item.year === currentYear);
  const previousYearData = filteredData.filter(item => item.year === currentYear - 1);

  const totalCurrent = currentYearData.reduce((sum, item) => sum + item.count, 0);
  const totalPrevious = previousYearData.reduce((sum, item) => sum + item.count, 0);
  const yearTrend = totalPrevious > 0
    ? Math.round(((totalCurrent - totalPrevious) / totalPrevious) * 100)
    : 0;

  const allYearsTotal = sortedYearlyTotals.reduce((sum, item) => sum + item.count, 0);
  const avgYearly = Math.round(allYearsTotal / (sortedYearlyTotals.length || 1));

  const peakYear = sortedYearlyTotals.length > 0
    ? sortedYearlyTotals.reduce((max, item) => item.count > max.count ? item : max)
    : { year: 0, count: 0 };

  const stateRanking = currentYearData.reduce((acc, item) => {
    acc[item.state] = (acc[item.state] || 0) + item.count;
    return acc;
  }, {} as Record<string, number>);

  const topStates = Object.entries(stateRanking)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10);

  const stateData = topStates.map(([name, value]) => ({ name, value }));

  const uniqueBiomes = Array.from(new Set(data.map(item => item.biome)));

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
        <h1 className="text-3xl font-bold text-gray-900">Análise Anual</h1>
        <p className="text-gray-600 mt-1">Tendências históricas e evolução ao longo dos anos</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title={`Total ${currentYear}`}
          value={totalCurrent.toLocaleString('pt-BR')}
          icon={<Flame className="w-6 h-6" />}
          color="red"
          trend={yearTrend}
        />
        <StatCard
          title="Média Anual"
          value={avgYearly.toLocaleString('pt-BR')}
          icon={<Activity className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="Ano Recorde"
          value={peakYear.count.toLocaleString('pt-BR')}
          icon={<TrendingUp className="w-6 h-6" />}
          color="amber"
          subtitle={`Ano ${peakYear.year}`}
        />
        <StatCard
          title="Estados Monitorados"
          value={Object.keys(stateRanking).length}
          icon={<MapPin className="w-6 h-6" />}
          color="green"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Bioma</label>
          <select
            value={selectedBiome}
            onChange={(e) => setSelectedBiome(e.target.value)}
            className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="all">Todos os biomas</option>
            {uniqueBiomes.map(biome => (
              <option key={biome} value={biome}>{biome}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Evolução Histórica de Focos</h2>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={sortedYearlyTotals}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#ef4444"
              fill="#fecaca"
              strokeWidth={2}
              name="Focos de incêndio"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Evolução por Bioma</h2>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={biomeChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Legend />
            {uniqueBiomes.map(biome => (
              <Line
                key={biome}
                type="monotone"
                dataKey={biome}
                stroke={BIOME_COLORS[biome] || '#6b7280'}
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Ranking de Estados em {currentYear}
        </h2>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Insights da Série Histórica</h2>
          <div className="space-y-4">
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <h3 className="font-semibold text-red-900 mb-2">Ano com Mais Focos</h3>
              <p className="text-3xl font-bold text-red-600">{peakYear.year}</p>
              <p className="text-sm text-red-700 mt-1">
                {peakYear.count.toLocaleString('pt-BR')} focos detectados
              </p>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">Média Histórica</h3>
              <p className="text-3xl font-bold text-blue-600">
                {avgYearly.toLocaleString('pt-BR')}
              </p>
              <p className="text-sm text-blue-700 mt-1">focos por ano</p>
            </div>

            <div className={`p-4 rounded-lg border ${yearTrend > 0 ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'}`}>
              <h3 className={`font-semibold mb-2 ${yearTrend > 0 ? 'text-orange-900' : 'text-green-900'}`}>
                Variação Anual
              </h3>
              <p className={`text-3xl font-bold ${yearTrend > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                {yearTrend > 0 ? '+' : ''}{yearTrend}%
              </p>
              <p className={`text-sm mt-1 ${yearTrend > 0 ? 'text-orange-700' : 'text-green-700'}`}>
                {currentYear} vs {currentYear - 1}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Análise de Tendência</h2>
          <div className="space-y-4">
            {sortedYearlyTotals.slice(-5).reverse().map((item, index) => {
              const isCurrentYear = item.year === currentYear;
              const percentOfPeak = peakYear.count > 0 ? (item.count / peakYear.count) * 100 : 0;

              return (
                <div key={item.year} className={isCurrentYear ? 'border-l-4 border-red-500 pl-4' : 'pl-4'}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`font-bold ${isCurrentYear ? 'text-red-600' : 'text-gray-900'}`}>
                      {item.year}
                    </span>
                    <span className={`text-lg font-semibold ${isCurrentYear ? 'text-red-600' : 'text-gray-700'}`}>
                      {item.count.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-500 ${
                        isCurrentYear ? 'bg-red-500' : 'bg-gray-400'
                      }`}
                      style={{ width: `${percentOfPeak}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {percentOfPeak.toFixed(1)}% do ano recorde
                  </p>
                </div>
              );
            })}
          </div>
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
