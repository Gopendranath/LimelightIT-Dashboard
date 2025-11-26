'use client';

import React, { useRef } from 'react';
import { DeviceData } from '@/lib/types';

interface ReplayControlsProps {
  isPlaying: boolean;
  speed: number;
  progress: { current: number; total: number };
  isPlayDisabled: boolean;
  onPlay: () => void;
  onPause: () => void;
  onSpeedChange: (speed: number) => void;
  onReset: () => void;
  onFileLoad: (file: File) => void;
  data: DeviceData[];
}

export default function ReplayControls({
  isPlaying,
  speed,
  progress,
  isPlayDisabled,
  onPlay,
  onPause,
  onSpeedChange,
  onReset,
  onFileLoad,
  data,
}: ReplayControlsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasReplayData = progress.total > 0 || data.length > 0;
  const isPlayButtonDisabled = (!isPlaying && isPlayDisabled) || !hasReplayData;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileLoad(file);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        alignItems: 'center',
        padding: '1rem',
        backgroundColor: 'transparent',
        border: '1px solid var(--color-border)',
        borderRadius: 0,
        marginBottom: '1rem',
      }}
      role="toolbar"
      aria-label="Replay controls"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".jsonl,.txt"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        aria-label="Load JSONL file"
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        style={{
          padding: '0.5rem 1rem',
          backgroundColor: 'transparent',
          color: 'var(--color-text)',
          border: '1px solid var(--color-border)',
          borderRadius: 0,
          cursor: 'pointer',
          fontWeight: 500,
        }}
        aria-label="Load JSONL file"
      >
        Load JSONL
      </button>
      <button
        onClick={isPlaying ? onPause : onPlay}
        disabled={isPlayButtonDisabled}
        style={{
          padding: '0.5rem 1rem',
          backgroundColor: 'transparent',
          color: 'var(--color-text)',
          border: '1px solid var(--color-border)',
          borderRadius: 0,
          cursor: isPlayButtonDisabled ? 'not-allowed' : 'pointer',
          opacity: isPlayButtonDisabled ? 0.5 : 1,
          fontWeight: 500,
        }}
        aria-label={isPlaying ? 'Pause replay' : 'Play replay'}
      >
        {isPlaying ? '⏸ Pause' : '▶ Play'}
      </button>
      <button
        onClick={onReset}
        style={{
          padding: '0.5rem 1rem',
          backgroundColor: 'transparent',
          color: 'var(--color-text)',
          border: '1px solid var(--color-border)',
          borderRadius: 0,
          cursor: 'pointer',
          fontWeight: 500,
        }}
        aria-label="Reset replay"
      >
        ↺ Reset
      </button>
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontWeight: 500,
          color: 'var(--color-text)',
        }}
      >
        Speed:
        <input
          type="number"
          min="0.1"
          max="10"
          step="0.1"
          value={speed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value) || 1)}
          style={{
            width: '60px',
            padding: '0.25rem',
            border: '1px solid var(--color-border)',
            borderRadius: 0,
          }}
          aria-label="Replay speed multiplier"
        />
        ×
      </label>
      <div
        style={{
          fontSize: '0.875rem',
          color: 'var(--color-text-secondary)',
        }}
        aria-live="polite"
      >
        {progress.current} / {progress.total} records
      </div>
    </div>
  );
}

