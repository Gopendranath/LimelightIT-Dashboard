export interface DeviceData {
  ts: string;
  machine_id: string;
  state: 'RUN' | 'IDLE' | 'OFF';
  mode: 'ACTIVE' | 'STANDBY' | 'MAINT';
  status: 'OK' | 'WARN' | 'FAULT';
  vr: number;
  vy: number;
  vb: number;
  ir: number;
  iy: number;
  ib: number;
  kw: number;
  kwh_total: number;
  pf: number;
  count_total: number;
  temp_c?: number;
  alarm_code?: string | null;
}

export interface KPIs {
  uptimePercent: number;
  idlePercent: number;
  offPercent: number;
  averageKW: number;
  energyKWh: number;
  pfAverage: number;
  throughputUnitsPerMin: number;
  throughput60sRate: number;
  phaseImbalancePercent: number;
}

export interface Insight {
  type: 'idle_stretch' | 'peak_demand' | 'low_pf' | 'phase_imbalance';
  title: string;
  description: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical';
  value?: number;
}

export type DataSource = 'sse' | 'replay';

