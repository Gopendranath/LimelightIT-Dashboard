'use client';

import React from 'react';
import { DataSource } from '@/lib/types';

interface DataSourceSelectorProps {
  source: DataSource;
  onSourceChange: (source: DataSource) => void;
}

export default function DataSourceSelector({
  source,
  onSourceChange,
}: DataSourceSelectorProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '0.5rem',
        marginBottom: '1rem',
        alignItems: 'center',
      }}
      role="radiogroup"
      aria-label="Data source selection"
    >
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          cursor: 'pointer',
          padding: '0.5rem 1rem',
          border: '1px solid var(--color-border)',
          borderRadius: 0,
          backgroundColor: source === 'sse' ? 'var(--color-bg-secondary)' : 'transparent',
          color: 'var(--color-text)',
          fontWeight: source === 'sse' ? 600 : 400,
        }}
      >
        <input
          type="radio"
          name="dataSource"
          value="sse"
          checked={source === 'sse'}
          onChange={() => onSourceChange('sse')}
          aria-label="Use live SSE stream"
        />
        Live SSE
      </label>
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          cursor: 'pointer',
          padding: '0.5rem 1rem',
          border: '1px solid var(--color-border)',
          borderRadius: 0,
          backgroundColor: source === 'replay' ? 'var(--color-bg-secondary)' : 'transparent',
          color: 'var(--color-text)',
          fontWeight: source === 'replay' ? 600 : 400,
        }}
      >
        <input
          type="radio"
          name="dataSource"
          value="replay"
          checked={source === 'replay'}
          onChange={() => onSourceChange('replay')}
          aria-label="Use JSONL replay"
        />
        Replay
      </label>
    </div>
  );
}

