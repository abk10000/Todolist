'use client';
import { useState } from 'react';

export default function Landing() {
  const [loading, setLoading] = useState(false);

  const playDemo = async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/tts', { method: 'POST', body: JSON.stringify({ text: 'Welcome to VocalCoach. Ready for your first realistic objection handling session?', voice: 'warm-calm' }) });
      const blob = await r.blob();
      const audio = new Audio(URL.createObjectURL(blob));
      await audio.play();
    } finally { setLoading(false); }
  };

  return <div className="space-y-6">
    <section className="card">
      <h1 className="text-3xl font-bold">Train your sales team to thrive under pressure.</h1>
      <p className="mt-2 text-slate-300">Voice-driven buyer simulations with adaptive objections, debriefs, and measurable progress.</p>
      <div className="mt-4 flex gap-3"><button onClick={playDemo} className="btn">{loading ? 'Loading...' : 'Demo Voice Sample'}</button><a className="btn" href="/session">Start Training</a></div>
    </section>
    <section className="grid gap-3 md:grid-cols-3">
      <div className="card">How it works placeholder</div><div className="card">Testimonials placeholder</div><div className="card">Pricing placeholder</div>
    </section>
  </div>;
}
