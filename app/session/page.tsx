'use client';
import { useEffect, useRef, useState } from 'react';
import { audioInputManager, AudioState } from '@/lib/audioInputManager';
import { Waveform } from '@/components/Waveform';
import { AudioDebugPanel } from '@/components/AudioDebugPanel';

type Msg = { speaker: 'user'|'ai'; text: string };
const init: AudioState = { permission: 'unknown', rms: 0, threshold: 0.02, vad: 'silent', speakingMs: 0, silentMs: 0, contextState: 'none' };

export default function SessionRoom() {
  const [state, setState] = useState(init);
  const [sttStatus, setSttStatus] = useState('Uninitialized');
  const [interim, setInterim] = useState('');
  const [finalText, setFinalText] = useState('');
  const [messages, setMessages] = useState<Msg[]>([]);
  const [chunkCount, setChunkCount] = useState(0);
  const [muted, setMuted] = useState(false);
  const [voice, setVoice] = useState('warm-calm');
  const [err, setErr] = useState('');
  const mediaRecorder = useRef<MediaRecorder>();
  const lastAI = useRef<Blob>();

  useEffect(() => audioInputManager.subscribe(setState), []);
  useEffect(() => { audioInputManager.init().then(startStreaming).catch(() => setErr('Mic permission denied')); }, []);
  useEffect(() => {
    if (finalText && state.vad === 'silent') sendUser(finalText);
  }, [finalText, state.vad]);

  const startStreaming = async () => {
    const stream = audioInputManager.getStream();
    if (!stream) return;
    setSttStatus('Initializing');
    mediaRecorder.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
    mediaRecorder.current.ondataavailable = async (e) => {
      setChunkCount((c) => c + 1);
      const res = await fetch('/api/stt/stream', { method: 'POST', body: e.data });
      const data = await res.json();
      setSttStatus(data.status);
      if (data.interim) setInterim(data.interim);
      if (data.final) { setInterim(''); setFinalText(data.final); }
      if (data.error) { setErr(data.error); setSttStatus('Error: fallback active'); }
    };
    mediaRecorder.current.start(1000);
    setSttStatus('Listening');
  };

  const sendUser = async (text: string) => {
    if (!text.trim()) return;
    setFinalText('');
    setMessages((m) => [...m, { speaker: 'user', text }]);
    const chat = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ text }) }).then(r => r.json());
    setMessages((m) => [...m, { speaker: 'ai', text: chat.reply }]);
    const tts = await fetch('/api/tts', { method: 'POST', body: JSON.stringify({ text: chat.reply, voice }) });
    const blob = await tts.blob();
    lastAI.current = blob;
    if (!muted) {
      try { await new Audio(URL.createObjectURL(blob)).play(); }
      catch { setErr('Enable sound to allow autoplay'); }
    }
  };

  const pushToTalk = async () => {
    const stream = audioInputManager.getStream(); if (!stream) return;
    const mr = new MediaRecorder(stream);
    const parts: Blob[] = [];
    mr.ondataavailable = (e) => parts.push(e.data);
    mr.start();
    setTimeout(async () => { mr.stop(); }, 6000);
    mr.onstop = async () => {
      const blob = new Blob(parts, { type: 'audio/webm' });
      const fd = new FormData(); fd.append('audio', blob, 'ptt.webm');
      const res = await fetch('/api/stt/upload', { method: 'POST', body: fd }).then(r => r.json());
      if (res.text) sendUser(res.text);
    };
  };

  return <div className="grid gap-4 lg:grid-cols-3">
    <div className="space-y-4 lg:col-span-2">
      <div className="card space-y-3"><h1 className="text-xl font-semibold">Session Room</h1><Waveform rms={state.rms} silent={state.vad === 'silent'} /><div>Interim: {interim || '-'}</div><div>Final: {finalText || '-'}</div>{err && <div className="text-amber-400">{err}</div>}<div className="flex gap-2"><button className="btn" onClick={pushToTalk}>Push-to-Talk fallback</button><button className="btn" onClick={() => setMuted((m) => !m)}>{muted?'Unmute':'Mute'}</button><button className="btn" onClick={() => lastAI.current && new Audio(URL.createObjectURL(lastAI.current)).play()}>Replay last AI</button><select className="input max-w-56" value={voice} onChange={e => setVoice(e.target.value)}><option value="warm-calm">Warm Calm</option><option value="neutral-professional">Neutral Professional</option></select></div></div>
      <div className="card h-[420px] overflow-auto space-y-2">{messages.map((m, i) => <div key={i}><b>{m.speaker}:</b> {m.text}</div>)}</div>
    </div>
    <AudioDebugPanel state={state} sttStatus={sttStatus} chunkCount={chunkCount} />
  </div>;
}
