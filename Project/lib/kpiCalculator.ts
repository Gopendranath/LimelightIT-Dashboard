import { DeviceData, KPIs } from './types';

export function calculateKPIs(
  data: DeviceData[],
  windowMinutes: number = 15
): KPIs {
  if (data.length === 0) {
    return {
      uptimePercent: 0,
      idlePercent: 0,
      offPercent: 0,
      averageKW: 0,
      energyKWh: 0,
      pfAverage: 0,
      throughputUnitsPerMin: 0,
      throughput60sRate: 0,
      phaseImbalancePercent: 0,
    };
  }

  // Sort data by timestamp
  const sortedData = [...data].sort(
    (a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime()
  );

  if (sortedData.length === 0) {
    return {
      uptimePercent: 0,
      idlePercent: 0,
      offPercent: 0,
      averageKW: 0,
      energyKWh: 0,
      pfAverage: 0,
      throughputUnitsPerMin: 0,
      throughput60sRate: 0,
      phaseImbalancePercent: 0,
    };
  }

  // Get the latest timestamp from data (not current time)
  const latestTimestamp = new Date(sortedData[sortedData.length - 1].ts);
  const windowStart = new Date(latestTimestamp.getTime() - windowMinutes * 60 * 1000);
  
  // Filter data within window based on data's own timestamps
  let windowData = sortedData.filter(
    (d) => new Date(d.ts) >= windowStart && new Date(d.ts) <= latestTimestamp
  );

  // If window is too small or no data in window, use all available data
  if (windowData.length === 0) {
    windowData = sortedData;
  }

  // Calculate state percentages (time-weighted)
  const stateDurations: Record<string, number> = { RUN: 0, IDLE: 0, OFF: 0 };
  const windowDataSorted = [...windowData].sort(
    (a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime()
  );

  // Calculate state durations (time-weighted)
  let totalStateDuration = 0;
  
  for (let i = 0; i < windowDataSorted.length - 1; i++) {
    const current = windowDataSorted[i];
    const next = windowDataSorted[i + 1];
    const duration =
      (new Date(next.ts).getTime() - new Date(current.ts).getTime()) / 1000; // seconds
    stateDurations[current.state] += duration;
    totalStateDuration += duration;
  }

  // For the last sample, use 1 second (assuming 1Hz stream)
  // This ensures percentages sum correctly
  if (windowDataSorted.length > 1) {
    const lastState = windowDataSorted[windowDataSorted.length - 1].state;
    stateDurations[lastState] += 1; // 1 second for 1Hz stream
    totalStateDuration += 1;
  } else if (windowDataSorted.length === 1) {
    // Single sample: assume 1 second duration
    stateDurations[windowDataSorted[0].state] = 1;
    totalStateDuration = 1;
  }

  // Use total state duration as the base for percentages
  const totalDuration = Math.max(totalStateDuration, 1); // seconds
  // Calculate percentages (should sum to 100%)
  const uptimePercent = totalDuration > 0 ? (stateDurations.RUN / totalDuration) * 100 : 0;
  const idlePercent = totalDuration > 0 ? (stateDurations.IDLE / totalDuration) * 100 : 0;
  const offPercent = totalDuration > 0 ? (stateDurations.OFF / totalDuration) * 100 : 0;

  // Average kW
  const averageKW =
    windowData.reduce((sum, d) => sum + d.kw, 0) / windowData.length;

  // Energy (kWh) - max - min of kwh_total
  const kwhValues = windowData.map((d) => d.kwh_total);
  const energyKWh = Math.max(...kwhValues) - Math.min(...kwhValues);

  // PF average (only RUN + IDLE samples)
  const runIdleSamples = windowData.filter(
    (d) => d.state === 'RUN' || d.state === 'IDLE'
  );
  const pfAverage =
    runIdleSamples.length > 0
      ? runIdleSamples.reduce((sum, d) => sum + d.pf, 0) / runIdleSamples.length
      : 0;

  // Throughput (units/min) - Δcount_total / window minutes
  const firstCount = windowDataSorted[0].count_total;
  const lastCount = windowDataSorted[windowDataSorted.length - 1].count_total;
  const actualWindowMinutes = totalDuration / 60;
  const throughputUnitsPerMin = actualWindowMinutes > 0 
    ? (lastCount - firstCount) / actualWindowMinutes 
    : 0;

  // 60s rolling rate - use last 60 seconds of data
  const last60sStart = new Date(latestTimestamp.getTime() - 60 * 1000);
  const last60sData = windowDataSorted.filter(
    (d) => new Date(d.ts) >= last60sStart && new Date(d.ts) <= latestTimestamp
  );
  const throughput60sRate =
    last60sData.length > 1
      ? (() => {
          const timeSpanSeconds = (new Date(last60sData[last60sData.length - 1].ts).getTime() - 
                                   new Date(last60sData[0].ts).getTime()) / 1000;
          const countDelta = last60sData[last60sData.length - 1].count_total - last60sData[0].count_total;
          return timeSpanSeconds > 0 ? (countDelta / timeSpanSeconds) * 60 : 0;
        })()
      : 0;

  // Phase imbalance % - (max - min) / avg × 100
  const phaseImbalances = windowData.map((d) => {
    const currents = [d.ir, d.iy, d.ib];
    const max = Math.max(...currents);
    const min = Math.min(...currents);
    const avg = currents.reduce((s, c) => s + c, 0) / 3;
    return avg > 0 ? ((max - min) / avg) * 100 : 0;
  });
  const phaseImbalancePercent =
    phaseImbalances.length > 0
      ? phaseImbalances.reduce((s, v) => s + v, 0) / phaseImbalances.length
      : 0;

  return {
    uptimePercent,
    idlePercent,
    offPercent,
    averageKW,
    energyKWh,
    pfAverage,
    throughputUnitsPerMin,
    throughput60sRate,
    phaseImbalancePercent,
  };
}

