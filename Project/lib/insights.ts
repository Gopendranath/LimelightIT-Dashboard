import { DeviceData, Insight } from './types';

export function detectInsights(data: DeviceData[]): Insight[] {
  const insights: Insight[] = [];

  if (data.length === 0) {
    return insights;
  }

  const sortedData = [...data].sort(
    (a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime()
  );

  // 1. Idle > 30 min (or adjust threshold for 20min sample)
  const idleThreshold = 30 * 60 * 1000; // 30 minutes in ms
  const adjustedThreshold = Math.min(idleThreshold, (data.length * 1000) / 2); // Adjust for sample size

  let idleStart: Date | null = null;
  let lastState: string | null = null;

  for (const record of sortedData) {
    const currentTime = new Date(record.ts);
    
    if (record.state === 'IDLE' && lastState !== 'IDLE') {
      idleStart = currentTime;
    } else if (record.state !== 'IDLE' && lastState === 'IDLE' && idleStart) {
      const idleDuration = currentTime.getTime() - idleStart.getTime();
      if (idleDuration >= adjustedThreshold) {
        insights.push({
          type: 'idle_stretch',
          title: 'Extended Idle Period',
          description: `Machine was idle for ${Math.round(idleDuration / 60000)} minutes`,
          timestamp: idleStart.toISOString(),
          severity: 'warning',
          value: idleDuration / 60000,
        });
      }
      idleStart = null;
    }
    lastState = record.state;
  }

  // Check if still in idle at end
  if (idleStart && lastState === 'IDLE') {
    const lastTime = new Date(sortedData[sortedData.length - 1].ts);
    const idleDuration = lastTime.getTime() - idleStart.getTime();
    if (idleDuration >= adjustedThreshold) {
      insights.push({
        type: 'idle_stretch',
        title: 'Extended Idle Period',
        description: `Machine was idle for ${Math.round(idleDuration / 60000)} minutes`,
        timestamp: idleStart.toISOString(),
        severity: 'warning',
        value: idleDuration / 60000,
      });
    }
  }

  // 2. Peak 15-min demand
  const windowSize = 15 * 60 * 1000; // 15 minutes in ms
  let maxDemand = 0;
  let maxDemandTimestamp = '';

  for (let i = 0; i < sortedData.length; i++) {
    const windowStart = new Date(sortedData[i].ts);
    const windowEnd = new Date(windowStart.getTime() + windowSize);
    
    const windowData = sortedData.filter(
      (d) => new Date(d.ts) >= windowStart && new Date(d.ts) <= windowEnd
    );

    if (windowData.length > 0) {
      const avgKW = windowData.reduce((sum, d) => sum + d.kw, 0) / windowData.length;
      if (avgKW > maxDemand) {
        maxDemand = avgKW;
        maxDemandTimestamp = sortedData[i].ts;
      }
    }
  }

  if (maxDemand > 0) {
    insights.push({
      type: 'peak_demand',
      title: 'Peak 15-Minute Demand',
      description: `Maximum rolling 15-minute average: ${maxDemand.toFixed(2)} kW`,
      timestamp: maxDemandTimestamp,
      severity: 'info',
      value: maxDemand,
    });
  }

  // 3. Low PF window (pf < 0.8 for ≥ 5 min)
  const lowPFThreshold = 0.8;
  const lowPFDuration = 5 * 60 * 1000; // 5 minutes in ms

  let lowPFStart: Date | null = null;
  let lastPF: number | null = null;

  for (const record of sortedData) {
    const currentTime = new Date(record.ts);
    
    // Only check RUN and IDLE states
    if ((record.state === 'RUN' || record.state === 'IDLE') && record.pf < lowPFThreshold) {
      if (lowPFStart === null) {
        lowPFStart = currentTime;
      }
    } else if (lowPFStart !== null) {
      const lowPFDurationActual = currentTime.getTime() - lowPFStart.getTime();
      if (lowPFDurationActual >= lowPFDuration) {
        insights.push({
          type: 'low_pf',
          title: 'Low Power Factor Window',
          description: `Power factor below 0.8 for ${Math.round(lowPFDurationActual / 60000)} minutes`,
          timestamp: lowPFStart.toISOString(),
          severity: 'warning',
          value: lowPFDurationActual / 60000,
        });
      }
      lowPFStart = null;
    }
    lastPF = record.pf;
  }

  // Check if still in low PF at end
  if (lowPFStart !== null && lastPF !== null && lastPF < lowPFThreshold) {
    const lastTime = new Date(sortedData[sortedData.length - 1].ts);
    const lowPFDurationActual = lastTime.getTime() - lowPFStart.getTime();
    if (lowPFDurationActual >= lowPFDuration) {
      insights.push({
        type: 'low_pf',
        title: 'Low Power Factor Window',
        description: `Power factor below 0.8 for ${Math.round(lowPFDurationActual / 60000)} minutes`,
        timestamp: lowPFStart.toISOString(),
        severity: 'warning',
        value: lowPFDurationActual / 60000,
      });
    }
  }

  return insights.slice(0, 3); // Return top 3 insights
}

