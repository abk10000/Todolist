export default function Onboarding() {
  return <div className="card space-y-3"><h1 className="text-2xl font-semibold">Onboarding & Setup</h1><p>Set role, industry, goals, difficulty, voice, pace and objection focus. Persist to Supabase profile.</p><div className="grid md:grid-cols-2 gap-2"><input className="input" placeholder="Role (SDR/AE)" /><input className="input" placeholder="Industry" /><input className="input" placeholder="Goals" /><select className="input"><option>Easy</option><option>Medium</option><option>Hard</option></select></div></div>;
}
