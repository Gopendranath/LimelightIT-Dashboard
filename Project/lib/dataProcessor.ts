import { DeviceData } from './types';

export function processDeviceData(data: DeviceData): DeviceData {
  // Validate and sanitize data
  return {
    ...data,
    kw: Math.max(0, data.kw),
    kwh_total: Math.max(0, data.kwh_total),
    pf: Math.max(0, Math.min(1, data.pf)),
    count_total: Math.max(0, data.count_total),
  };
}

export function getTimeWindow(
  data: DeviceData[],
  windowMinutes: number
): DeviceData[] {
  if (data.length === 0) {
    return [];
  }

  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMinutes * 60 * 1000);

  return data
    .filter((d) => {
      const timestamp = new Date(d.ts);
      return timestamp >= windowStart && timestamp <= now;
    })
    .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());
}

export function detectGap(data: DeviceData[], isLiveStream: boolean = false): boolean {
  // Only check for gaps in live streams
  if (!isLiveStream) {
    return false;
  }

  // Don't show gap if we've never received data (initial state)
  if (data.length === 0) {
    return false;
  }

  // Get the most recent data point
  const sortedData = [...data].sort(
    (a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime()
  );
  const lastTimestamp = new Date(sortedData[0].ts);
  const now = new Date();
  const gapSeconds = (now.getTime() - lastTimestamp.getTime()) / 1000;

  // Only show gap if it's been more than 10 seconds since last data
  // and we have received data before (data.length > 0 already checked)
  return gapSeconds > 10;
}

