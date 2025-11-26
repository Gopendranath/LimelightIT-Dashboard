'use client';

import React, { useMemo, memo } from 'react';
import { Line } from 'react-chartjs-2';
import { DeviceData } from '@/lib/types';
import { chartColors, defaultChartOptions } from '@/lib/chartConfig';
import { format } from 'date-fns';

interface PowerChartProps {
  data: DeviceData[];
}

function PowerChart({ data }: PowerChartProps) {
  const chartData = useMemo(() => {
    if (data.length === 0) {
      return {
        labels: [],
        datasets: [],
      };
    }

    const sortedData = [...data]
      .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime())
      .slice(-100); // Last 100 points for performance

    const labels = sortedData.map((d) =>
      format(new Date(d.ts), 'HH:mm:ss')
    );
    const kwValues = sortedData.map((d) => d.kw);
    const states = sortedData.map((d) => d.state);

    // Create state band data
    const stateColors = sortedData.map((d) => {
      if (d.state === 'RUN') return chartColors.run;
      if (d.state === 'IDLE') return chartColors.idle;
      return chartColors.off;
    });

    return {
      labels,
      datasets: [
        {
          label: 'Power (kW)',
          data: kwValues,
          borderColor: chartColors.power,
          backgroundColor: chartColors.power + '20',
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 4,
        },
        {
          label: 'State',
          data: states.map((s, i) => {
            if (s === 'RUN') return kwValues[i] + 0.5;
            if (s === 'IDLE') return kwValues[i] + 0.3;
            return kwValues[i] + 0.1;
          }),
          borderColor: stateColors,
          backgroundColor: stateColors.map((c) => c.replace('0.8', '0.2')),
          fill: true,
          tension: 0,
          pointRadius: 0,
          pointHoverRadius: 0,
          borderWidth: 3,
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
        text: 'Power Consumption & State',
        font: {
          size: 16,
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
          text: 'Power (kW)',
        },
      },
    },
  };

  return (
    <div style={{ height: '300px', position: 'relative' }} role="img" aria-label="Power consumption and machine state chart">
      <Line data={chartData} options={options} />
    </div>
  );
}

export default memo(PowerChart);

