import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Square,
  Volume2,
  VolumeX,
  Waves,
  Headphones,
  Ear,
  Activity,
  Sparkles,
  ShieldAlert,
  RotateCcw,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { ThemePalette, SupportedLang } from '../i18n/localeTheme';

interface ToneGeneratorToolProps {
  theme: ThemePalette;
  lang: SupportedLang;
}

type WaveKind = 'sine' | 'triangle' | 'square' | 'sawtooth';
type PanMode = 'left' | 'both' | 'right';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function freqToNearestNote(freq: number): { note: string; cents: number } {
  if (!Number.isFinite(freq) || freq <= 0) return { note: '--', cents: 0 };
  const midiFloat = 69 + 12 * Math.log2(freq / 440);
  const midi = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midi) * 100);
  const name = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return { note: `${name}${octave}`, cents };
}

function sliderToFreq(val: number): number {
  const minLog = Math.log10(20);
  const maxLog = Math.log10(20000);
  const freq = Math.pow(10, minLog + (val / 1000) * (maxLog - minLog));
  if (freq < 100) return Math.round(freq * 10) / 10;
  if (freq < 1000) return Math.round(freq * 10) / 10;
  return Math.round(freq);
}

function freqToSlider(freq: number): number {
  const clamped = Math.max(20, Math.min(20000, freq));
  const minLog = Math.log10(20);
  const maxLog = Math.log10(20000);
  return Math.round(((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 1000);
}

const QUICK_PRESETS = [
  { hz: 40, label: '40 Hz', tag: 'Sub-Bass' },
  { hz: 60, label: '60 Hz', tag: 'Hum / Bass' },
  { hz: 100, label: '100 Hz', tag: 'Woofer' },
  { hz: 165, label: '165 Hz', tag: 'Speaker Clear' },
  { hz: 256, label: '256 Hz', tag: 'Sci C4' },
  { hz: 432, label: '432 Hz', tag: 'Verdi A4' },
  { hz: 440, label: '440 Hz', tag: 'Concert A4' },
  { hz: 528, label: '528 Hz', tag: 'Solfeggio' },
  { hz: 1000, label: '1000 Hz', tag: '1 kHz Ref' },
  { hz: 4000, label: '4000 Hz', tag: 'Presence' },
  { hz: 10000, label: '10 kHz', tag: 'Treble' },
];

const HEARING_STEPS = [
  { hz: 8000, label: '8,000 Hz', ageHint: 'Baseline (All Ages)' },
  { hz: 10000, label: '10,000 Hz', ageHint: 'Typical Under 60' },
  { hz: 12000, label: '12,000 Hz', ageHint: 'Typical Under 50' },
  { hz: 14000, label: '14,000 Hz', ageHint: 'Typical Under 40' },
  { hz: 15000, label: '15,000 Hz', ageHint: 'Typical Under 30' },
  { hz: 16000, label: '16,000 Hz', ageHint: 'Typical Under 25' },
  { hz: 17400, label: '17,400 Hz', ageHint: 'Typical Under 20' },
];

export const ToneGeneratorTool: React.FC<ToneGeneratorToolProps> = ({ theme, lang }) => {
  const [frequency, setFrequency] = useState<number>(440);
  const [freqInput, setFreqInput] = useState<string>('440');
  const [waveform, setWaveform] = useState<WaveKind>('sine');
  const [volume, setVolume] = useState<number>(30); // 0..100
  const [panMode, setPanMode] = useState<PanMode>('both');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [sweepMode, setSweepMode] = useState<'none' | 'bass' | 'full'>('none');
  const [sweepProgress, setSweepProgress] = useState<number>(0);
  const [hearingResults, setHearingResults] = useState<Record<number, 'heard' | 'missed'>>({});
  const [activeHearingHz, setActiveHearingHz] = useState<number | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const pannerRef = useRef<StereoPannerNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const sweepRafRef = useRef<number | null>(null);

  const computeSafeGain = useCallback((volPct: number, hz: number, wave: WaveKind): number => {
    const base = (volPct / 100) * 0.45;
    const waveScale = wave === 'sine' ? 1.0 : wave === 'triangle' ? 0.9 : 0.45;
    // Gentle automatic ear-protection attenuation above 3.5 kHz
    const highFreqAtten = hz > 8000 ? 0.45 : hz > 3500 ? 0.65 : 1.0;
    return Math.max(0.0001, base * waveScale * highFreqAtten);
  }, []);

  const stopTone = useCallback(() => {
    if (sweepRafRef.current) {
      cancelAnimationFrame(sweepRafRef.current);
      sweepRafRef.current = null;
    }
    setSweepMode('none');
    setSweepProgress(0);
    setActiveHearingHz(null);

    if (gainRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      try {
        gainRef.current.gain.cancelScheduledValues(now);
        gainRef.current.gain.setTargetAtTime(0.0001, now, 0.015);
      } catch {
        // ignore
      }
    }
    const oldOsc = oscRef.current;
    oscRef.current = null;
    setTimeout(() => {
      try {
        oldOsc?.stop();
        oldOsc?.disconnect();
      } catch {
        // ignore
      }
    }, 65);
    setIsPlaying(false);
  }, []);

  const startTone = useCallback(
    (overrideHz?: number, overrideWave?: WaveKind, overridePan?: PanMode) => {
      const targetHz = Math.max(20, Math.min(20000, overrideHz ?? frequency));
      const targetWave = overrideWave ?? waveform;
      const targetPan = overridePan ?? panMode;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      if (oscRef.current) {
        const now = ctx.currentTime;
        oscRef.current.frequency.setTargetAtTime(targetHz, now, 0.015);
        oscRef.current.type = targetWave;
        if (gainRef.current) {
          gainRef.current.gain.setTargetAtTime(
            computeSafeGain(volume, targetHz, targetWave),
            now,
            0.02
          );
        }
        if (pannerRef.current) {
          pannerRef.current.pan.setTargetAtTime(
            targetPan === 'left' ? -1 : targetPan === 'right' ? 1 : 0,
            now,
            0.015
          );
        }
        setIsPlaying(true);
        return;
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const panner = ctx.createStereoPanner();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;

      osc.type = targetWave;
      osc.frequency.setValueAtTime(targetHz, ctx.currentTime);
      panner.pan.setValueAtTime(
        targetPan === 'left' ? -1 : targetPan === 'right' ? 1 : 0,
        ctx.currentTime
      );
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        computeSafeGain(volume, targetHz, targetWave),
        ctx.currentTime + 0.03
      );

      osc.connect(gain);
      gain.connect(panner);
      panner.connect(analyser);
      analyser.connect(ctx.destination);
      osc.start();

      oscRef.current = osc;
      gainRef.current = gain;
      pannerRef.current = panner;
      analyserRef.current = analyser;
      setIsPlaying(true);
    },
    [computeSafeGain, frequency, panMode, volume, waveform]
  );

  // Live update audio nodes on control change
  useEffect(() => {
    if (!isPlaying || !audioCtxRef.current || !oscRef.current) return;
    const now = audioCtxRef.current.currentTime;
    oscRef.current.frequency.setTargetAtTime(frequency, now, 0.015);
    oscRef.current.type = waveform;
    if (gainRef.current) {
      gainRef.current.gain.setTargetAtTime(
        computeSafeGain(volume, frequency, waveform),
        now,
        0.02
      );
    }
    if (pannerRef.current) {
      pannerRef.current.pan.setTargetAtTime(
        panMode === 'left' ? -1 : panMode === 'right' ? 1 : 0,
        now,
        0.015
      );
    }
  }, [frequency, waveform, volume, panMode, isPlaying, computeSafeGain]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (sweepRafRef.current) cancelAnimationFrame(sweepRafRef.current);
      try {
        oscRef.current?.stop();
        audioCtxRef.current?.close();
      } catch {
        // ignore
      }
    };
  }, []);

  // Oscilloscope canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Subtle studio grid
      ctx.strokeStyle = theme.isLight ? 'rgba(148, 163, 184, 0.22)' : 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const y = (h / 4) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let i = 1; i < 8; i++) {
        const x = (w / 8) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // Draw real analyser waveform when playing, or mathematical preview wave when idle
      ctx.beginPath();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = isPlaying ? '#0284c7' : theme.isLight ? '#94a3b8' : '#64748b';

      if (isPlaying && analyserRef.current) {
        const bufLen = analyserRef.current.fftSize;
        const data = new Uint8Array(bufLen);
        analyserRef.current.getByteTimeDomainData(data);
        const slice = w / (bufLen / 2);
        let x = 0;
        for (let i = 0; i < bufLen / 2; i++) {
          const v = (data[i] - 128) / 128;
          const y = h / 2 + v * (h * 0.42);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += slice;
        }
      } else {
        const cycles = Math.max(2, Math.min(10, Math.log2(frequency / 20) * 1.1));
        const amp = h * 0.26;
        for (let px = 0; px <= w; px += 2) {
          const t = (px / w) * cycles * Math.PI * 2 + phase;
          let s = Math.sin(t);
          if (waveform === 'square') s = Math.sin(t) >= 0 ? 0.85 : -0.85;
          else if (waveform === 'triangle') s = (2 / Math.PI) * Math.asin(Math.sin(t));
          else if (waveform === 'sawtooth') {
            const norm = ((t / (Math.PI * 2)) % 1 + 1) % 1;
            s = 2 * norm - 1;
          }
          const py = h / 2 - s * amp;
          if (px === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        phase += 0.025;
      }
      ctx.stroke();

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [frequency, isPlaying, theme.isLight, waveform]);

  const applyFrequency = useCallback((hz: number) => {
    const clamped = Math.max(20, Math.min(20000, Math.round(hz * 10) / 10));
    setFrequency(clamped);
    setFreqInput(String(clamped));
  }, []);

  const startSweep = useCallback(
    (mode: 'bass' | 'full') => {
      if (sweepRafRef.current) cancelAnimationFrame(sweepRafRef.current);
      const startHz = 20;
      const endHz = mode === 'bass' ? 200 : 20000;
      const durationMs = mode === 'bass' ? 8000 : 14000;

      setSweepMode(mode);
      setWaveform('sine');
      applyFrequency(startHz);
      startTone(startHz, 'sine', panMode);

      const t0 = performance.now();
      const step = (now: number) => {
        const pct = Math.min(1, (now - t0) / durationMs);
        const curHz = startHz * Math.pow(endHz / startHz, pct);
        const rounded = curHz < 1000 ? Math.round(curHz * 10) / 10 : Math.round(curHz);
        setFrequency(rounded);
        setFreqInput(String(rounded));
        setSweepProgress(Math.round(pct * 100));

        if (pct < 1) {
          sweepRafRef.current = requestAnimationFrame(step);
        } else {
          sweepRafRef.current = null;
          stopTone();
        }
      };
      sweepRafRef.current = requestAnimationFrame(step);
    },
    [applyFrequency, panMode, startTone, stopTone]
  );

  const playHearingCheck = useCallback(
    (hz: number) => {
      if (activeHearingHz === hz && isPlaying) {
        stopTone();
        return;
      }
      setActiveHearingHz(hz);
      setWaveform('sine');
      applyFrequency(hz);
      if (volume > 45) setVolume(35);
      startTone(hz, 'sine', 'both');
    },
    [activeHearingHz, applyFrequency, isPlaying, startTone, stopTone, volume]
  );

  const noteInfo = freqToNearestNote(frequency);
  const wavelengthCm = (34300 / frequency).toFixed(frequency > 1000 ? 1 : 0);

  const highestHeardHz = HEARING_STEPS.reduce<number | null>(
    (acc, step) => (hearingResults[step.hz] === 'heard' ? step.hz : acc),
    null
  );
  const highestHearingRow = HEARING_STEPS.find((s) => s.hz === highestHeardHz) || null;

  return (
    <div className="space-y-4">
      {/* Main Studio Daylight Console Card */}
      <div
        className="rounded-3xl border shadow-sm overflow-hidden"
        style={{
          backgroundColor: theme.bgCard,
          borderColor: theme.borderPrimary,
        }}
      >
        {/* Top Luminous Banner */}
        <div
          className="px-4 sm:px-6 py-4 border-b flex flex-wrap items-center justify-between gap-3"
          style={{
            background: theme.isLight
              ? 'linear-gradient(135deg, #f0f9ff 0%, #eff6ff 50%, #ecfdf5 100%)'
              : 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            borderColor: theme.borderPrimary,
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-sm">
              <Waves className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-extrabold" style={{ color: theme.textPrimary }}>
                {lang === 'zh'
                  ? '在线频率发生器 · 音箱/耳机与听力测试台'
                  : lang === 'ja'
                  ? 'オンライン周波数ジェネレーター・スピーカー＆聴力テスト'
                  : 'Precision Online Tone Generator & Speaker / Hearing Test'}
              </div>
              <div className="text-xs" style={{ color: theme.textSecondary }}>
                20 Hz – 20,000 Hz Web Audio Oscillator · Zero-Click Gain Envelope · Left/Right Stereo Check
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="px-2.5 py-1 rounded-full text-[11px] font-bold border"
              style={{
                backgroundColor: isPlaying ? '#0284c7' : theme.isLight ? '#ffffff' : '#0f172a',
                borderColor: isPlaying ? '#0284c7' : theme.borderPrimary,
                color: isPlaying ? '#ffffff' : theme.textSecondary,
              }}
            >
              {isPlaying ? '● OUTPUT ACTIVE' : '○ STANDBY'}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {/* Row 1: Big Frequency Readout + Live Oscilloscope + Play Button */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div
              className="lg:col-span-5 rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3"
              style={{
                backgroundColor: theme.isLight ? '#f8fafc' : '#0b1120',
                borderColor: theme.borderPrimary,
              }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1.5">
                  <input
                    id="tone-freq-input"
                    type="number"
                    min={20}
                    max={20000}
                    step={0.1}
                    value={freqInput}
                    aria-label="Frequency in Hertz"
                    onChange={(e) => {
                      setFreqInput(e.target.value);
                      const v = parseFloat(e.target.value);
                      if (Number.isFinite(v) && v >= 20 && v <= 20000) {
                        setFrequency(v);
                      }
                    }}
                    onBlur={() => setFreqInput(String(frequency))}
                    className="w-36 sm:w-44 text-3xl sm:text-4xl font-black font-mono tracking-tight bg-transparent border-b-2 border-sky-500/40 focus:border-sky-600 focus:outline-none"
                    style={{ color: theme.textPrimary }}
                  />
                  <span className="text-lg font-extrabold text-sky-600">Hz</span>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold text-emerald-600 font-mono">
                    {noteInfo.note}{' '}
                    <span className="opacity-75">
                      ({noteInfo.cents >= 0 ? `+${noteInfo.cents}` : noteInfo.cents}¢)
                    </span>
                  </div>
                  <div className="text-[11px]" style={{ color: theme.textSecondary }}>
                    λ ≈ {wavelengthCm} cm
                  </div>
                </div>
              </div>

              {/* Fine Pitch Stepper Buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: '÷2 Oct', action: () => applyFrequency(frequency / 2) },
                  { label: '-10 Hz', action: () => applyFrequency(frequency - 10) },
                  { label: '-1 Hz', action: () => applyFrequency(frequency - 1) },
                  { label: '+1 Hz', action: () => applyFrequency(frequency + 1) },
                  { label: '+10 Hz', action: () => applyFrequency(frequency + 10) },
                  { label: '×2 Oct', action: () => applyFrequency(frequency * 2) },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={btn.action}
                    className="px-2.5 py-1 rounded-lg border text-xs font-bold transition hover:border-sky-500"
                    style={{
                      backgroundColor: theme.bgCard,
                      borderColor: theme.borderPrimary,
                      color: theme.textPrimary,
                    }}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              {/* Primary Play / Stop Action */}
              <button
                id="tone-play-btn"
                type="button"
                onClick={() => (isPlaying ? stopTone() : startTone())}
                className="w-full py-3.5 px-5 rounded-2xl font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-sm transition-all cursor-pointer"
                style={{
                  backgroundColor: isPlaying ? '#ef4444' : '#0284c7',
                  color: '#ffffff',
                }}
              >
                {isPlaying ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    <span>{lang === 'zh' ? '停止发声' : 'Stop Tone'}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>{lang === 'zh' ? '播放纯音频率' : 'Play Tone'}</span>
                  </>
                )}
              </button>
            </div>

            {/* Oscilloscope Preview Canvas */}
            <div
              className="lg:col-span-7 rounded-2xl border p-3.5 flex flex-col gap-2"
              style={{
                backgroundColor: theme.isLight ? '#f8fafc' : '#0b1120',
                borderColor: theme.borderPrimary,
              }}
            >
              <div className="flex items-center justify-between text-xs font-bold" style={{ color: theme.textSecondary }}>
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-sky-600" />
                  Live Waveform Oscilloscope ({waveform.toUpperCase()})
                </span>
                <span className="font-mono">
                  Channel: {panMode === 'left' ? 'LEFT ONLY' : panMode === 'right' ? 'RIGHT ONLY' : 'STEREO L+R'}
                </span>
              </div>
              <canvas
                ref={canvasRef}
                width={640}
                height={150}
                className="w-full h-[136px] rounded-xl border"
                style={{
                  backgroundColor: theme.isLight ? '#ffffff' : '#070b14',
                  borderColor: theme.borderPrimary,
                }}
              />
            </div>
          </div>

          {/* Row 2: Logarithmic Frequency Slider */}
          <div
            className="rounded-2xl border p-4 space-y-2"
            style={{
              backgroundColor: theme.isLight ? '#ffffff' : '#0f172a',
              borderColor: theme.borderPrimary,
            }}
          >
            <div className="flex items-center justify-between text-xs font-bold">
              <span style={{ color: theme.textPrimary }}>Logarithmic Frequency Slider (20 Hz – 20 kHz)</span>
              <span className="font-mono text-sky-600">{frequency} Hz</span>
            </div>
            <input
              id="tone-freq-slider"
              type="range"
              min={0}
              max={1000}
              value={freqToSlider(frequency)}
              onChange={(e) => applyFrequency(sliderToFreq(Number(e.target.value)))}
              aria-label="Logarithmic frequency slider"
              className="w-full accent-sky-600 cursor-pointer h-2.5"
            />
            <div className="flex justify-between text-[11px] font-mono" style={{ color: theme.textSecondary }}>
              <span>20 Hz</span>
              <span>100 Hz</span>
              <span>440 Hz</span>
              <span>1 kHz</span>
              <span>5 kHz</span>
              <span>20 kHz</span>
            </div>
          </div>

          {/* Row 3: Waveform + Volume Safety + Stereo L/R Speaker Check */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Waveform selector */}
            <div
              className="rounded-2xl border p-3.5 space-y-2.5"
              style={{ backgroundColor: theme.isLight ? '#f8fafc' : '#0b1120', borderColor: theme.borderPrimary }}
            >
              <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: theme.textSecondary }}>
                1. Waveform
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['sine', 'triangle', 'square', 'sawtooth'] as WaveKind[]).map((w) => {
                  const active = waveform === w;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWaveform(w)}
                      className="py-2 px-2.5 rounded-xl border text-xs font-bold capitalize transition"
                      style={{
                        backgroundColor: active ? '#0284c7' : theme.bgCard,
                        borderColor: active ? '#0284c7' : theme.borderPrimary,
                        color: active ? '#ffffff' : theme.textPrimary,
                      }}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Volume + Hearing Safety */}
            <div
              className="rounded-2xl border p-3.5 space-y-2.5"
              style={{ backgroundColor: theme.isLight ? '#f8fafc' : '#0b1120', borderColor: theme.borderPrimary }}
            >
              <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider">
                <span style={{ color: theme.textSecondary }}>2. Volume Limiter</span>
                <span className={volume > 75 ? 'text-amber-600 font-mono' : 'text-sky-600 font-mono'}>
                  {volume}%
                </span>
              </div>
              <div className="flex items-center gap-2.5 pt-1">
                {volume === 0 ? (
                  <VolumeX className="w-4 h-4 shrink-0 text-slate-400" />
                ) : (
                  <Volume2 className="w-4 h-4 shrink-0 text-sky-600" />
                )}
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={volume}
                  aria-label="Output volume percentage"
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>
              <div className="text-[11px] flex items-center gap-1" style={{ color: volume > 75 ? '#d97706' : theme.textSecondary }}>
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {volume > 75
                    ? 'High level — lower headphone volume before testing >4 kHz.'
                    : 'Auto ear-protection reduces gain gently above 3.5 kHz.'}
                </span>
              </div>
            </div>

            {/* Stereo Balance Test */}
            <div
              className="rounded-2xl border p-3.5 space-y-2.5"
              style={{ backgroundColor: theme.isLight ? '#f8fafc' : '#0b1120', borderColor: theme.borderPrimary }}
            >
              <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5" style={{ color: theme.textSecondary }}>
                <Headphones className="w-3.5 h-3.5 text-sky-600" />
                3. Speaker L / R Check
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {([
                  { id: 'left', label: 'Left (L)' },
                  { id: 'both', label: 'Both' },
                  { id: 'right', label: 'Right (R)' },
                ] as { id: PanMode; label: string }[]).map((ch) => {
                  const active = panMode === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setPanMode(ch.id)}
                      className="py-2 px-2 rounded-xl border text-xs font-bold transition"
                      style={{
                        backgroundColor: active ? '#10b981' : theme.bgCard,
                        borderColor: active ? '#10b981' : theme.borderPrimary,
                        color: active ? '#ffffff' : theme.textPrimary,
                      }}
                    >
                      {ch.label}
                    </button>
                  );
                })}
              </div>
              <div className="text-[11px]" style={{ color: theme.textSecondary }}>
                Isolate left or right earcup to spot dead drivers or reversed wiring.
              </div>
            </div>
          </div>

          {/* Row 4: Quick Frequency Presets */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: theme.textSecondary }}>
              Quick Frequency Presets (One-Click Audio &amp; Instrument References)
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_PRESETS.map((p) => {
                const active = Math.abs(frequency - p.hz) < 0.2;
                return (
                  <button
                    key={p.hz}
                    type="button"
                    onClick={() => {
                      applyFrequency(p.hz);
                      if (!isPlaying) startTone(p.hz, waveform, panMode);
                    }}
                    className="px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5"
                    style={{
                      backgroundColor: active ? '#e0f2fe' : theme.bgCard,
                      borderColor: active ? '#0284c7' : theme.borderPrimary,
                      color: active ? '#0369a1' : theme.textPrimary,
                    }}
                  >
                    <span className="font-mono">{p.label}</span>
                    <span className="text-[10px] opacity-75 font-semibold">{p.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Module 2: Speaker Sweep + Age Hearing Frequency Test */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Speaker Frequency Sweep Card */}
        <div
          className="lg:col-span-5 rounded-3xl border p-5 space-y-4 shadow-sm"
          style={{ backgroundColor: theme.bgCard, borderColor: theme.borderPrimary }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold" style={{ color: theme.textPrimary }}>
                Speaker &amp; Subwoofer Sweep Test
              </h2>
              <p className="text-xs" style={{ color: theme.textSecondary }}>
                Auto-glide pure sine waves to catch rattling woofers or dead crossover bands
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              id="btn-sweep-bass"
              type="button"
              onClick={() => (sweepMode === 'bass' ? stopTone() : startSweep('bass'))}
              className="py-3 px-4 rounded-2xl border font-bold text-xs text-left transition"
              style={{
                backgroundColor: sweepMode === 'bass' ? '#059669' : theme.isLight ? '#ecfdf5' : '#064e3b',
                borderColor: '#10b981',
                color: sweepMode === 'bass' ? '#ffffff' : theme.isLight ? '#065f46' : '#a7f3d0',
              }}
            >
              <div className="font-extrabold">20 → 200 Hz Bass Sweep</div>
              <div className="opacity-80 mt-0.5">8s Subwoofer &amp; Desk Rattle Test</div>
            </button>

            <button
              id="btn-sweep-full"
              type="button"
              onClick={() => (sweepMode === 'full' ? stopTone() : startSweep('full'))}
              className="py-3 px-4 rounded-2xl border font-bold text-xs text-left transition"
              style={{
                backgroundColor: sweepMode === 'full' ? '#0284c7' : theme.isLight ? '#f0f9ff' : '#0c4a6e',
                borderColor: '#0ea5e9',
                color: sweepMode === 'full' ? '#ffffff' : theme.isLight ? '#075985' : '#bae6fd',
              }}
            >
              <div className="font-extrabold">20 Hz → 20 kHz Full Sweep</div>
              <div className="opacity-80 mt-0.5">14s Full-Range Driver Sweep</div>
            </button>
          </div>

          {sweepMode !== 'none' && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono font-bold text-sky-600">
                <span>Sweeping ({sweepMode === 'bass' ? '20–200 Hz' : '20 Hz–20 kHz'})</span>
                <span>{frequency} Hz ({sweepProgress}%)</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-sky-600 transition-all duration-75"
                  style={{ width: `${sweepProgress}%` }}
                />
              </div>
            </div>
          )}

          <ul className="text-xs space-y-1.5 list-disc pl-4" style={{ color: theme.textSecondary }}>
            <li><strong>20–60 Hz:</strong> Tests subwoofer port air noise and desk vibration.</li>
            <li><strong>165 Hz:</strong> Classic speaker-membrane vibration pulse for phone dust/water check.</li>
            <li><strong>1,000 Hz:</strong> Standard broadcast &amp; studio level calibration tone.</li>
          </ul>
        </div>

        {/* Hearing Frequency Test by Age */}
        <div
          className="lg:col-span-7 rounded-3xl border p-5 space-y-4 shadow-sm"
          style={{ backgroundColor: theme.bgCard, borderColor: theme.borderPrimary }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Ear className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold" style={{ color: theme.textPrimary }}>
                  Hearing Frequency Test by Age (8 kHz – 17.4 kHz)
                </h2>
                <p className="text-xs" style={{ color: theme.textSecondary }}>
                  Keep volume modest (~30%). Play each frequency and mark whether you hear a clean high pitch.
                </p>
              </div>
            </div>
            {Object.keys(hearingResults).length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setHearingResults({});
                  stopTone();
                }}
                className="px-2.5 py-1 rounded-lg border text-xs font-bold flex items-center gap-1"
                style={{ borderColor: theme.borderPrimary, color: theme.textSecondary }}
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {HEARING_STEPS.map((step) => {
              const status = hearingResults[step.hz];
              const playingThis = activeHearingHz === step.hz && isPlaying;
              return (
                <div
                  key={step.hz}
                  className="rounded-2xl border p-2.5 flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: playingThis
                      ? '#e0f2fe'
                      : theme.isLight
                      ? '#f8fafc'
                      : '#0b1120',
                    borderColor: playingThis ? '#0284c7' : theme.borderPrimary,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => playHearingCheck(step.hz)}
                    className="flex items-center gap-2 text-left min-w-0 cursor-pointer"
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: playingThis ? '#ef4444' : '#0284c7' }}
                    >
                      {playingThis ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold font-mono" style={{ color: theme.textPrimary }}>
                        {step.label}
                      </div>
                      <div className="text-[10px] truncate" style={{ color: theme.textSecondary }}>
                        {step.ageHint}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setHearingResults((prev) => ({ ...prev, [step.hz]: 'heard' }))}
                      aria-label={`Mark ${step.label} as heard`}
                      className="px-2 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-0.5"
                      style={{
                        backgroundColor: status === 'heard' ? '#10b981' : theme.bgCard,
                        borderColor: status === 'heard' ? '#10b981' : theme.borderPrimary,
                        color: status === 'heard' ? '#ffffff' : theme.textSecondary,
                      }}
                    >
                      <CheckCircle2 className="w-3 h-3" /> Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setHearingResults((prev) => ({ ...prev, [step.hz]: 'missed' }))}
                      aria-label={`Mark ${step.label} as not heard`}
                      className="px-2 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-0.5"
                      style={{
                        backgroundColor: status === 'missed' ? '#64748b' : theme.bgCard,
                        borderColor: status === 'missed' ? '#64748b' : theme.borderPrimary,
                        color: status === 'missed' ? '#ffffff' : theme.textSecondary,
                      }}
                    >
                      <XCircle className="w-3 h-3" /> No
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {highestHearingRow && (
            <div
              className="rounded-2xl border p-3 text-xs flex flex-wrap items-center justify-between gap-2"
              style={{
                backgroundColor: theme.isLight ? '#ecfdf5' : '#064e3b',
                borderColor: '#10b981',
                color: theme.isLight ? '#065f46' : '#d1fae5',
              }}
            >
              <span>
                <strong>Highest Marked Tone:</strong> {highestHearingRow.label} ({highestHearingRow.ageHint})
              </span>
              <span className="text-[11px] opacity-85">
                Informational self-check only (depends on headphones/speakers; not a medical audiogram).
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
