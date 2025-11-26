'use client';

import React, { useMemo, memo } from 'react';
import { Line } from 'react-chartjs-2';
import { DeviceData } from '@/lib/types';
import { chartColors, defaultChartOptions } from '@/lib/chartConfig';
import { format } from 'date-fns';

interface PhaseChartsProps {
  data: DeviceData[];
}

function PhaseCharts({ data }: PhaseChartsProps) {
  const currentChartData = useMemo(() => {
    if (data.length === 0) {
      return { labels: [], datasets: [] };
    }

    const sortedData = [...data]
      .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime())
      .slice(-100);

    const labels = sortedData.map((d) =>
      format(new Date(d.ts), 'HH:mm:ss')
    );

    return {
      labels,
      datasets: [
        {
          label: 'Phase R (A)',
          data: sortedData.map((d) => d.ir),
          borderColor: chartColors.phaseR,
          backgroundColor: chartColors.phaseR + '20',
          fill: false,
          tension: 0.4,
          pointRadius: 0,
        },
        {
          label: 'Phase Y (A)',
          data: sortedData.map((d) => d.iy),
          borderColor: chartColors.phaseY,
          backgroundColor: chartColors.phaseY + '20',
          fill: false,
          tension: 0.4,
          pointRadius: 0,
        },
        {
          label: 'Phase B (A)',
          data: sortedData.map((d) => d.ib),
          borderColor: chartColors.phaseB,
          backgroundColor: chartColors.phaseB + '20',
          fill: false,
          tension: 0.4,
          pointRadius: 0,
        },
      ],
    };
  }, [data]);

  const voltageChartData = useMemo(() => {
    if (data.length === 0) {
      return { labels: [], datasets: [] };
    }

    const sortedData = [...data]
      .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime())
      .slice(-100);

    const labels = sortedData.map((d) =>
      format(new Date(d.ts), 'HH:mm:ss')
    );

    return {
      labels,
      datasets: [
        {
          label: 'Phase R (V)',
          data: sortedData.map((d) => d.vr),
          borderColor: chartColors.phaseR,
          backgroundColor: chartColors.phaseR + '20',
          fill: false,
          tension: 0.4,
          pointRadius: 0,
        },
        {
          label: 'Phase Y (V)',
          data: sortedData.map((d) => d.vy),
          borderColor: chartColors.phaseY,
          backgroundColor: chartColors.phaseY + '20',
          fill: false,
          tension: 0.4,
          pointRadius: 0,
        },
        {
          label: 'Phase B (V)',
          data: sortedData.map((d) => d.vb),
          borderColor: chartColors.phaseB,
          backgroundColor: chartColors.phaseB + '20',
          fill: false,
          tension: 0.4,
          pointRadius: 0,
        },
      ],
    };
  }, [data]);

  const currentOptions = {
    ...defaultChartOptions,
    plugins: {
      ...defaultChartOptions.plugins,
      title: {
        display: true,
        text: 'Phase Currents',
        font: {
          size: 14,
          weight: 'bold' as const,
        },
      },
    },
    scales: {
      ...defaultChartOptions.scales,
      y: {
        ...defaultChartOptions.scales.y,
        title: {
          display: true,
          text: 'Current (A)',
        },
      },
    },
  };

  const voltageOptions = {
    ...defaultChartOptions,
    plugins: {
      ...defaultChartOptions.plugins,
      title: {
        display: true,
        text: 'Phase Voltages',
        font: {
          size: 14,
          weight: 'bold' as const,
        },
      },
    },
    scales: {
      ...defaultChartOptions.scales,
      y: {
        ...defaultChartOptions.scales.y,
        title: {
          display: true,
          text: 'Voltage (V)',
        },
      },
    },
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1rem',
      }}
    >
      <div style={{ height: '250px', position: 'relative' }} role="img" aria-label="Phase currents chart">
        <Line data={currentChartData} options={currentOptions} />
      </div>
      <div style={{ height: '250px', position: 'relative' }} role="img" aria-label="Phase voltages chart">
        <Line data={voltageChartData} options={voltageOptions} />
      </div>
    </div>
  );
}

export default memo(PhaseCharts);

