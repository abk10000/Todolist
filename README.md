# VocalCoach Sales AI

## Setup
1. `npm install`
2. Create `.env.local`:
   - `OPENAI_API_KEY=`
   - `ELEVENLABS_API_KEY=`
   - `ELEVENLABS_WARM_VOICE_ID=`
   - `ELEVENLABS_NEUTRAL_VOICE_ID=`
3. `npm run dev`

## Architecture
- Next.js App Router + TypeScript + Tailwind.
- Shared `AudioInputManager` survives route changes and powers Mic Test + Session Room.
- Server-proxied routes:
  - `/api/chat` LLM buyer simulation
  - `/api/tts` neural TTS proxy (ElevenLabs)
  - `/api/stt/stream` streaming STT stub + status/errors
  - `/api/stt/upload` push-to-talk transcription fallback

## QA checklist
- Mic Test: permission, RMS meter, waveform freezes when silent, VAD state transitions.
- Session Room: same audio manager stream, live interim/final states, fallback PTT transcription.
- AI response appears in chat and TTS plays/unmutes/replays.
- Debug panel shows mic/STT/TTS diagnostics.
- Data model migration and seed scripts run on Supabase.

## Manual test script
1. Start app and open `/mic-test`; press Start Mic and speak.
2. Confirm waveform bars move only while speaking.
3. Open `/session`; verify waveform and RMS are already active from same stream.
4. Speak; if streaming STT unavailable, trigger Push-to-Talk and confirm message appears.
5. Confirm AI reply text and audio playback controls (mute/replay/voice).
