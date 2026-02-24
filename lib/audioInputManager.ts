'use client';

type Sub = (state: AudioState) => void;
export type AudioState = {
  permission: PermissionState | 'unknown';
  deviceId?: string;
  rms: number;
  threshold: number;
  vad: 'speaking' | 'silent';
  speakingMs: number;
  silentMs: number;
  contextState: AudioContextState | 'none';
};

class AudioInputManager {
  private subs = new Set<Sub>();
  private stream?: MediaStream;
  private ctx?: AudioContext;
  private analyser?: AnalyserNode;
  private raf?: number;
  private speakingMs = 0;
  private silentMs = 0;
  private state: AudioState = { permission: 'unknown', rms: 0, threshold: 0.02, vad: 'silent', speakingMs: 0, silentMs: 0, contextState: 'none' };

  subscribe(sub: Sub) { this.subs.add(sub); sub(this.state); return () => this.subs.delete(sub); }
  setSensitivity(v: 'low'|'med'|'high') { this.state.threshold = v === 'low' ? 0.035 : v === 'high' ? 0.012 : 0.02; this.emit(); }
  getStream() { return this.stream; }
  getState() { return this.state; }

  async init(deviceId?: string) {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: deviceId ? { deviceId } : true });
    this.state.permission = 'granted';
    this.state.deviceId = deviceId;
    this.ctx ??= new AudioContext();
    const source = this.ctx.createMediaStreamSource(this.stream);
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    source.connect(this.analyser);
    this.state.contextState = this.ctx.state;
    this.loop();
  }

  stop() { if (this.raf) cancelAnimationFrame(this.raf); this.stream?.getTracks().forEach(t => t.stop()); this.stream = undefined; }

  private loop() {
    if (!this.analyser) return;
    const data = new Float32Array(this.analyser.fftSize);
    let lastTs = performance.now();
    const tick = (ts: number) => {
      const delta = ts - lastTs;
      if (delta >= 50) {
        this.analyser!.getFloatTimeDomainData(data);
        let sum = 0;
        for (const s of data) sum += s * s;
        const rms = Math.sqrt(sum / data.length);
        this.state.rms = rms;
        if (rms > this.state.threshold) { this.speakingMs += delta; this.silentMs = 0; }
        else { this.silentMs += delta; this.speakingMs = 0; }
        if (this.speakingMs >= 150) this.state.vad = 'speaking';
        if (this.silentMs >= 600) this.state.vad = 'silent';
        this.state.speakingMs = this.speakingMs; this.state.silentMs = this.silentMs;
        this.emit();
        lastTs = ts;
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  private emit() { this.subs.forEach((s) => s({ ...this.state })); }
}

export const audioInputManager = new AudioInputManager();
