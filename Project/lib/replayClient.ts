import { DeviceData } from './types';

export class ReplayClient {
  private data: DeviceData[] = [];
  private currentIndex: number = 0;
  private intervalId: NodeJS.Timeout | null = null;
  private speed: number = 1;
  private isPlaying: boolean = false;
  private onDataCallback: (data: DeviceData) => void;
  private onCompleteCallback?: () => void;
  private batchBuffer: DeviceData[] = [];
  private batchTimeout: NodeJS.Timeout | null = null;
  private lastBatchTime: number = 0;

  constructor(
    onData: (data: DeviceData) => void,
    onComplete?: () => void
  ) {
    this.onDataCallback = onData;
    this.onCompleteCallback = onComplete;
  }

  loadJSONL(jsonlText: string): void {
    const lines = jsonlText.trim().split('\n');
    this.data = lines
      .map((line) => {
        try {
          return JSON.parse(line) as DeviceData;
        } catch (error) {
          console.error('Failed to parse JSONL line:', error);
          return null;
        }
      })
      .filter((item): item is DeviceData => item !== null)
      .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());
    
    this.currentIndex = 0;
  }

  play(): void {
    if (this.isPlaying || this.data.length === 0) {
      return;
    }

    this.isPlaying = true;
    this.lastBatchTime = Date.now();
    
    // For high speeds (>5x), use requestAnimationFrame for smoother performance
    if (this.speed > 5) {
      this.playWithRAF();
    } else {
      this.playWithInterval();
    }
  }

  private playWithInterval(): void {
    const interval = Math.max(16, 1000 / this.speed); // Minimum 16ms (60fps)

    this.intervalId = setInterval(() => {
      if (this.currentIndex >= this.data.length) {
        this.flushBatch();
        this.pause();
        this.onCompleteCallback?.();
        return;
      }

      this.addToBatch(this.data[this.currentIndex]);
      this.currentIndex++;
    }, interval);
  }

  private playWithRAF(): void {
    const targetInterval = 1000 / this.speed;
    let lastTime = performance.now();

    const frame = (currentTime: number) => {
      if (!this.isPlaying) return;

      if (this.currentIndex >= this.data.length) {
        this.flushBatch();
        this.pause();
        this.onCompleteCallback?.();
        return;
      }

      const elapsed = currentTime - lastTime;
      const recordsPerFrame = Math.max(1, Math.floor((elapsed / targetInterval) * this.speed));

      // Process multiple records per frame at high speeds
      for (let i = 0; i < recordsPerFrame && this.currentIndex < this.data.length; i++) {
        this.addToBatch(this.data[this.currentIndex]);
        this.currentIndex++;
      }

      lastTime = currentTime;
      requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  }

  private addToBatch(data: DeviceData): void {
    this.batchBuffer.push(data);
    
    // Flush batch every 50ms or when buffer reaches 50 items (whichever comes first)
    const now = Date.now();
    if (this.batchBuffer.length >= 50 || (now - this.lastBatchTime) >= 50) {
      this.flushBatch();
    } else if (!this.batchTimeout) {
      // Schedule a flush if we don't have one pending
      this.batchTimeout = setTimeout(() => {
        this.flushBatch();
      }, 50);
    }
  }

  private flushBatch(): void {
    if (this.batchBuffer.length === 0) return;

    // Send all batched data at once
    for (const data of this.batchBuffer) {
      this.onDataCallback(data);
    }

    this.batchBuffer = [];
    this.lastBatchTime = Date.now();
    
    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
      this.batchTimeout = null;
    }
  }

  pause(): void {
    this.isPlaying = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    // Flush any remaining batched data
    this.flushBatch();
  }

  setSpeed(speed: number): void {
    const oldSpeed = this.speed;
    this.speed = Math.max(0.1, Math.min(10, speed));
    if (this.isPlaying) {
      // Flush any pending batch before changing speed
      this.flushBatch();
      this.pause();
      // Small delay to ensure cleanup
      setTimeout(() => {
        this.play();
      }, 10);
    }
  }

  reset(): void {
    this.pause();
    this.currentIndex = 0;
  }

  getProgress(): { current: number; total: number } {
    return {
      current: this.currentIndex,
      total: this.data.length,
    };
  }

  isPlayingState(): boolean {
    return this.isPlaying;
  }

  getSpeed(): number {
    return this.speed;
  }
}

