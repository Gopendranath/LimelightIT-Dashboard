import { DeviceData } from './types';

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export class SSEStreamClient {
  private eventSource: EventSource | null = null;
  private onDataCallback: (data: DeviceData) => void;
  private onErrorCallback?: (error: Error) => void;
  private onStatusChangeCallback?: (status: ConnectionStatus) => void;
  private url: string;
  private isPaused: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 3;
  private reconnectTimeout: NodeJS.Timeout | null = null;

  constructor(
    url: string,
    onData: (data: DeviceData) => void,
    onError?: (error: Error) => void,
    onStatusChange?: (status: ConnectionStatus) => void
  ) {
    this.url = url;
    this.onDataCallback = onData;
    this.onErrorCallback = onError;
    this.onStatusChangeCallback = onStatusChange;
  }

  connect(): void {
    if (this.eventSource && this.isConnected()) {
      return; // Already connected
    }

    if (this.eventSource) {
      this.disconnect();
    }

    this.isPaused = false;
    this.updateStatus('connecting');

    try {
      this.eventSource = new EventSource(this.url);

      this.eventSource.onopen = () => {
        this.reconnectAttempts = 0;
        this.updateStatus('connected');
      };

      this.eventSource.onmessage = (event) => {
        if (this.isPaused) return;
        
        try {
          const data: DeviceData = JSON.parse(event.data);
          this.onDataCallback(data);
        } catch (error) {
          // Silently handle parse errors - don't spam console
          this.onErrorCallback?.(new Error('Failed to parse SSE data'));
        }
      };

      this.eventSource.onerror = () => {
        const readyState = this.eventSource?.readyState;
        
        if (readyState === EventSource.CLOSED) {
          this.updateStatus('disconnected');
          // Attempt reconnection if not manually paused
          if (!this.isPaused && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            this.reconnectTimeout = setTimeout(() => {
              this.connect();
            }, 2000 * this.reconnectAttempts); // Exponential backoff
          } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            this.updateStatus('error');
          }
        } else if (readyState === EventSource.CONNECTING) {
          this.updateStatus('connecting');
        }
      };
    } catch (error) {
      this.updateStatus('error');
      this.onErrorCallback?.(error as Error);
    }
  }

  disconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    
    this.updateStatus('disconnected');
    this.reconnectAttempts = 0;
  }

  pause(): void {
    this.isPaused = true;
    // Don't change status to disconnected - keep it as connected but paused
    // The status callback will be updated by the component state
  }

  resume(): void {
    this.isPaused = false;
    if (this.eventSource && this.eventSource.readyState === EventSource.OPEN) {
      this.updateStatus('connected');
    } else {
      // Reconnect if not connected
      this.connect();
    }
  }

  isConnected(): boolean {
    return (
      !this.isPaused &&
      this.eventSource !== null &&
      this.eventSource.readyState === EventSource.OPEN
    );
  }

  getStatus(): ConnectionStatus {
    if (!this.eventSource) return 'disconnected';
    
    switch (this.eventSource.readyState) {
      case EventSource.CONNECTING:
        return 'connecting';
      case EventSource.OPEN:
        // Return connected even if paused - pause is handled separately
        return 'connected';
      case EventSource.CLOSED:
        return this.reconnectAttempts >= this.maxReconnectAttempts ? 'error' : 'disconnected';
      default:
        return 'disconnected';
    }
  }

  private updateStatus(status: ConnectionStatus): void {
    this.onStatusChangeCallback?.(status);
  }
}

