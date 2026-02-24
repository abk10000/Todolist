'use client';
import { useEffect, useState } from 'react';
import { audioInputManager, AudioState } from '@/lib/audioInputManager';
import { Waveform } from '@/components/Waveform';

const initial: AudioState = { permission: 'unknown', rms: 0, threshold: 0.02, vad: 'silent', speakingMs: 0, silentMs: 0, contextState: 'none' };

export default function MicTest() {
  const [state, setState] = useState(initial);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);

  useEffect(() => audioInputManager.subscribe(setState), []);
  useEffect(() => { navigator.mediaDevices.enumerateDevices().then(d => setDevices(d.filter(x => x.kind === 'audioinput'))); }, []);

  return <div className="space-y-4">
    <h1 className="text-2xl font-semibold">Mic Test</h1>
    <div className="card space-y-3">
      <div className="flex gap-2">
        <button className="btn" onClick={() => audioInputManager.init()}>Start Mic</button>
        <button className="btn" onClick={() => audioInputManager.stop()}>Stop Mic</button>
        <select className="input max-w-sm" onChange={(e) => audioInputManager.init(e.target.value)}><option>Choose device</option>{devices.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || d.deviceId}</option>)}</select>
      </div>
      <div>RMS: {state.rms.toFixed(4)}</div><div className="h-3 rounded bg-slate-700"><div className="h-3 rounded bg-emerald-400" style={{ width: `${Math.min(100, state.rms * 1000)}%` }} /></div>
      <div>VAD: <span className={state.vad==='speaking' ? 'text-emerald-400' : 'text-slate-400'}>{state.vad === 'speaking' ? 'Speaking' : 'Silent'}</span></div>
      <div className="flex gap-2"><button className="btn" onClick={() => audioInputManager.setSensitivity('low')}>Low</button><button className="btn" onClick={() => audioInputManager.setSensitivity('med')}>Med</button><button className="btn" onClick={() => audioInputManager.setSensitivity('high')}>High</button></div>
      <Waveform rms={state.rms} silent={state.vad === 'silent'} />
      <button className="btn" onClick={() => navigator.clipboard.writeText(JSON.stringify(state, null, 2))}>Copy diagnostics</button>
    </div>
  </div>;
}
