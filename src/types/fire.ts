export interface FireSpot {
  id: string;
  latitude: number;
  longitude: number;
  satellite: string;
  risk: string;
  biome: string;
  state: string;
  municipality: string;
  timestamp: string;
  frp?: number;
}

export interface DailyData {
  date: string;
  count: number;
  state: string;
  biome: string;
}

export interface MonthlyData {
  month: string;
  year: number;
  count: number;
  state: string;
  biome: string;
}

export interface AnnualData {
  year: number;
  count: number;
  state: string;
  biome: string;
}

export interface StatCard {
  title: string;
  value: string | number;
  icon: string;
  trend?: number;
  color: string;
}

export type ViewType = 'realtime' | 'daily' | 'monthly' | 'annual' | 'map';
