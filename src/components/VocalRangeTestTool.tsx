import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Mic,
  MicOff,
  RotateCcw,
  Copy,
  Check,
  Volume2,
  Music2,
  Sparkles,
  ArrowDown,
  ArrowUp,
  Activity,
} from 'lucide-react';
import { PitchProcessor } from '../audio/pitchDetector';
import { ReferenceToneGenerator } from '../audio/toneGenerator';
import { getNoteInfo, midiToFrequency, frequencyToFloatMidi } from '../data/instruments';
import { ThemePalette, SupportedLang } from '../i18n/localeTheme';

interface VocalRangeTestToolProps {
  a4Hz: number;
  theme: ThemePalette;
  lang: SupportedLang;
}

type TestStage = 'low' | 'high' | 'result' | 'live-monitor';

interface VoiceTypeSpec {
  id: string;
  name: Record<SupportedLang, string>;
  lowMidi: number;
  highMidi: number;
  rangeLabel: string;
  desc: Record<SupportedLang, string>;
}

const VOICE_TYPES: VoiceTypeSpec[] = [
  {
    id: 'bass',
    name: { en: 'Bass', zh: '男低音 (Bass)', ja: 'バス (Bass)' },
    lowMidi: 40, // E2
    highMidi: 64, // E4
    rangeLabel: 'E2 – E4',
    desc: {
      en: 'Deep, rich chest resonance with commanding low notes.',
      zh: '低音浑厚沉稳，胸腔共鸣扎实，擅长低沉叙事曲风。',
      ja: '深く響く低音と重厚なチェストボイスが特徴です。',
    },
  },
  {
    id: 'baritone',
    name: { en: 'Baritone', zh: '男中音 (Baritone)', ja: 'バリトン (Baritone)' },
    lowMidi: 45, // A2
    highMidi: 69, // A4
    rangeLabel: 'A2 – A4',
    desc: {
      en: 'Warm, versatile middle-low male voice — the most common pop & rock range.',
      zh: '温暖厚实、驾驭面广，是流行与摇滚中最常见且极具魅力的男声声部。',
      ja: '温かみがあり表現力豊かな最も多い男性声域です。',
    },
  },
  {
    id: 'tenor',
    name: { en: 'Tenor', zh: '男高音 (Tenor)', ja: 'テノール (Tenor)' },
    lowMidi: 48, // C3
    highMidi: 72, // C5
    rangeLabel: 'C3 – C5',
    desc: {
      en: 'Bright, penetrating upper-register projection ideal for lead pop & soaring choruses.',
      zh: '中高音明亮有穿透力，非常适合现代流行主唱与高亢副歌。',
      ja: '明るく抜けの良い高音域が魅力のリードボーカル向き声域です。',
    },
  },
  {
    id: 'alto',
    name: { en: 'Alto / Contralto', zh: '女低音 / 中低音 (Alto)', ja: 'アルト (Alto)' },
    lowMidi: 53, // F3
    highMidi: 77, // F5
    rangeLabel: 'F3 – F5',
    desc: {
      en: 'Smoky, grounded, soulful lower female voice with strong emotional warmth.',
      zh: '音色醇厚带有磁性与灵魂感，中低音区极具辨识度和情绪张力。',
      ja: '落ち着きと深みのあるソウルフルな低めの女性声域です。',
    },
  },
  {
    id: 'mezzo',
    name: { en: 'Mezzo-Soprano', zh: '女中音 (Mezzo-Soprano)', ja: 'メゾソプラノ' },
    lowMidi: 57, // A3
    highMidi: 81, // A5
    rangeLabel: 'A3 – A5',
    desc: {
      en: 'Balanced, expressive contemporary range spanning warm lows to powerful belts.',
      zh: '中音饱满、高音有爆发力，几乎通吃绝大多数现代流行女声曲目。',
      ja: '豊かな中音と力強いベルト高音を併せ持つ万能な女性声域です。',
    },
  },
  {
    id: 'soprano',
    name: { en: 'Soprano', zh: '女高音 (Soprano)', ja: 'ソプラノ (Soprano)' },
    lowMidi: 60, // C4
    highMidi: 84, // C6
    rangeLabel: 'C4 – C6',
    desc: {
      en: 'Crystal-clear, agile upper register capable of effortless head voice & high notes.',
      zh: '高音清亮通透、头声轻盈灵活，能轻松驾驭高音阶华彩段落。',
      ja: '澄んだ高音と軽やかなヘッドボイスが際立つ最高声域です。',
    },
  },
];

interface FamousSinger {
  name: string;
  lowMidi: number;
  highMidi: number;
  rangeLabel: string;
  voiceType: string;
}

const FAMOUS_SINGERS: FamousSinger[] = [
  { name: 'Johnny Cash', lowMidi: 40, highMidi: 64, rangeLabel: 'E2 – E4', voiceType: 'Bass-Baritone' },
  { name: 'Frank Sinatra', lowMidi: 41, highMidi: 67, rangeLabel: 'F2 – G4', voiceType: 'Baritone' },
  { name: 'Ed Sheeran', lowMidi: 43, highMidi: 71, rangeLabel: 'G2 – B4', voiceType: 'Baritone-Tenor' },
  { name: 'John Legend', lowMidi: 43, highMidi: 72, rangeLabel: 'G2 – C5', voiceType: 'Baritone-Tenor' },
  { name: 'Bruno Mars', lowMidi: 48, highMidi: 74, rangeLabel: 'C3 – D5', voiceType: 'Tenor' },
  { name: 'The Weeknd', lowMidi: 47, highMidi: 77, rangeLabel: 'B2 – F5', voiceType: 'High Tenor' },
  { name: 'Freddie Mercury', lowMidi: 41, highMidi: 89, rangeLabel: 'F2 – F6', voiceType: '4-Octave Baritone' },
  { name: 'Billie Eilish', lowMidi: 50, highMidi: 76, rangeLabel: 'D3 – E5', voiceType: 'Alto / Mezzo' },
  { name: 'Taylor Swift', lowMidi: 50, highMidi: 78, rangeLabel: 'D3 – F#5', voiceType: 'Mezzo-Soprano' },
  { name: 'Adele', lowMidi: 48, highMidi: 83, rangeLabel: 'C3 – B5', voiceType: 'Mezzo-Soprano' },
  { name: 'Lady Gaga', lowMidi: 48, highMidi: 83, rangeLabel: 'C3 – B5', voiceType: 'Mezzo-Soprano' },
  { name: 'Beyoncé', lowMidi: 47, highMidi: 88, rangeLabel: 'B2 – E6', voiceType: 'Mezzo-Soprano' },
  { name: 'Whitney Houston', lowMidi: 48, highMidi: 84, rangeLabel: 'C3 – C6', voiceType: 'Soprano / Mezzo' },
  { name: 'Ariana Grande', lowMidi: 50, highMidi: 91, rangeLabel: 'D3 – G6', voiceType: 'Light Lyric Soprano' },
];

const BLACK_KEY_OFFSETS = new Set([1, 3, 6, 8, 10]);

// Piano display from C2 (36) to C6 (84) = 49 keys (4 full octaves, covers 99% of human singing!)
const PIANO_START_MIDI = 36;
const PIANO_END_MIDI = 84;

function classifyVoiceType(lowMidi: number, highMidi: number): VoiceTypeSpec {
  const userMid = (lowMidi + highMidi) / 2;
  let best = VOICE_TYPES[1];
  let bestScore = -Infinity;

  for (const vt of VOICE_TYPES) {
    const overlapLow = Math.max(lowMidi, vt.lowMidi);
    const overlapHigh = Math.min(highMidi, vt.highMidi);
    const overlap = Math.max(0, overlapHigh - overlapLow);
    const vtMid = (vt.lowMidi + vt.highMidi) / 2;
    const distPenalty = Math.abs(userMid - vtMid) * 0.9;
    const score = overlap - distPenalty;
    if (score > bestScore) {
      bestScore = score;
      best = vt;
    }
  }
  return best;
}

export const VocalRangeTestTool: React.FC<VocalRangeTestToolProps> = ({
  a4Hz,
  theme,
  lang,
}) => {
  const [stage, setStage] = useState<TestStage>('low');
  const [isMicOn, setIsMicOn] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  // Live voice readout
  const [liveFreq, setLiveFreq] = useState<number | null>(null);
  const [liveMidi, setLiveMidi] = useState<number | null>(null);
  const [liveCents, setLiveCents] = useState<number>(0);
  const [holdProgress, setHoldProgress] = useState<number>(0);
  const [pitchHistory, setPitchHistory] = useState<number[]>([]);

  // Captured boundaries (MIDI)
  const [lowMidi, setLowMidi] = useState<number | null>(null);
  const [highMidi, setHighMidi] = useState<number | null>(null);
  const [manualAssignMode, setManualAssignMode] = useState<'low' | 'high' | 'listen'>('low');
  const [copied, setCopied] = useState(false);

  // Audio refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const processorRef = useRef(new PitchProcessor());
  const toneGenRef = useRef(new ReferenceToneGenerator());

  // Stability hold tracker
  const stableRef = useRef<{ midi: number | null; frames: number }>({ midi: null, frames: 0 });
  const stageRef = useRef<TestStage>(stage);
  const lowMidiRef = useRef<number | null>(lowMidi);
  const highMidiRef = useRef<number | null>(highMidi);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);
  useEffect(() => {
    lowMidiRef.current = lowMidi;
  }, [lowMidi]);
  useEffect(() => {
    highMidiRef.current = highMidi;
  }, [highMidi]);

  const stopMic = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsMicOn(false);
    setLiveFreq(null);
    setLiveMidi(null);
    setHoldProgress(0);
    stableRef.current = { midi: null, frames: 0 };
  }, []);

  useEffect(() => {
    return () => {
      stopMic();
      toneGenRef.current.stopContinuous();
    };
  }, [stopMic]);

  const startMic = useCallback(async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = ctx;
      processorRef.current.reset();
      setIsMicOn(true);

      const buf = new Float32Array(analyser.fftSize);

      const loop = () => {
        analyser.getFloatTimeDomainData(buf);
        // Human singing range: 65 Hz (C2) to 1400 Hz (F6)
        const res = processorRef.current.detect(buf, ctx.sampleRate, -46, false, 65, 1400, null);

        if (res.frequency && res.clarity > 0.72) {
          const floatMidi = frequencyToFloatMidi(res.frequency, a4Hz);
          const nearest = Math.round(floatMidi);
          const cents = Math.round((floatMidi - nearest) * 100);

          if (nearest >= 36 && nearest <= 88) {
            setLiveFreq(res.frequency);
            setLiveMidi(nearest);
            setLiveCents(cents);
            setPitchHistory((prev) => [...prev.slice(-47), floatMidi]);

            const curStage = stageRef.current;
            if (curStage === 'low' || curStage === 'high') {
              if (
                stableRef.current.midi !== null &&
                Math.abs(stableRef.current.midi - nearest) <= 1
              ) {
                stableRef.current.frames += 1;
              } else {
                stableRef.current = { midi: nearest, frames: 1 };
              }

              // ~28 frames (~0.45s steady hold) registers the note cleanly
              const pct = Math.min(100, Math.round((stableRef.current.frames / 28) * 100));
              setHoldProgress(pct);

              if (stableRef.current.frames >= 28) {
                if (curStage === 'low') {
                  setLowMidi((prev) => (prev === null || nearest < prev ? nearest : prev));
                } else if (curStage === 'high') {
                  setHighMidi((prev) => (prev === null || nearest > prev ? nearest : prev));
                }
              }
            }
          }
        } else {
          setHoldProgress((p) => Math.max(0, p - 8));
          stableRef.current.frames = Math.max(0, stableRef.current.frames - 2);
        }

        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
    } catch (err) {
      setMicError(
        lang === 'zh'
          ? '无法访问麦克风，请允许浏览器麦克风权限，或直接点击下方虚拟钢琴键手动标定音域。'
          : lang === 'ja'
          ? 'マイクにアクセスできません。権限を許可するか、下のピアノ鍵盤をタップして音域を測定してください。'
          : 'Microphone access was blocked. Allow mic permission in your browser, or click the interactive piano keys below to set your range manually.'
      );
      console.warn(err);
    }
  }, [a4Hz, lang]);

  // Derived vocal profile
  const effectiveLow = lowMidi !== null && highMidi !== null ? Math.min(lowMidi, highMidi) : lowMidi;
  const effectiveHigh = lowMidi !== null && highMidi !== null ? Math.max(lowMidi, highMidi) : highMidi;
  const hasCompleteRange = effectiveLow !== null && effectiveHigh !== null && effectiveHigh > effectiveLow;

  const semitoneSpan = hasCompleteRange ? effectiveHigh - effectiveLow : 0;
  const octaveSpan = hasCompleteRange ? semitoneSpan / 12 : 0;
  const lowNoteInfo = effectiveLow !== null ? getNoteInfo(effectiveLow, a4Hz, 'equal') : null;
  const highNoteInfo = effectiveHigh !== null ? getNoteInfo(effectiveHigh, a4Hz, 'equal') : null;
  const liveNoteInfo = liveMidi !== null ? getNoteInfo(liveMidi, a4Hz, 'equal') : null;

  const matchedVoiceType = useMemo(() => {
    if (!hasCompleteRange || effectiveLow === null || effectiveHigh === null) return null;
    return classifyVoiceType(effectiveLow, effectiveHigh);
  }, [hasCompleteRange, effectiveLow, effectiveHigh]);

  const matchedSingers = useMemo(() => {
    if (!hasCompleteRange || effectiveLow === null || effectiveHigh === null) return [];
    const userMid = (effectiveLow + effectiveHigh) / 2;
    return [...FAMOUS_SINGERS]
      .map((s) => {
        const sMid = (s.lowMidi + s.highMidi) / 2;
        const lowDiff = Math.abs(s.lowMidi - effectiveLow);
        const highDiff = Math.abs(s.highMidi - effectiveHigh);
        const dist = lowDiff * 0.6 + highDiff * 0.4 + Math.abs(sMid - userMid) * 0.5;
        return { ...s, dist };
      })
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 4);
  }, [hasCompleteRange, effectiveLow, effectiveHigh]);

  const handlePianoKeyClick = (midi: number) => {
    const hz = midiToFrequency(midi, a4Hz, 'equal');
    toneGenRef.current.triggerPluck(hz, 0.55, 'grand-piano');

    if (stage === 'low' || (stage !== 'live-monitor' && manualAssignMode === 'low')) {
      setLowMidi(midi);
    } else if (stage === 'high' || (stage !== 'live-monitor' && manualAssignMode === 'high')) {
      setHighMidi(midi);
    }
  };

  const handleReset = () => {
    setLowMidi(null);
    setHighMidi(null);
    setStage('low');
    setManualAssignMode('low');
    setHoldProgress(0);
    setPitchHistory([]);
    stableRef.current = { midi: null, frames: 0 };
  };

  const handleCopySummary = () => {
    if (!hasCompleteRange || !lowNoteInfo || !highNoteInfo || !matchedVoiceType) return;
    const text =
      lang === 'zh'
        ? `我的在线音域测试结果：${lowNoteInfo.fullName} – ${highNoteInfo.fullName}（跨度 ${octaveSpan.toFixed(2)} 个八度 / ${semitoneSpan} 半音 · 匹配声部：${matchedVoiceType.name.zh}）\n免费测测你的音域：https://www.pluckbench.com/vocal-range-test`
        : `My Vocal Range Test on PluckBench: ${lowNoteInfo.fullName} – ${highNoteInfo.fullName} (${octaveSpan.toFixed(2)} Octaves / ${semitoneSpan} semitones · ${matchedVoiceType.name.en})\nTest your singing range free: https://www.pluckbench.com/vocal-range-test`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Build white & black key arrays for piano C2..C6
  const whiteKeys = useMemo(() => {
    const arr: number[] = [];
    for (let m = PIANO_START_MIDI; m <= PIANO_END_MIDI; m++) {
      if (!BLACK_KEY_OFFSETS.has(m % 12)) arr.push(m);
    }
    return arr;
  }, []);

  const blackKeysWithPos = useMemo(() => {
    const arr: { midi: number; leftPct: number }[] = [];
    const totalWhite = whiteKeys.length;
    let whiteIdx = -1;
    for (let m = PIANO_START_MIDI; m <= PIANO_END_MIDI; m++) {
      if (!BLACK_KEY_OFFSETS.has(m % 12)) {
        whiteIdx += 1;
      } else {
        const leftPct = ((whiteIdx + 0.68) / totalWhite) * 100;
        arr.push({ midi: m, leftPct });
      }
    }
    return arr;
  }, [whiteKeys]);

  const tx = {
    modeRange: lang === 'zh' ? '两步音域测试' : lang === 'ja' ? '2ステップ音域測定' : '2-Step Vocal Range Test',
    modeLive: lang === 'zh' ? '我在唱什么音？（实时监测）' : lang === 'ja' ? 'リアルタイム音程モニター' : 'What Note Am I Singing? (Live)',
    step1: lang === 'zh' ? '1. 测最低音' : lang === 'ja' ? '1. 最低音' : '1. Lowest Note',
    step2: lang === 'zh' ? '2. 测最高音' : lang === 'ja' ? '2. 最高音' : '2. Highest Note',
    step3: lang === 'zh' ? '3. 声部报告' : lang === 'ja' ? '3. 診断結果' : '3. Voice Report',
    startMicBtn: lang === 'zh' ? '开启麦克风测音域' : lang === 'ja' ? 'マイクで測定開始' : 'Start Mic Vocal Test',
    stopMicBtn: lang === 'zh' ? '停止麦克风' : lang === 'ja' ? 'マイク停止' : 'Stop Microphone',
  };

  return (
    <div id="vocal-range-workbench" className="w-full space-y-3 sm:space-y-4">
      {/* Mode Switcher + Privacy Badge */}
      <div
        className="rounded-2xl border p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2.5 shadow-md"
        style={{ backgroundColor: theme.bgCard, borderColor: theme.borderPrimary }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStage(hasCompleteRange ? 'result' : lowMidi ? 'high' : 'low')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: stage !== 'live-monitor' ? theme.accentHex : theme.bgSubtle,
              borderColor: stage !== 'live-monitor' ? theme.accentHex : theme.borderPrimary,
              color: stage !== 'live-monitor' ? '#ffffff' : theme.textSecondary,
            }}
          >
            <Music2 className="w-3.5 h-3.5" />
            <span>{tx.modeRange}</span>
          </button>
          <button
            type="button"
            onClick={() => setStage('live-monitor')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: stage === 'live-monitor' ? theme.secondaryHex : theme.bgSubtle,
              borderColor: stage === 'live-monitor' ? theme.secondaryHex : theme.borderPrimary,
              color: stage === 'live-monitor' ? '#ffffff' : theme.textSecondary,
            }}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{tx.modeLive}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="vocal-mic-btn"
            type="button"
            onClick={() => (isMicOn ? stopMic() : startMic())}
            className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition-all cursor-pointer"
            style={{
              backgroundColor: isMicOn ? theme.dangerHex : theme.accentHex,
              borderColor: isMicOn ? theme.dangerHex : theme.accentHex,
              color: '#ffffff',
            }}
          >
            {isMicOn ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isMicOn ? tx.stopMicBtn : tx.startMicBtn}</span>
          </button>

          {(lowMidi !== null || highMidi !== null) && (
            <button
              type="button"
              onClick={handleReset}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor: theme.bgSubtle,
                borderColor: theme.borderPrimary,
                color: theme.textSecondary,
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'zh' ? '重测' : 'Reset'}</span>
            </button>
          )}
        </div>
      </div>

      {micError && (
        <div
          className="rounded-xl border px-3.5 py-2.5 text-xs font-medium"
          style={{
            backgroundColor: `${theme.warnHex}18`,
            borderColor: theme.warnHex,
            color: theme.textPrimary,
          }}
        >
          {micError}
        </div>
      )}

      {/* Main Guided Test Card or Live Voice Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
        {/* Left 7 Cols: Live Vocal Pitch Capture & Step Wizard */}
        <div
          className="lg:col-span-7 rounded-2xl border p-4 sm:p-5 space-y-4 shadow-md"
          style={{ backgroundColor: theme.bgCard, borderColor: theme.borderPrimary }}
        >
          {stage !== 'live-monitor' && (
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'low' as const, label: tx.step1, val: lowNoteInfo?.fullName || '—', icon: ArrowDown },
                { id: 'high' as const, label: tx.step2, val: highNoteInfo?.fullName || '—', icon: ArrowUp },
                { id: 'result' as const, label: tx.step3, val: matchedVoiceType ? matchedVoiceType.name[lang].split(' ')[0] : '—', icon: Sparkles },
              ].map((s) => {
                const Icon = s.icon;
                const active = stage === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setStage(s.id);
                      if (s.id === 'low' || s.id === 'high') setManualAssignMode(s.id);
                    }}
                    className="rounded-xl border p-2.5 text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? `${theme.accentHex}20` : theme.bgSubtle,
                      borderColor: active ? theme.accentHex : theme.borderPrimary,
                    }}
                  >
                    <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold" style={{ color: active ? theme.accentHex : theme.textMuted }}>
                      <span>{s.label}</span>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="mt-1 text-base sm:text-lg font-black tracking-tight" style={{ color: theme.textPrimary }}>
                      {s.val}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Real-Time Pitch Readout Box */}
          <div
            className="rounded-2xl border p-4 sm:p-5 text-center space-y-2.5"
            style={{ backgroundColor: theme.bgSubtle, borderColor: theme.borderPrimary }}
          >
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
              {stage === 'low'
                ? lang === 'zh'
                  ? '第 1 步：用自然舒适的胸声唱出你的【最低音】并保持 1 秒'
                  : 'Step 1: Sing Your Lowest Comfortable Note ("Ahhh") & Hold 1 Second'
                : stage === 'high'
                ? lang === 'zh'
                  ? '第 2 步：不破音、不挤嗓，唱出你的【最高音】并保持 1 秒'
                  : 'Step 2: Sing Your Highest Comfortable Note (No Strain) & Hold 1 Second'
                : stage === 'live-monitor'
                ? lang === 'zh'
                  ? '实时清唱监测：对着麦克风唱歌或哼鸣，实时查看你在唱什么音'
                  : 'Live Singing Pitch Detector — Sing or Hum Any Note to See Exact Pitch'
                : lang === 'zh'
                ? '音域测试完成！可随时点击左侧步骤或下方钢琴键微调'
                : 'Vocal Range Measured! Click Any Piano Key Below to Audition or Fine-Tune'}
            </div>

            <div className="flex items-baseline justify-center gap-3">
              <span
                id="vocal-live-note"
                className="text-5xl sm:text-6xl font-black tracking-tight"
                style={{ color: liveNoteInfo ? theme.accentHex : theme.textMuted }}
              >
                {liveNoteInfo ? liveNoteInfo.fullName : stage === 'result' && lowNoteInfo && highNoteInfo ? `${lowNoteInfo.fullName}–${highNoteInfo.fullName}` : '--'}
              </span>
              {liveFreq && (
                <div className="text-left font-mono text-xs sm:text-sm" style={{ color: theme.secondaryHex }}>
                  <div>{liveFreq.toFixed(1)} Hz</div>
                  <div className="text-[11px]" style={{ color: Math.abs(liveCents) <= 12 ? '#10b981' : theme.warnHex }}>
                    {liveCents >= 0 ? `+${liveCents}` : liveCents}¢
                  </div>
                </div>
              )}
            </div>

            {/* Hold Stability Progress Bar */}
            {(stage === 'low' || stage === 'high') && (
              <div className="max-w-sm mx-auto space-y-1">
                <div className="w-full h-2 rounded-full overflow-hidden bg-slate-800/70">
                  <div
                    className="h-full transition-all duration-100 rounded-full"
                    style={{
                      width: `${holdProgress}%`,
                      backgroundColor: holdProgress >= 95 ? '#10b981' : theme.accentHex,
                    }}
                  />
                </div>
                <div className="text-[11px]" style={{ color: theme.textMuted }}>
                  {isMicOn
                    ? lang === 'zh'
                      ? '稳住单音 0.5 秒将自动记录极限音高（防咳嗽/杂音误触）'
                      : 'Hold a steady note for 0.5s to auto-lock cleanly (filters coughs & vocal fry)'
                    : lang === 'zh'
                    ? '点击右上角「开启麦克风」，或直接点下方钢琴键标定'
                    : 'Click "Start Mic Vocal Test" above, or tap the piano keyboard below without a mic'}
                </div>
              </div>
            )}

            {/* Step Action Buttons */}
            {stage === 'low' && (
              <div className="pt-1 flex flex-wrap justify-center gap-2">
                {liveMidi !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setLowMidi(liveMidi);
                      setStage('high');
                      setManualAssignMode('high');
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold text-white cursor-pointer"
                    style={{ backgroundColor: '#10b981' }}
                  >
                    {lang === 'zh' ? `锁定最低音 ${liveNoteInfo?.fullName} → 测最高音` : `Lock ${liveNoteInfo?.fullName} & Test High Note →`}
                  </button>
                )}
                {lowMidi !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setStage('high');
                      setManualAssignMode('high');
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold text-white cursor-pointer"
                    style={{ backgroundColor: theme.accentHex }}
                  >
                    {lang === 'zh' ? `已录最低音 ${lowNoteInfo?.fullName}，进入第 2 步 →` : `Next: Test Highest Note (${lowNoteInfo?.fullName} saved) →`}
                  </button>
                )}
              </div>
            )}

            {stage === 'high' && (
              <div className="pt-1 flex flex-wrap justify-center gap-2">
                {liveMidi !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setHighMidi(liveMidi);
                      setStage('result');
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold text-white cursor-pointer"
                    style={{ backgroundColor: '#10b981' }}
                  >
                    {lang === 'zh' ? `锁定最高音 ${liveNoteInfo?.fullName} → 查看声部报告` : `Lock ${liveNoteInfo?.fullName} & View Voice Type →`}
                  </button>
                )}
                {hasCompleteRange && (
                  <button
                    type="button"
                    onClick={() => setStage('result')}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold text-white cursor-pointer"
                    style={{ backgroundColor: theme.accentHex }}
                  >
                    {lang === 'zh' ? '生成完整音域报告 →' : 'View Full Vocal Range Report →'}
                  </button>
                )}
              </div>
            )}

            {/* Live Pitch Trail SVG when singing */}
            {pitchHistory.length > 3 && (
              <div className="pt-2">
                <svg viewBox="0 0 320 56" className="w-full h-14 rounded-lg bg-slate-950/40">
                  <polyline
                    fill="none"
                    stroke={theme.accentHex}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={pitchHistory
                      .map((m, i) => {
                        const x = (i / Math.max(1, pitchHistory.length - 1)) * 310 + 5;
                        const clamped = Math.max(36, Math.min(84, m));
                        const y = 50 - ((clamped - 36) / 48) * 44;
                        return `${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(' ')}
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Interactive 4-Octave Virtual Piano (C2 – C6) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-bold flex items-center gap-1.5" style={{ color: theme.textPrimary }}>
                <Volume2 className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                <span>
                  {lang === 'zh'
                    ? '交互式 4 八度钢琴键盘（C2–C6 · 点击发声或手动标定音域）'
                    : 'Interactive 4-Octave Piano (C2–C6 · Click to Hear or Set Range Manually)'}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[11px]">
                {(['low', 'high', 'listen'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setManualAssignMode(m)}
                    className="px-2 py-0.5 rounded-md border font-semibold cursor-pointer"
                    style={{
                      backgroundColor: manualAssignMode === m ? `${theme.accentHex}24` : theme.bgSubtle,
                      borderColor: manualAssignMode === m ? theme.accentHex : theme.borderPrimary,
                      color: manualAssignMode === m ? theme.accentHex : theme.textMuted,
                    }}
                  >
                    {m === 'low'
                      ? lang === 'zh' ? '点选最低音' : 'Set Low'
                      : m === 'high'
                      ? lang === 'zh' ? '点选最高音' : 'Set High'
                      : lang === 'zh' ? '仅试听' : 'Play Only'}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full overflow-x-auto pb-1">
              <div
                id="vocal-piano-board"
                className="relative select-none rounded-xl border overflow-hidden min-w-[560px] h-28 sm:h-32"
                style={{ borderColor: theme.borderPrimary, backgroundColor: '#0f172a' }}
              >
                {/* White Keys */}
                <div className="flex h-full w-full">
                  {whiteKeys.map((midi) => {
                    const info = getNoteInfo(midi, a4Hz, 'equal');
                    const inRange =
                      effectiveLow !== null &&
                      effectiveHigh !== null &&
                      midi >= effectiveLow &&
                      midi <= effectiveHigh;
                    const isEdge = midi === effectiveLow || midi === effectiveHigh;
                    const isLive = midi === liveMidi;

                    return (
                      <button
                        key={midi}
                        type="button"
                        data-piano-note={info.fullName}
                        title={`${info.fullName} (${info.frequency.toFixed(1)} Hz)`}
                        onClick={() => handlePianoKeyClick(midi)}
                        className="vocal-piano-key flex-1 h-full border-r border-slate-300 flex flex-col justify-end items-center pb-1.5 transition-colors cursor-pointer focus:outline-none"
                        style={{
                          backgroundColor: isLive
                            ? '#f59e0b'
                            : isEdge
                            ? theme.accentHex
                            : inRange
                            ? `${theme.accentHex}44`
                            : '#f8fafc',
                        }}
                      >
                        <span
                          className="text-[8px] sm:text-[9px] font-bold leading-none"
                          style={{
                            color: isEdge || isLive ? '#ffffff' : info.name === 'C' ? '#0f172a' : '#64748b',
                          }}
                        >
                          {info.name === 'C' || isEdge ? info.fullName : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Black Keys Overlay */}
                {blackKeysWithPos.map(({ midi, leftPct }) => {
                  const info = getNoteInfo(midi, a4Hz, 'equal');
                  const inRange =
                    effectiveLow !== null &&
                    effectiveHigh !== null &&
                    midi >= effectiveLow &&
                    midi <= effectiveHigh;
                  const isEdge = midi === effectiveLow || midi === effectiveHigh;
                  const isLive = midi === liveMidi;

                  return (
                    <button
                      key={midi}
                      type="button"
                      data-piano-note={info.fullName}
                      title={`${info.fullName} (${info.frequency.toFixed(1)} Hz)`}
                      onClick={() => handlePianoKeyClick(midi)}
                      className="vocal-piano-key absolute top-0 h-[58%] w-[2.3%] rounded-b-md border border-slate-900 z-10 cursor-pointer transition-colors"
                      style={{
                        left: `${leftPct}%`,
                        backgroundColor: isLive
                          ? '#f59e0b'
                          : isEdge
                          ? theme.accentHex
                          : inRange
                          ? '#0284c7'
                          : '#1e293b',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Instant Vocal Classification & Famous Singer Match */}
        <div
          className="lg:col-span-5 rounded-2xl border p-4 sm:p-5 space-y-4 shadow-md"
          style={{ backgroundColor: theme.bgCard, borderColor: theme.borderPrimary }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-1.5" style={{ color: theme.textPrimary }}>
              <Sparkles className="w-4 h-4" style={{ color: theme.accentHex }} />
              <span>{lang === 'zh' ? '声部判定与音域报告' : 'Vocal Profile & Voice Type'}</span>
            </h2>
            {hasCompleteRange && (
              <button
                type="button"
                onClick={handleCopySummary}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: `${theme.accentHex}18`,
                  borderColor: theme.accentHex,
                  color: theme.accentHex,
                }}
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? (lang === 'zh' ? '已复制' : 'Copied!') : lang === 'zh' ? '复制分享' : 'Share Result'}</span>
              </button>
            )}
          </div>

          {hasCompleteRange && lowNoteInfo && highNoteInfo && matchedVoiceType ? (
            <div id="vocal-range-result-card" className="space-y-3.5">
              {/* Primary KPI Box */}
              <div
                className="rounded-xl border p-3.5 space-y-2"
                style={{
                  backgroundColor: `${theme.accentHex}16`,
                  borderColor: `${theme.accentHex}66`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold opacity-80" style={{ color: theme.textSecondary }}>
                      {lang === 'zh' ? '最匹配声部 (Voice Type)' : 'Closest Voice Classification'}
                    </div>
                    <div className="text-xl sm:text-2xl font-black" style={{ color: theme.accentHex }}>
                      {matchedVoiceType.name[lang]}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black font-mono" style={{ color: theme.textPrimary }}>
                      {octaveSpan.toFixed(2)} {lang === 'zh' ? '八度' : 'Oct'}
                    </div>
                    <div className="text-[11px] font-mono" style={{ color: theme.secondaryHex }}>
                      {semitoneSpan} {lang === 'zh' ? '半音' : 'semitones'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="rounded-lg px-2.5 py-1.5" style={{ backgroundColor: theme.bgCard }}>
                    <div className="text-[10px]" style={{ color: theme.textMuted }}>{lang === 'zh' ? '最低音' : 'Lowest Note'}</div>
                    <div className="font-extrabold" style={{ color: theme.textPrimary }}>
                      {lowNoteInfo.fullName} <span className="font-mono text-[11px] opacity-75">({lowNoteInfo.frequency.toFixed(1)} Hz)</span>
                    </div>
                  </div>
                  <div className="rounded-lg px-2.5 py-1.5" style={{ backgroundColor: theme.bgCard }}>
                    <div className="text-[10px]" style={{ color: theme.textMuted }}>{lang === 'zh' ? '最高音' : 'Highest Note'}</div>
                    <div className="font-extrabold" style={{ color: theme.textPrimary }}>
                      {highNoteInfo.fullName} <span className="font-mono text-[11px] opacity-75">({highNoteInfo.frequency.toFixed(1)} Hz)</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs leading-relaxed pt-1" style={{ color: theme.textSecondary }}>
                  {matchedVoiceType.desc[lang]}
                </p>
              </div>

              {/* Famous Singers Comparison */}
              <div className="space-y-1.5">
                <div className="text-xs font-bold" style={{ color: theme.textPrimary }}>
                  {lang === 'zh' ? '与你音域最接近的知名歌手' : 'Famous Singers With a Similar Range'}
                </div>
                <div className="space-y-1.5">
                  {matchedSingers.map((s) => (
                    <div
                      key={s.name}
                      className="flex items-center justify-between px-3 py-2 rounded-xl border text-xs"
                      style={{ backgroundColor: theme.bgSubtle, borderColor: theme.borderPrimary }}
                    >
                      <div>
                        <span className="font-bold" style={{ color: theme.textPrimary }}>{s.name}</span>
                        <span className="ml-2 text-[10px] opacity-75" style={{ color: theme.textMuted }}>{s.voiceType}</span>
                      </div>
                      <span className="font-mono font-bold" style={{ color: theme.secondaryHex }}>
                        {s.rangeLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div
              className="rounded-xl border p-4 space-y-3 text-xs"
              style={{ backgroundColor: theme.bgSubtle, borderColor: theme.borderPrimary, color: theme.textSecondary }}
            >
              <p className="font-semibold" style={{ color: theme.textPrimary }}>
                {lang === 'zh'
                  ? '30 秒测出你的真实歌唱音域与声部：'
                  : 'Find your exact singing range & voice type in 30 seconds:'}
              </p>
              <ol className="list-decimal pl-4 space-y-1.5 leading-relaxed">
                <li>
                  {lang === 'zh'
                    ? '先唱出你最轻松的最低音并保持 1 秒（或在键盘上点击你的最低音）。'
                    : 'Sing your lowest comfortable note for 1 second (or click it on the piano).'}
                </li>
                <li>
                  {lang === 'zh'
                    ? '再唱出不挤嗓、不破音的最高音（或点击键盘上的最高音）。'
                    : 'Sing your highest comfortable note without straining (or click it on the piano).'}
                </li>
                <li>
                  {lang === 'zh'
                    ? '立即生成八度跨度、声部归属（男低/男中/男高/女低/女中/女高）与知名歌手对比。'
                    : 'Get your octave span, voice classification (Bass to Soprano), and singer matches.'}
                </li>
              </ol>

              {/* Quick Demo Presets so users can preview immediately */}
              <div className="pt-1 space-y-1.5">
                <div className="text-[11px] font-bold" style={{ color: theme.textMuted }}>
                  {lang === 'zh' ? '或点击常见声部范围试听参考：' : 'Or load a classic voice type reference:'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {VOICE_TYPES.map((vt) => (
                    <button
                      key={vt.id}
                      type="button"
                      onClick={() => {
                        setLowMidi(vt.lowMidi);
                        setHighMidi(vt.highMidi);
                        setStage('result');
                      }}
                      className="px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors"
                      style={{
                        backgroundColor: theme.bgCard,
                        borderColor: theme.borderPrimary,
                        color: theme.textPrimary,
                      }}
                    >
                      {vt.name[lang].split(' ')[0]} ({vt.rangeLabel})
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Reference Chart of 6 Standard Voice Types */}
          <div className="space-y-1.5 pt-1">
            <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.textMuted }}>
              {lang === 'zh' ? '国际标准六大声部音域对照' : 'Standard Voice Type Ranges'}
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              {VOICE_TYPES.map((vt) => {
                const isMatched = matchedVoiceType?.id === vt.id;
                return (
                  <div
                    key={vt.id}
                    className="px-2.5 py-1.5 rounded-lg border flex items-center justify-between"
                    style={{
                      backgroundColor: isMatched ? `${theme.accentHex}20` : theme.bgSubtle,
                      borderColor: isMatched ? theme.accentHex : theme.borderPrimary,
                    }}
                  >
                    <span className="font-bold truncate" style={{ color: isMatched ? theme.accentHex : theme.textPrimary }}>
                      {vt.name[lang].split(' ')[0]}
                    </span>
                    <span className="font-mono text-[10px]" style={{ color: theme.secondaryHex }}>
                      {vt.rangeLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
