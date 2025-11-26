
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';

interface SSEUrlSelectorProps {
  currentUrl: string;
  onUrlChange: (url: string) => void;
}

const DEFAULT_URLS = [
  'http://localhost:8080/stream',
  'http://localhost:3001/stream',
  'http://localhost:5000/stream',
  'ws://localhost:8080/stream',
];

const STORAGE_KEY = 'sse_urls';
const CUSTOM_OPTION_VALUE = 'custom';

const loadSavedUrls = (): string[] => {
  if (typeof window === 'undefined') {
    return [];
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return [];
  }

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
};

const persistSavedUrls = (urls: string[]) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(urls));
};

const buttonBaseStyle: CSSProperties = {
  padding: '0.5rem 1rem',
  fontWeight: 500,
  fontSize: '0.875rem',
  border: '1px solid var(--color-border)',
  cursor: 'pointer',
  backgroundColor: 'transparent',
  color: 'var(--color-text)',
};

const styles: {
  root: CSSProperties;
  selectRow: CSSProperties;
  selectContainer: CSSProperties;
  label: CSSProperties;
  select: CSSProperties;
  customInputRow: CSSProperties;
  customInput: CSSProperties;
  confirmButton: CSSProperties;
  cancelButton: CSSProperties;
  savedUrlsWrapper: CSSProperties;
  savedUrlsLabel: CSSProperties;
  savedUrlChip: CSSProperties;
  removeChipButton: CSSProperties;
} = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    position: 'relative',
  },
  selectRow: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
    alignItems: 'center',
    position: 'relative',
  },
  selectContainer: {
    position: 'relative',
    display: 'inline-flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  label: {
    fontSize: '0.75rem',
    fontWeight: 500,
    color: 'var(--color-text-secondary)',
  },
  select: {
    padding: '0.5rem',
    border: '1px solid var(--color-border)',
    fontSize: '0.875rem',
    minWidth: '200px',
    maxWidth: '100%',
    backgroundColor: 'var(--color-bg)',
    cursor: 'pointer',
  },
  customInputRow: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
    flex: '1 1 auto',
    minWidth: '250px',
    maxWidth: '100%',
  },
  customInput: {
    flex: 1,
    padding: '0.5rem',
    border: '1px solid var(--color-border)',
    fontSize: '0.875rem',
  },
  confirmButton: {
    ...buttonBaseStyle,
    color: 'var(--color-text)',
  },
  cancelButton: {
    ...buttonBaseStyle,
    color: 'var(--color-text-secondary)',
  },
  savedUrlsWrapper: {
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: '0.25rem',
    minHeight: '20px',
  },
  savedUrlsLabel: {
    fontWeight: 500,
  },
  savedUrlChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '0.25rem 0.5rem',
    border: '1px solid var(--color-border)',
  },
  removeChipButton: {
    background: 'none',
    border: 'none',
    color: 'var(--color-text-secondary)',
    cursor: 'pointer',
    padding: 0,
    fontSize: '0.875rem',
    lineHeight: 1,
  },
};

export default function SSEUrlSelector({ currentUrl, onUrlChange }: SSEUrlSelectorProps) {
  const [customUrl, setCustomUrl] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [savedUrls, setSavedUrls] = useState<string[]>([]);

  // Load saved URLs from localStorage
  useEffect(() => {
    setSavedUrls(loadSavedUrls());
  }, []);

  const allUrls = useMemo(
    () => Array.from(new Set([...DEFAULT_URLS, ...savedUrls])),
    [savedUrls]
  );

  const handleUrlSelect = useCallback(
    (value: string) => {
      if (value === CUSTOM_OPTION_VALUE) {
        setShowCustomInput(true);
        setCustomUrl('');
        return;
      }

      setShowCustomInput(false);
      onUrlChange(value);
    },
    [onUrlChange]
  );

  const handleCustomUrlChange = useCallback((value: string) => {
    setCustomUrl(value);
  }, []);

  const handleCustomUrlCancel = useCallback(() => {
    setShowCustomInput(false);
    setCustomUrl('');
  }, []);

  const handleCustomUrlSubmit = useCallback(() => {
    const trimmed = customUrl.trim();

    if (!trimmed) {
      return;
    }

    onUrlChange(trimmed);

    setSavedUrls((previous) => {
      if (DEFAULT_URLS.includes(trimmed) || previous.includes(trimmed)) {
        return previous;
      }

      const updated = [...previous, trimmed];
      persistSavedUrls(updated);
      return updated;
    });

    setShowCustomInput(false);
    setCustomUrl('');
  }, [customUrl, onUrlChange]);

  const handleCustomInputKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleCustomUrlSubmit();
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        handleCustomUrlCancel();
      }
    },
    [handleCustomUrlCancel, handleCustomUrlSubmit]
  );

  const handleRemoveSavedUrl = useCallback(
    (url: string) => {
      setSavedUrls((previous) => {
        const updated = previous.filter((item) => item !== url);
        persistSavedUrls(updated);
        return updated;
      });

      if (currentUrl === url) {
        onUrlChange(DEFAULT_URLS[0]);
      }
    },
    [currentUrl, onUrlChange]
  );

  const savedUrlsExist = savedUrls.length > 0;

  return (
    <div style={styles.root}>
      <div style={styles.selectRow}>
        <div style={styles.selectContainer}>
          <label style={styles.label} htmlFor="sse-url-select">
            SSE Server URL
          </label>
          <select
            id="sse-url-select"
            value={showCustomInput ? CUSTOM_OPTION_VALUE : currentUrl}
            onChange={(event) => handleUrlSelect(event.target.value)}
            style={styles.select}
            aria-label="Select SSE server URL"
          >
            {allUrls.map((url) => (
              <option key={url} value={url}>
                {url}
              </option>
            ))}
            <option value={CUSTOM_OPTION_VALUE}>+ Custom URL...</option>
          </select>
        </div>

        {showCustomInput && (
          <div style={styles.customInputRow}>
            <input
              type="text"
              value={customUrl}
              onChange={(event) => handleCustomUrlChange(event.target.value)}
              placeholder="Enter SSE URL (e.g., http://localhost:8080/stream)"
              onKeyDown={handleCustomInputKeyDown}
              style={styles.customInput}
              aria-label="Custom SSE URL input"
              autoFocus
            />
            <button
              type="button"
              onClick={handleCustomUrlSubmit}
              style={styles.confirmButton}
              aria-label="Save custom URL"
            >
              ✓
            </button>
            <button
              type="button"
              onClick={handleCustomUrlCancel}
              style={styles.cancelButton}
              aria-label="Cancel custom URL"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {!showCustomInput && savedUrlsExist && (
        <div style={styles.savedUrlsWrapper}>
          <span style={styles.savedUrlsLabel}>Saved URLs:</span>
          {savedUrls.map((url) => (
            <span
              key={url}
              style={{
                ...styles.savedUrlChip,
                backgroundColor:
                  url === currentUrl ? 'var(--color-bg-secondary)' : 'transparent',
                border:
                  url === currentUrl
                    ? '1px solid var(--color-border)'
                    : styles.savedUrlChip.border,
              }}
            >
              <span>{url}</span>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handleRemoveSavedUrl(url);
                }}
                style={styles.removeChipButton}
                aria-label={`Remove saved URL: ${url}`}
                title="Remove"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

