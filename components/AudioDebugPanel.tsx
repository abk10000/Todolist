'use client';
import { AudioState } from '@/lib/audioInputManager';

export function AudioDebugPanel({ state, sttStatus, chunkCount }: { state: AudioState; sttStatus: string; chunkCount: number }) {
  return <div className="card text-xs space-y-1">
    <div>Permission: {state.permission}</div><div>Device: {state.deviceId ?? 'default'}</div><div>AudioContext: {state.contextState}</div>
    <div>RMS: {state.rms.toFixed(4)} / Threshold: {state.threshold.toFixed(3)}</div>
    <div>VAD: {state.vad} (speak {Math.round(state.speakingMs)}ms, silent {Math.round(state.silentMs)}ms)</div>
    <div>STT status: {sttStatus}</div><div>Chunks: {chunkCount}</div>
  </div>;
}
