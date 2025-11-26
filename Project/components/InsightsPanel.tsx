'use client';

import React from 'react';
import { Insight } from '@/lib/types';
import { format } from 'date-fns';

interface InsightsPanelProps {
  insights: Insight[];
}

export default function InsightsPanel({ insights }: InsightsPanelProps) {
  const getSeverityIcon = (severity: Insight['severity']) => {
    switch (severity) {
      case 'critical':
        return '⚠️';
      case 'warning':
        return '⚡';
      case 'info':
        return 'ℹ️';
      default:
        return '•';
    }
  };

  return (
    <section aria-label="Auto-detected Insights">
      <h2
        style={{
          fontSize: '1.25rem',
          fontWeight: 'bold',
          marginBottom: '1rem',
          color: 'var(--color-text)',
        }}
      >
        Insights
      </h2>
      {insights.length === 0 ? (
        <div
          style={{
            padding: '1rem',
            backgroundColor: 'transparent',
            border: '1px solid var(--color-border)',
            borderRadius: 0,
            color: 'var(--color-text-secondary)',
            textAlign: 'center',
          }}
        >
          No insights detected in current window
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {insights.map((insight, index) => (
            <div
              key={index}
              style={{
                padding: '1rem',
                backgroundColor: 'transparent',
                border: '1px solid var(--color-border)',
                borderRadius: 0,
                boxShadow: 'none',
              }}
              role="alert"
              aria-label={`${insight.severity} insight: ${insight.title}`}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '0.5rem',
                }}
              >
                <span style={{ fontSize: '1.25rem' }}>
                  {getSeverityIcon(insight.severity)}
                </span>
                <h3
                  style={{
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: 'var(--color-text)',
                    margin: 0,
                  }}
                >
                  {insight.title}
                </h3>
              </div>
              <p
                style={{
                  fontSize: '0.875rem',
                  color: 'var(--color-text-secondary)',
                  margin: '0.25rem 0',
                }}
              >
                {insight.description}
              </p>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--color-text-secondary)',
                  marginTop: '0.5rem',
                }}
              >
                {format(new Date(insight.timestamp), 'PPpp')}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

