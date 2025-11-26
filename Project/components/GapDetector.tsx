'use client';

import React, { useState, useEffect, useRef } from 'react';
import { DeviceData, DataSource } from '@/lib/types';

interface GapDetectorProps {
  data: DeviceData[];
  dataSource: DataSource;
  sseStatus?: 'connecting' | 'connected' | 'disconnected' | 'error';
  isSsePaused?: boolean;
  lastDataReceivedTime?: number;
}

export default function GapDetector({ 
  data, 
  dataSource, 
  sseStatus = 'disconnected',
  isSsePaused = false,
  lastDataReceivedTime = 0
}: GapDetectorProps) {
  const [hasGap, setHasGap] = useState(false);
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const prevLastDataTimeRef = useRef<number>(0);

  // Only check for gaps in live SSE streams that are connected and not paused
  const isLiveStream = dataSource === 'sse';
  const isConnected = sseStatus === 'connected';
  const shouldCheckGap = isLiveStream && isConnected && !isSsePaused;

  // Clear gap when new data arrives
  useEffect(() => {
    if (shouldCheckGap && lastDataReceivedTime > 0) {
      // Check if this is a new data reception (time changed)
      if (lastDataReceivedTime !== prevLastDataTimeRef.current) {
        prevLastDataTimeRef.current = lastDataReceivedTime;
        setHasGap(false); // Clear gap immediately when new data arrives
      }
    }
  }, [lastDataReceivedTime, shouldCheckGap]);

  // Check for gaps periodically
  useEffect(() => {
    if (!shouldCheckGap) {
      setHasGap(false);
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
        checkIntervalRef.current = null;
      }
      prevLastDataTimeRef.current = 0;
      return;
    }

    // Don't check if we haven't received any data yet
    if (lastDataReceivedTime === 0 || data.length === 0) {
      setHasGap(false);
      return;
    }

    // Check for gap every second
    checkIntervalRef.current = setInterval(() => {
      const now = Date.now();
      const timeSinceLastData = (now - lastDataReceivedTime) / 1000;
      
      // Show gap if more than 10 seconds since last data reception
      setHasGap(timeSinceLastData > 10);
    }, 1000);

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
        checkIntervalRef.current = null;
      }
    };
  }, [shouldCheckGap, lastDataReceivedTime, data.length]);

  if (!hasGap) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text)',
        padding: '0.75rem 1rem',
        border: '1px solid var(--color-border)',
        borderRadius: 0,
        zIndex: 1000,
        fontWeight: '600',
        fontSize: '0.875rem',
      }}
      role="alert"
      aria-live="assertive"
      aria-label="Data gap detected: No data received for more than 10 seconds"
    >
      ⚠️ No data &gt;10s
    </div>
  );
}

