'use client';

import React, { useMemo, memo } from 'react';
import { Bar } from 'react-chartjs-2';
import { DeviceData } from '@/lib/types';
import { defaultChartOptions } from '@/lib/chartConfig';
import { format } from 'date-fns';

interface ThroughputChartProps {
  data: DeviceData[];
}

function ThroughputChart({ data }: ThroughputChartProps) {
  const chartData = useMemo(() => {
    if (data.length === 0) {
      return { labels: [], datasets: [] };
    }

    const sortedData = [...data]
      .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime())
      .slice(-60); // Last 60 points (1 minute at 1Hz)

    // Calculate throughput per minute windows
    const windowSize = 10; // 10-second windows
    const throughputs: number[] = [];
    const labels: string[] = [];

    for (let i = windowSize; i < sortedData.length; i += windowSize) {
      const window = sortedData.slice(i - windowSize, i);
      if (window.length > 1) {
        const delta = window[window.length - 1].count_total - window[0].count_total;
        const timeDelta = (new Date(window[window.length - 1].ts).getTime() - new Date(window[0].ts).getTime()) / 1000 / 60; // minutes
        const throughput = timeDelta > 0 ? delta / timeDelta : 0;
        throughputs.push(throughput);
        labels.push(format(new Date(window[window.length - 1].ts), 'HH:mm:ss'));
      }
    }

    return {
      labels,
      datasets: [
        {
          label: 'Throughput (units/min)',
          data: throughputs,
          backgroundColor: 'rgba(59, 130, 246, 0.6)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1,
        },
      ],
    };
  }, [data]);

  const options = {
    ...defaultChartOptions,
    plugins: {
      ...defaultChartOptions.plugins,
      title: {
        display: true,
        text: 'Throughput (Units/Min)',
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
          text: 'Units/Min',
        },
        beginAtZero: true,
      },
    },
  };

  return (
    <div style={{ height: '200px', position: 'relative' }} role="img" aria-label="Throughput chart">
      <Bar data={chartData} options={options} />
    </div>
  );
}

export default memo(ThroughputChart);

