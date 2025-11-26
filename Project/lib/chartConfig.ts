import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const chartColors = {
  run: 'rgba(34, 197, 94, 0.8)', // green
  idle: 'rgba(251, 191, 36, 0.8)', // yellow
  off: 'rgba(156, 163, 175, 0.8)', // gray
  power: 'rgba(59, 130, 246, 1)', // blue
  phaseR: 'rgba(239, 68, 68, 0.8)', // red
  phaseY: 'rgba(34, 197, 94, 0.8)', // green
  phaseB: 'rgba(59, 130, 246, 0.8)', // blue
  background: 'rgba(255, 255, 255, 0.1)',
};

export const defaultChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'top' as const,
    },
    tooltip: {
      mode: 'index' as const,
      intersect: false,
    },
  },
  scales: {
    x: {
      display: true,
      grid: {
        display: false,
      },
    },
    y: {
      display: true,
      grid: {
        color: 'rgba(0, 0, 0, 0.05)',
      },
    },
  },
};

