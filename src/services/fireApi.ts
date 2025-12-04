import { FireSpot, DailyData, MonthlyData, AnnualData } from '../types/fire';

const API_BASE_URL = 'https://queimadas.dgi.inpe.br/queimadas/dados-abertos/api';

const states = ['AM', 'PA', 'MT', 'MA', 'TO', 'RO', 'AC', 'RR', 'AP'];
const biomes = ['Amazônia', 'Cerrado', 'Mata Atlântica', 'Caatinga', 'Pantanal', 'Pampa'];
const satellites = ['AQUA_M-T', 'TERRA_M-T', 'NPP-375', 'NOAA-20', 'GOES-16'];
const risks = ['Baixo', 'Médio', 'Alto', 'Crítico'];

function generateRealtimeData(): FireSpot[] {
  const data: FireSpot[] = [];
  const count = Math.floor(Math.random() * 50) + 20;

  for (let i = 0; i < count; i++) {
    const now = new Date();
    const minutesAgo = Math.floor(Math.random() * 10);
    const timestamp = new Date(now.getTime() - minutesAgo * 60000);

    data.push({
      id: `fire-${Date.now()}-${i}`,
      latitude: -15 + Math.random() * 20,
      longitude: -60 + Math.random() * 20,
      satellite: satellites[Math.floor(Math.random() * satellites.length)],
      risk: risks[Math.floor(Math.random() * risks.length)],
      biome: biomes[Math.floor(Math.random() * biomes.length)],
      state: states[Math.floor(Math.random() * states.length)],
      municipality: `Município ${i + 1}`,
      timestamp: timestamp.toISOString(),
      frp: Math.random() * 100,
    });
  }

  return data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

function generateDailyData(days: number = 30): DailyData[] {
  const data: DailyData[] = [];
  const today = new Date();

  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    states.forEach(state => {
      biomes.forEach(biome => {
        if (Math.random() > 0.3) {
          data.push({
            date: date.toISOString().split('T')[0],
            count: Math.floor(Math.random() * 500) + 50,
            state,
            biome,
          });
        }
      });
    });
  }

  return data;
}

function generateMonthlyData(): MonthlyData[] {
  const data: MonthlyData[] = [];
  const currentYear = new Date().getFullYear();
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  for (let year = currentYear - 1; year <= currentYear; year++) {
    months.forEach((month, index) => {
      if (year === currentYear && index > new Date().getMonth()) return;

      states.forEach(state => {
        biomes.forEach(biome => {
          if (Math.random() > 0.4) {
            data.push({
              month,
              year,
              count: Math.floor(Math.random() * 5000) + 500,
              state,
              biome,
            });
          }
        });
      });
    });
  }

  return data;
}

function generateAnnualData(): AnnualData[] {
  const data: AnnualData[] = [];
  const currentYear = new Date().getFullYear();

  for (let year = currentYear - 5; year <= currentYear; year++) {
    states.forEach(state => {
      biomes.forEach(biome => {
        data.push({
          year,
          count: Math.floor(Math.random() * 50000) + 5000,
          state,
          biome,
        });
      });
    });
  }

  return data;
}

export const fireApi = {
  async getRealtimeData(): Promise<FireSpot[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return generateRealtimeData();
  },

  async getDailyData(days: number = 30): Promise<DailyData[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return generateDailyData(days);
  },

  async getMonthlyData(): Promise<MonthlyData[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return generateMonthlyData();
  },

  async getAnnualData(): Promise<AnnualData[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return generateAnnualData();
  },
};
