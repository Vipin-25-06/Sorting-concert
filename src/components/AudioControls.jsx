import { Music2, Volume2, VolumeX, Play } from 'lucide-react';
import { SOUND_PROFILES } from '../utils/audioEngine.js';

export function AudioControls({
  soundEnabled,
  onToggleSound,
  volume,
  onVolumeChange,
  concertMode,
  onToggleConcertMode,
  soundProfile,
  onProfileChange,
  onPreviewTone,
}) {
  return (
    <section
      aria-label="Concert Mode audio settings"
      className="rounded-xl border border-line bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Music2 className="h-4 w-4 text-accent-light" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Concert Mode · Audio Engine
          </h2>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            soundEnabled
              ? 'border-accent/60 bg-accent/20 text-accent-light'
              : 'border-line bg-surface text-text-secondary hover:text-text-primary'
          }`}
        >
          {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          {soundEnabled ? 'Audio Active' : 'Sound Off'}
        </button>
      </div>

      <div className="space-y-4">
        {/* Volume */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor="audio-volume" className="text-text-secondary">
              Master Volume
            </label>
            <span className="font-mono font-semibold text-accent-light">
              {Math.round(volume * 100)}%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="audio-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              className="studio-slider flex-1"
            />
            <button
              type="button"
              onClick={onPreviewTone}
              title="Play a test tone"
              className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-1 text-[11px] font-medium text-text-secondary transition-colors hover:border-zinc-600 hover:text-text-primary"
            >
              <Play className="h-3 w-3" />
              Test
            </button>
          </div>
        </div>

        {/* Concert Mode toggle */}
        <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface/60 px-3 py-2.5">
          <div>
            <div className="text-xs font-medium text-text-primary">Pentatonic Concert Mode</div>
            <div className="text-[11px] text-text-secondary">
              Snaps pitches to a musical scale with harmonic swap chords.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={concertMode}
            onClick={onToggleConcertMode}
            className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              concertMode ? 'border-accent bg-accent' : 'border-line bg-zinc-800'
            }`}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-text-primary transition-transform ${
                concertMode ? 'left-[22px]' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        {/* Sound profile selector */}
        <div>
          <span className="mb-1.5 block text-xs text-text-secondary">Sound Profile</span>
          <div className="grid grid-cols-3 gap-1.5">
            {SOUND_PROFILES.map((profile) => (
              <button
                key={profile.id}
                type="button"
                title={profile.description}
                onClick={() => onProfileChange(profile.id)}
                className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                  soundProfile === profile.id
                    ? 'border-accent bg-accent/20 text-accent-light'
                    : 'border-line bg-surface text-text-secondary hover:border-zinc-600 hover:text-text-primary'
                }`}
              >
                {profile.name}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-zinc-500">
          Synthesized live via the native Web Audio API using one reused{' '}
          <code className="font-mono text-zinc-400">AudioContext</code>. Pitch maps monotonically
          to element values; comparisons emit short pulses and swaps/writes play accented tones.
        </p>
      </div>
    </section>
  );
}
