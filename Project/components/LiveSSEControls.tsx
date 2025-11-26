'use client';

import React from 'react';
import SSEUrlSelector from './SSEUrlSelector';

type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

interface LiveSSEControlsProps {
  status: ConnectionStatus;
  isPaused: boolean;
  currentUrl: string;
  onPlay: () => void;
  onPause: () => void;
  onReconnect: () => void;
  onUrlChange: (url: string) => void;
}

const buttonStyle: React.CSSProperties = {
  padding: '0.5rem 1rem',
  border: '1px solid var(--color-border)',
  backgroundColor: 'transparent',
  color: 'var(--color-text)',
  cursor: 'pointer',
  fontWeight: 500,
  fontSize: '0.875rem',
  whiteSpace: 'nowrap',
};

export default function LiveSSEControls({
  status,
  isPaused,
  currentUrl,
  onPlay,
  onPause,
  onReconnect,
  onUrlChange,
}: LiveSSEControlsProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'connected':
        return '#222222';
      case 'connecting':
        return '#444444';
      case 'error':
        return '#000000';
      default:
        return '#777777';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'connected':
        return isPaused ? 'Paused' : 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'error':
        return 'Connection Error';
      default:
        return 'Disconnected';
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem',
        backgroundColor: 'transparent',
        border: '1px solid var(--color-border)',
        borderRadius: 0,
        marginBottom: '1rem',
      }}
      role="toolbar"
      aria-label="Live SSE stream controls"
    >
      {/* Left side - URL Selector */}
      <div
        style={{
          flex: '1 1 auto',
          minWidth: '200px',
        }}
      >
        <SSEUrlSelector currentUrl={currentUrl} onUrlChange={onUrlChange} />
      </div>

      {/* Right side - Status and Controls */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          alignItems: 'center',
          justifyContent: 'flex-end',
          flex: '0 0 auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <div
            style={{
              width: '12px',
              height: '12px',
              borderRadius: 0,
              backgroundColor: getStatusColor(),
              animation: status === 'connecting' ? 'pulse 2s infinite' : 'none',
              flexShrink: 0,
            }}
            aria-hidden="true"
          />
          <span
            style={{
              fontSize: '0.875rem',
              fontWeight: '500',
              color: 'var(--color-text-secondary)',
              whiteSpace: 'nowrap',
            }}
          >
            {getStatusText()}
          </span>
        </div>

        {/* Show pause/resume when connected (even if paused) */}
        {(status === 'connected' || (status === 'disconnected' && isPaused)) && (
          <>
            {isPaused ? (
              <button
                onClick={onPlay}
                style={buttonStyle}
                aria-label="Resume live stream"
              >
                ▶ Resume
              </button>
            ) : (
              <button
                onClick={onPause}
                style={buttonStyle}
                aria-label="Pause live stream"
              >
                ⏸ Pause
              </button>
            )}
          </>
        )}

        {/* Show reconnect only when truly disconnected (not paused) */}
        {(status === 'error' || (status === 'disconnected' && !isPaused)) && (
          <button
            onClick={onReconnect}
            style={buttonStyle}
            aria-label="Reconnect to SSE stream"
          >
            🔄 Reconnect
          </button>
        )}

        {status === 'error' && (
          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--color-text-secondary)',
              padding: '0.5rem',
              backgroundColor: 'transparent',
              borderRadius: 0,
              maxWidth: '400px',
              flex: '1 1 100%',
              marginTop: '0.5rem',
              border: '1px solid var(--color-border)',
            }}
            role="alert"
          >
            <strong>Server not running.</strong> Start the SSE server with:{' '}
            <code
              style={{
                backgroundColor: 'var(--color-bg-secondary)',
                padding: '2px 4px',
                borderRadius: 0,
              }}
            >
              node ../live_sse_server.js
            </code>
          </div>
        )}
      </div>
    </div>
  );
}

