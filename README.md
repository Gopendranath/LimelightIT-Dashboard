# Device Stream Dashboard

A real-time dashboard application for visualizing device stream data with KPIs, trends, and auto-detected insights. Built with Next.js, React, TypeScript, and Chart.js.

## Features

- **Real-time Data Visualization**: Connect to live SSE stream or replay JSONL files
- **8 Key Performance Indicators (KPIs)**:
  - Uptime %, Idle %, Off %
  - Average Power (kW)
  - Energy Consumption (kWh)
  - Power Factor Average
  - Throughput (units/min) with 60s rolling rate
  - Phase Imbalance %
- **Interactive Charts**:
  - Power consumption trend with state band (RUN/IDLE/OFF)
  - Phase currents (ir, iy, ib)
  - Phase voltages (vr, vy, vb)
  - Throughput sparkline
- **Auto-detected Insights**: 3 intelligent insights including idle periods, peak demand, and low power factor windows
- **Data Gap Detection**: Visual alert when no data received for >10 seconds
- **CSV Export**: Export visible window data to CSV
- **Accessibility**: WCAG AA compliant with semantic HTML, ARIA labels, keyboard navigation
- **Performance**: Optimized for Lighthouse score ≥90

## Prerequisites

- Node.js 20+ and npm/yarn
- For SSE mode: Node.js server running on `http://localhost:8080/stream`

## Installation

1. Navigate to the project directory:
```bash
cd Project
```

2. Install dependencies:
```bash
npm install
```

## Running the SSE Server

Before using the live SSE stream mode, start the provided server:

```bash
node ../live_sse_server.js
```

The server will start on `http://localhost:8080/stream` and stream data at 1 record per second.

## Running the Dashboard

1. Start the development server:
```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser

3. Choose your data source:
   - **Live SSE**: Connect to the running SSE server
   - **Replay**: Load and replay the `device_stream_20min.jsonl` file

## KPI Calculation Methods

All KPIs are computed over the currently visible window (default: 15 minutes).

### State Percentages (Uptime %, Idle %, Off %)
- **Method**: Time-weighted duration calculation
- **Formula**: `(sum of durations with state=X) ÷ (window duration) × 100`
- **Implementation**: Tracks state transitions and calculates time spent in each state

### Average Power (kW)
- **Method**: Arithmetic mean
- **Formula**: `mean(kw) over all samples in window`

### Energy Consumption (kWh)
- **Method**: Energy register difference
- **Formula**: `max(kwh_total) − min(kwh_total) in window`
- **Note**: Uses cumulative energy register, not sum of power values

### Power Factor Average
- **Method**: Arithmetic mean of RUN + IDLE samples only
- **Formula**: `mean(pf) where state ∈ {RUN, IDLE}`
- **Note**: OFF state samples are excluded from calculation

### Throughput (units/min)
- **Method**: Count difference over time
- **Formula**: `(Δcount_total) ÷ (window minutes)`
- **60s Rolling Rate**: `(counts in last 60s) × 60`

### Phase Imbalance %
- **Method**: Current imbalance calculation
- **Formula**: `(max(ir,iy,ib) − min(ir,iy,ib)) ÷ avg(ir,iy,ib) × 100`
- **Averaging**: Mean of imbalance percentages over the window

## Auto-Insights Detection

The dashboard automatically detects and displays 3 insights:

### 1. Extended Idle Period
- **Detection**: Contiguous IDLE state stretches ≥ 30 minutes
- **Adjustment**: For 20-minute samples, threshold is adjusted proportionally
- **Severity**: Warning
- **Display**: Duration and start timestamp

### 2. Peak 15-Minute Demand
- **Detection**: Rolling 15-minute average of kW
- **Method**: Sliding window calculation
- **Output**: Maximum value and timestamp
- **Severity**: Info

### 3. Low Power Factor Window
- **Detection**: Continuous span with `pf < 0.8` for ≥ 5 minutes
- **Scope**: Only RUN and IDLE states (OFF excluded)
- **Severity**: Warning
- **Display**: Duration and start timestamp

## Project Structure

```
Project/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Main page component
│   └── globals.css          # Global styles
├── components/
│   ├── Dashboard.tsx        # Main dashboard container
│   ├── KPICards.tsx         # KPI display cards
│   ├── InsightsPanel.tsx   # Insights display
│   ├── GapDetector.tsx      # Data gap detection
│   ├── DataSourceSelector.tsx # SSE/Replay toggle
│   ├── ReplayControls.tsx   # Replay controls
│   ├── ExportButton.tsx     # CSV export
│   ├── PowerChart.tsx       # Power & state chart
│   ├── PhaseCharts.tsx      # Phase current/voltage charts
│   └── ThroughputChart.tsx  # Throughput chart
├── lib/
│   ├── types.ts             # TypeScript type definitions
│   ├── streamClient.ts      # SSE client implementation
│   ├── replayClient.ts      # JSONL replay engine
│   ├── dataProcessor.ts     # Data processing utilities
│   ├── kpiCalculator.ts     # KPI calculation functions
│   ├── insights.ts          # Insights detection logic
│   └── chartConfig.ts       # Chart.js configuration
├── package.json
├── tsconfig.json
├── next.config.js
└── README.md
```

## Data Schema

The dashboard expects data in the following format (JSON Schema v2):

```typescript
{
  ts: string;              // ISO-8601 timestamp (Asia/Kolkata)
  machine_id: string;
  state: 'RUN' | 'IDLE' | 'OFF';
  mode: 'ACTIVE' | 'STANDBY' | 'MAINT';
  status: 'OK' | 'WARN' | 'FAULT';
  vr: number;              // Phase R voltage (V)
  vy: number;              // Phase Y voltage (V)
  vb: number;              // Phase B voltage (V)
  ir: number;              // Phase R current (A)
  iy: number;              // Phase Y current (A)
  ib: number;              // Phase B current (A)
  kw: number;              // Active power (kW)
  kwh_total: number;       // Cumulative energy (kWh)
  pf: number;              // Power factor (0-1)
  count_total: number;     // Cumulative unit count
  temp_c?: number;         // Controller temperature (°C)
  alarm_code?: string | null;
}
```

## Performance Optimizations

- **Data Limiting**: Keeps last 2000 records in memory
- **Chart Optimization**: Displays last 100 points for line charts
- **React.memo**: Chart components memoized to prevent unnecessary re-renders
- **useCallback**: Data handlers optimized with React hooks
- **Lazy Loading**: Charts load on demand

## Accessibility Features

- **Semantic HTML**: Proper use of `<main>`, `<section>`, `<article>`, `<aside>`
- **ARIA Labels**: All interactive elements have descriptive labels
- **Keyboard Navigation**: Full keyboard support for all controls
- **Color Contrast**: All text meets WCAG AA standards (≥4.5:1)
- **Skip Link**: Skip to main content link for screen readers
- **Alt Text**: Charts have descriptive aria-labels
- **Focus Indicators**: Clear focus outlines for keyboard navigation
- **Reduced Motion**: Respects `prefers-reduced-motion` media query

## Responsive Design

The dashboard is fully responsive and works on:
- Desktop (≥1024px)
- Tablet (768px - 1023px)
- Mobile (≤767px)

Grid layouts automatically adjust, and charts scale appropriately.

## Building for Production

```bash
npm run build
npm start
```

## Lighthouse Score Target

The application is optimized to achieve:
- **Performance**: ≥90
- **Accessibility**: ≥90
- **Best Practices**: ≥90
- **SEO**: ≥90

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

This project is created for the LimelightIT coding challenge.

## Notes

- The dashboard maintains a sliding window of data for performance
- KPI calculations update automatically as new data arrives
- Insights are recalculated when data changes
- CSV export includes all raw fields used in calculations
- Gap detection shows alert if no data received for >10 seconds

