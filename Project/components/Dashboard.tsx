'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { CSSProperties } from 'react';
import { DeviceData, DataSource, KPIs, Insight } from '@/lib/types';
import { SSEStreamClient } from '@/lib/streamClient';
import { ReplayClient } from '@/lib/replayClient';
import { calculateKPIs } from '@/lib/kpiCalculator';
import { detectInsights } from '@/lib/insights';
import { processDeviceData } from '@/lib/dataProcessor';
import KPICards from './KPICards';
import InsightsPanel from './InsightsPanel';
import GapDetector from './GapDetector';
import DataSourceSelector from './DataSourceSelector';
import ReplayControls from './ReplayControls';
import LiveSSEControls from './LiveSSEControls';
import ExportButton from './ExportButton';
import PowerChart from './PowerChart';
import PhaseCharts from './PhaseCharts';
import ThroughputChart from './ThroughputChart';

const DEFAULT_SSE_URL = 'http://localhost:8080/stream';

const createInitialKPIs = (): KPIs => ({
  uptimePercent: 0,
  idlePercent: 0,
  offPercent: 0,
  averageKW: 0,
  energyKWh: 0,
  pfAverage: 0,
  throughputUnitsPerMin: 0,
  throughput60sRate: 0,
  phaseImbalancePercent: 0,
});

const createInitialProgress = () => ({ current: 0, total: 0 });

const layoutStyles: {
  main: CSSProperties;
  header: CSSProperties;
  headerTitle: CSSProperties;
  headerActions: CSSProperties;
  section: CSSProperties;
  aside: CSSProperties;
} = {
  main: {
    padding: '2rem',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  header: {
    marginBottom: '2rem',
  },
  headerTitle: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: '0.5rem',
  },
  headerActions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  section: {
    marginBottom: '2rem',
  },
  aside: {
    marginTop: '2rem',
  },
};

export default function Dashboard() {
  const [data, setData] = useState<DeviceData[]>([]);
  const [dataSource, setDataSource] = useState<DataSource>('sse');
  const [kpis, setKPIs] = useState<KPIs>(createInitialKPIs);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isReplaying, setIsReplaying] = useState(false);
  const [isReplayComplete, setIsReplayComplete] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState(1);
  const [replayProgress, setReplayProgress] = useState(createInitialProgress);
  const [sseStatus, setSseStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [isSsePaused, setIsSsePaused] = useState(false);
  const lastDataReceivedTimeRef = useRef<number>(0);
  
  // Load saved URL from localStorage or use default
  const [sseUrl, setSseUrl] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sse_current_url');
      return saved || DEFAULT_SSE_URL;
    }
    return DEFAULT_SSE_URL;
  });

  const sseClientRef = useRef<SSEStreamClient | null>(null);
  const replayClientRef = useRef<ReplayClient | null>(null);
  const dataBufferRef = useRef<DeviceData[]>([]);
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isSseSource = dataSource === 'sse';
  const isReplaySource = dataSource === 'replay';

  const handleNewData = useCallback((newData: DeviceData) => {
    const processed = processDeviceData(newData);
    
    // Update last data reception time
    lastDataReceivedTimeRef.current = Date.now();
    
    // Add to buffer
    dataBufferRef.current.push(processed);
    
    // Keep buffer size manageable
    if (dataBufferRef.current.length > 2000) {
      dataBufferRef.current = dataBufferRef.current.slice(-2000);
    }

    // Throttle state updates - batch updates every 50ms
    if (!updateTimeoutRef.current) {
      updateTimeoutRef.current = setTimeout(() => {
        setData([...dataBufferRef.current]);
        updateTimeoutRef.current = null;
      }, 50);
    }
  }, []);

  const resetDashboardState = useCallback(() => {
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
      updateTimeoutRef.current = null;
    }

    dataBufferRef.current = [];
    setData([]);
    setInsights([]);
    setKPIs(createInitialKPIs());
    setIsReplaying(false);
    setIsReplayComplete(false);
    setReplayProgress(createInitialProgress());
    setIsSsePaused(false);
    setSseStatus('disconnected');
  }, []);

  const disconnectCurrentSource = useCallback(() => {
    if (isSseSource) {
      sseClientRef.current?.disconnect();
      sseClientRef.current = null;
      return;
    }

    replayClientRef.current?.pause();
    replayClientRef.current?.reset();
    replayClientRef.current = null;
  }, [isSseSource]);

  const handleSourceChange = useCallback((source: DataSource) => {
    disconnectCurrentSource();
    resetDashboardState();
    setDataSource(source);
  }, [disconnectCurrentSource, resetDashboardState]);

  // Initialize SSE client
  useEffect(() => {
    if (isSseSource) {
      // Disconnect existing client if URL changed
      if (sseClientRef.current) {
        sseClientRef.current.disconnect();
      }

      sseClientRef.current = new SSEStreamClient(
        sseUrl,
        handleNewData,
        () => {
          // Silently handle errors - status change callback will update UI
        },
        (status) => {
          setSseStatus(status);
        }
      );
      sseClientRef.current.connect();

      return () => {
        sseClientRef.current?.disconnect();
      };
    }

    setSseStatus('disconnected');
  }, [isSseSource, sseUrl, handleNewData]);

  // Initialize replay client
  useEffect(() => {
    if (isReplaySource) {
      replayClientRef.current = new ReplayClient(handleNewData, () => {
        setIsReplaying(false);
        setIsReplayComplete(true);
      });
      setIsReplayComplete(false);
    }
  }, [isReplaySource, handleNewData]);

  // Calculate KPIs and insights with throttling for performance
  useEffect(() => {
    if (data.length === 0) return;

    // Throttle calculations to avoid excessive re-renders at high speeds
    const timeoutId = setTimeout(() => {
      const calculatedKPIs = calculateKPIs(data, 15);
      setKPIs(calculatedKPIs);

      const detectedInsights = detectInsights(data);
      setInsights(detectedInsights);
    }, 100); // Update KPIs/insights every 100ms max

    return () => clearTimeout(timeoutId);
  }, [data]);

  // Update replay progress
  useEffect(() => {
    if (isReplaySource && replayClientRef.current) {
      const interval = setInterval(() => {
        setReplayProgress(replayClientRef.current!.getProgress());
        setIsReplaying(replayClientRef.current!.isPlayingState());
        setReplaySpeed(replayClientRef.current!.getSpeed());
      }, 100);

      return () => clearInterval(interval);
    }
  }, [isReplaySource]);

  const handleReplayPlay = useCallback(() => {
    setIsReplayComplete(false);
    replayClientRef.current?.play();
  }, []);

  const handleReplayPause = useCallback(() => {
    replayClientRef.current?.pause();
  }, []);

  const handleReplaySpeedChange = useCallback((speed: number) => {
    replayClientRef.current?.setSpeed(speed);
  }, []);

  const handleReplayReset = useCallback(() => {
    replayClientRef.current?.reset();
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
      updateTimeoutRef.current = null;
    }
    dataBufferRef.current = [];
    setData([]);
    setIsReplayComplete(false);
  }, []);

  const handleFileLoad = useCallback(async (file: File) => {
    const text = await file.text();
    replayClientRef.current?.loadJSONL(text);
    setData([]);
    setIsReplayComplete(false);
  }, []);

  const handleSsePlay = useCallback(() => {
    setIsSsePaused(false);
    sseClientRef.current?.resume();
  }, []);

  const handleSsePause = useCallback(() => {
    setIsSsePaused(true);
    sseClientRef.current?.pause();
  }, []);

  const handleSseReconnect = useCallback(() => {
    setIsSsePaused(false);
    sseClientRef.current?.disconnect();
    setTimeout(() => {
      sseClientRef.current?.connect();
    }, 100);
  }, []);

  const handleSseUrlChange = useCallback((url: string) => {
    setSseUrl(url);
    if (typeof window !== 'undefined') {
      localStorage.setItem('sse_current_url', url);
    }
    if (sseClientRef.current) {
      sseClientRef.current.disconnect();
    }
  }, []);

  return (
    <main id="main-content" style={layoutStyles.main}>
      <header style={layoutStyles.header}>
        <h1 style={layoutStyles.headerTitle}>
          Device Stream Dashboard
        </h1>
        <div style={layoutStyles.headerActions}>
          <DataSourceSelector source={dataSource} onSourceChange={handleSourceChange} />
          <ExportButton data={data} />
        </div>
        {isSseSource && (
          <LiveSSEControls
            status={sseStatus}
            isPaused={isSsePaused}
            currentUrl={sseUrl}
            onPlay={handleSsePlay}
            onPause={handleSsePause}
            onReconnect={handleSseReconnect}
            onUrlChange={handleSseUrlChange}
          />
        )}
        {isReplaySource && (
          <ReplayControls
            isPlaying={isReplaying}
            speed={replaySpeed}
            progress={replayProgress}
            isPlayDisabled={isReplayComplete}
            onPlay={handleReplayPlay}
            onPause={handleReplayPause}
            onSpeedChange={handleReplaySpeedChange}
            onReset={handleReplayReset}
            onFileLoad={handleFileLoad}
            data={data}
          />
        )}
      </header>

      <GapDetector 
        data={data} 
        dataSource={dataSource} 
        sseStatus={sseStatus}
        isSsePaused={isSsePaused}
        lastDataReceivedTime={lastDataReceivedTimeRef.current}
      />

      <article>
        <KPICards kpis={kpis} />
      </article>

      <section style={layoutStyles.section}>
        <PowerChart data={data} />
      </section>

      <section style={layoutStyles.section}>
        <PhaseCharts data={data} />
      </section>

      <section style={layoutStyles.section}>
        <ThroughputChart data={data} />
      </section>

      <aside style={layoutStyles.aside}>
        <InsightsPanel insights={insights} />
      </aside>
    </main>
  );
}

