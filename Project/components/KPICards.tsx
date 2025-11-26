'use client';

import React from 'react';
import { KPIs } from '@/lib/types';

interface KPICardsProps {
  kpis: KPIs;
}

export default function KPICards({ kpis }: KPICardsProps) {
  const kpiItems = [
    {
      label: 'Uptime %',
      value: `${kpis.uptimePercent.toFixed(1)}%`,
      color: '#22c55e',
    },
    {
      label: 'Idle %',
      value: `${kpis.idlePercent.toFixed(1)}%`,
      color: '#fbbf24',
    },
    {
      label: 'Off %',
      value: `${kpis.offPercent.toFixed(1)}%`,
      color: '#9ca3af',
    },
    {
      label: 'Avg Power',
      value: `${kpis.averageKW.toFixed(2)} kW`,
      color: '#3b82f6',
    },
    {
      label: 'Energy',
      value: `${kpis.energyKWh.toFixed(3)} kWh`,
      color: '#8b5cf6',
    },
    {
      label: 'PF Avg',
      value: kpis.pfAverage.toFixed(3),
      color: '#ec4899',
    },
    {
      label: 'Throughput',
      value: `${kpis.throughputUnitsPerMin.toFixed(1)} units/min`,
      color: '#06b6d4',
    },
    {
      label: 'Phase Imbalance',
      value: `${kpis.phaseImbalancePercent.toFixed(1)}%`,
      color: kpis.phaseImbalancePercent > 15 ? '#ef4444' : '#10b981',
    },
  ];

  return (
    <section aria-label="Key Performance Indicators">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem',
        }}
      >
        {kpiItems.map((item) => (
          <div
            key={item.label}
            style={{
              backgroundColor: 'transparent',
              border: '1px solid var(--color-border)',
              borderRadius: 0,
              padding: '1rem',
              boxShadow: 'none',
            }}
            role="region"
            aria-label={`${item.label}: ${item.value}`}
          >
            <div
              style={{
                fontSize: '0.875rem',
                color: 'var(--color-text-secondary)',
                marginBottom: '0.5rem',
                fontWeight: '500',
              }}
            >
              {item.label}
            </div>
            <div
              style={{
                fontSize: '1.5rem',
                fontWeight: 'bold',
                color: 'var(--color-text)',
              }}
            >
              {item.value}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          backgroundColor: 'transparent',
          padding: '0.75rem',
          borderRadius: 0,
          fontSize: '0.875rem',
          color: 'var(--color-text-secondary)',
          marginBottom: '1rem',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <strong>60s Rolling Rate:</strong> {kpis.throughput60sRate.toFixed(1)} units/min
      </div>
    </section>
  );
}

