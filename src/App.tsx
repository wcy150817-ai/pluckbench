import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  INSTRUMENT_PRESETS,
  TIMBRE_OPTIONS,
  InstrumentPreset,
  TuningVariant,
  StringSpec,
  TemperamentId,
  NotationStyle,
  TunerMode,
  ToneWaveform,
  getNoteInfo,
  getCentsOffset,
  frequencyToFloatMidi,
  midiToFrequency,
} from './data/instruments';
import {
  REGIONAL_THEMES,
  REGION_TO_LANG,
  GeoRegionCode,
  ColorMode,
  UI_TEXT,
} from './i18n/localeTheme';
import { PitchProcessor, EnvelopePhase } from './audio/pitchDetector';
import { ReferenceToneGenerator } from './audio/toneGenerator';
import { GStringsDialMeter } from './components/GStringsDialMeter';
import { ScrollingNoteTape } from './components/ScrollingNoteTape';
import { InstrumentStringsPanel } from './components/InstrumentStringsPanel';
import { SettingsModal } from './components/SettingsModal';
import { MicPermissionModal } from './components/MicPermissionModal';
import { MetronomeTool } from './components/MetronomeTool';
import { ChordLibraryTool } from './components/ChordLibraryTool';
import { EarTrainerTool } from './components/EarTrainerTool';
import { DecibelMeterTool } from './components/DecibelMeterTool';
import { VocalRangeTestTool } from './components/VocalRangeTestTool';
import { ClassroomNoiseMeterTool } from './components/ClassroomNoiseMeterTool';
import { ToneGeneratorTool } from './components/ToneGeneratorTool';
import { SeoKnowledgeFooter } from './components/SeoKnowledgeFooter';
import {
  Mic,
  MicOff,
  Sliders,
  Volume2,
  VolumeX,
  Crosshair,
  Wand2,
  Radio,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  Gauge,
  Timer,
  Guitar,
  Headphones,
  BarChart3,
  Globe,
  Sun,
  Moon,
  Music2,
} from 'lucide-react';

type ActiveToolTab = 'tuner' | 'tone-generator' | 'vocal-range' | 'classroom-noise' | 'metronome' | 'chords' | 'ear-trainer' | 'decibel';

function getRouteSeoH1(pathname: string): string {
  const p = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  switch (p) {
    case '/guitar-tuner':
      return 'Online Guitar Tuner — Standard E, Drop D & Open Tunings via Microphone';
    case '/ukulele-tuner':
      return 'Online Ukulele Tuner — Standard GCEA, Low G & Baritone Ukulele Tuning';
    case '/violin-tuner':
      return 'Online Violin Tuner — Precision G3 D4 A4 E5 Bowed Reference & 442Hz Calibration';
    case '/guzheng-tuner':
      return 'Online Guzheng Tuner — 21-String D Major, G Major & Pentatonic Bridge Calibration';
    case '/bass-tuner':
      return 'Online Bass Tuner — Precision 4-String (E1-G2) & 5-String (B0-G2) Sub-Bass Pitch Lock';
    case '/erhu-tuner':
      return 'Online Erhu Tuner — Precision Inner D4 & Outer A4 Bowed Calibration & Key Charts';
    case '/kalimba-tuner':
      return 'Online 17-Key Kalimba Tuner — C & G Major Alternating Tine Map & Tuning Hammer Guide';
    case '/pipa-tuner':
      return 'Online Pipa Tuner — Standard A2-D3-E3-A3 Chinese Lute Strings & Modal Reference';
    case '/facgce-tuner':
      return 'FACGCE Guitar Tuner — Midwest Emo Open C9 Tuning (F2-A2-C3-G3-C4-E4) via Microphone';
    case '/oud-tuner':
      return 'Online Oud Tuner — Arabic (C-F-A-D-G-C), Turkish (D-A-B-E-A-D) & Iraqi Maqam Tuning';
    case '/shamisen-tuner':
      return 'Online Shamisen Tuner — Honchōshi, Niagari & Sansagari Calibration by Hon Base Pitch';
    case '/dadgad-tuner':
      return 'DADGAD Guitar Tuner — Celtic & Fingerstyle Dsus4 Open Tuning (D2-A2-D3-G3-A3-D4)';
    case '/drop-c-tuner':
      return 'Drop C Guitar Tuner — Heavy Metal & Rock C2-G2-C3-F3-A3-D4 Tuning & String Gauge Guide';
    case '/online-metronome':
      return 'Online Metronome — Zero-Drift Web Audio Tempo Clock, Tap BPM & Time Signatures';
    case '/guitar-chords':
      return 'Guitar Chord Library — Interactive Fretboard Diagrams, Fingerings & Acoustic Strum Preview';
    case '/decibel-meter':
      return 'Online Decibel Meter — Real-Time Acoustic dB SPL Monitor & Practice Room Noise Analyzer';
    case '/vocal-range-test':
      return 'Online Vocal Range Test — Free Microphone Singing Range, Voice Type & Live Pitch Monitor';
    case '/classroom-noise-meter':
      return 'Free Classroom Noise Meter — Visual Bouncy Balls Decibel Monitor & Quiet Streak Smartboard';
    case '/online-tone-generator':
      return 'Online Tone Generator (20 Hz – 20 kHz) — Free Frequency, Speaker L/R & Hearing Test';
    default:
      return 'Online Instrument Tuner, Metronome & Chord Workbench — PluckBench Pro';
  }
}

function getPhysicalTuningGuidance(
  presetId: string,
  tuningId: string,
  hasSignal: boolean,
  centsOffset: number,
  lang: 'zh' | 'en' | 'ja'
): { badge: string; text: string; tone: 'flat' | 'sharp' | 'locked' | 'idle' } {
  const tone: 'flat' | 'sharp' | 'locked' | 'idle' = !hasSignal
    ? 'idle'
    : centsOffset < -4
    ? 'flat'
    : centsOffset > 4
    ? 'sharp'
    : 'locked';

  if (presetId === 'kalimba') {
    if (tone === 'flat') {
      return {
        tone,
        badge: lang === 'zh' ? '调音锤 · 向上敲' : lang === 'ja' ? 'ハンマー · 上へ叩く' : 'Hammer · Tap UP',
        text:
          lang === 'zh'
            ? '偏低：用调音锤从琴键底部由下往上轻敲，缩短振长升高音高（每次轻敲约 1mm）。'
            : lang === 'ja'
            ? '低い：チューニングハンマーでキーの下端から上向きに軽く叩き、音を上げます。'
            : 'Flat: Tap the bottom tip of the tine UPWARD with your tuning hammer (shortens tine → raises pitch).',
      };
    }
    if (tone === 'sharp') {
      return {
        tone,
        badge: lang === 'zh' ? '调音锤 · 向下敲' : lang === 'ja' ? 'ハンマー · 下へ叩く' : 'Hammer · Tap DOWN',
        text:
          lang === 'zh'
            ? '偏高：用调音锤从琴键顶部由上往下轻敲，加长振长降低音高。'
            : lang === 'ja'
            ? '高い：チューニングハンマーでキーの上端から下向きに軽く叩き、音を下げます。'
            : 'Sharp: Tap the top of the tine DOWNWARD toward you with your tuning hammer (lengthens tine → lowers pitch).',
      };
    }
    if (tone === 'locked') {
      return {
        tone,
        badge: lang === 'zh' ? '琴键音准已锁定' : lang === 'ja' ? 'ピッチ一致' : 'Tine In Tune',
        text:
          lang === 'zh'
            ? '当前琴键音准已达标，停止敲击并轻拨复核一次即可切换下一键。'
            : lang === 'ja'
            ? '正確なピッチです。ハンマーを離し、軽く弾いて確認してから次のキーへ進みましょう。'
            : 'In tune — stop tapping, pluck once lightly to confirm, then move to the next tine.',
      };
    }
    return {
      tone,
      badge: lang === 'zh' ? '卡林巴物理调音指引' : lang === 'ja' ? 'カリンバ調律ガイド' : 'Kalimba Hammer Guide',
      text:
        lang === 'zh'
          ? '偏低：用调音锤从下往上轻敲；偏高：从上往下轻敲（微移 1mm ≈ 10–15 音分）。'
          : lang === 'ja'
          ? '低い時は下から上へ、高い時は上から下へハンマーで軽く叩きます（1mm ≈ 10–15¢）。'
          : 'Flat: tap tine UP from bottom · Sharp: tap tine DOWN from top with your hammer (1 mm ≈ 10–15¢).',
    };
  }

  if (presetId === 'guzheng') {
    if (tone === 'flat') {
      return {
        tone,
        badge: lang === 'zh' ? '雁柱 · 向右移' : lang === 'ja' ? '柱 · 右へ移動' : 'Bridge · Move RIGHT',
        text:
          lang === 'zh'
            ? '偏低：将对应雁柱向右（靠近琴头岳山）微移，或用扳手顺时针微紧琴轴。'
            : lang === 'ja'
            ? '低い：琴柱をわずかに右（調弦側）へ動かすか、ペグを軽く締めて音を高くします。'
            : 'Flat: Slide the yanzhu bridge slightly RIGHT (toward the tuning pegs) or tighten the peg gently.',
      };
    }
    if (tone === 'sharp') {
      return {
        tone,
        badge: lang === 'zh' ? '雁柱 · 向左移' : lang === 'ja' ? '柱 · 左へ移動' : 'Bridge · Move LEFT',
        text:
          lang === 'zh'
            ? '偏高：将对应雁柱向左（远离琴头）微移，避免硬压导致面板刮伤。'
            : lang === 'ja'
            ? '高い：琴柱をわずかに左へ動かして張力を緩め、音を下げます。'
            : 'Sharp: Slide the yanzhu bridge slightly LEFT (away from the pegs) while lifting string tension slightly.',
      };
    }
    return {
      tone,
      badge: lang === 'zh' ? '古筝调音指引' : lang === 'ja' ? '古筝調弦ガイド' : 'Guzheng Bridge Guide',
      text:
        lang === 'zh'
          ? '先校准 18/13/8/3 号绿弦基准音；偏低将雁柱右移，偏高将雁柱左移。'
          : lang === 'ja'
          ? 'まず緑弦（18・13・8・3弦）を合わせ、低い時は柱を右へ、高い時は左へ調整します。'
          : 'Calibrate green A anchor strings (18/13/8/3) first · Flat: shift yanzhu bridge RIGHT · Sharp: shift LEFT.',
    };
  }

  if (presetId === 'oud') {
    return {
      tone,
      badge: lang === 'zh' ? '乌德琴复弦指引' : lang === 'ja' ? 'ウード複弦ガイド' : 'Oud Doubled-Course Guide',
      text:
        lang === 'zh'
          ? '复弦调音技巧：先轻按消音一根副弦，调准主弦后再对齐副弦，直到两弦同响的拍频完全消失；拧木轴时向内轻压防滑丝。'
          : lang === 'ja'
          ? '複弦は片方をミュートして主弦を合わせてから、もう一方をうなりが消えるまで一致させます。木製ペグは内側に押しながら回してください。'
          : 'Mute one twin string to lock the main string first, then match its pair until acoustic beating stops; press wooden pegs inward while turning.',
    };
  }

  if (presetId === 'shamisen') {
    return {
      tone,
      badge: lang === 'zh' ? '三味线调弦指引' : lang === 'ja' ? '三味線調弦ガイド' : 'Shamisen Itomaki Guide',
      text:
        lang === 'zh'
          ? '调一之丝时先略微松开东触（Sawari）螺丝避免杂音干扰拾音，拧木轴（Itomaki）时向内轻压锁紧，调准后再回旋调出余韵。'
          : lang === 'ja'
          ? '一の糸を合わせる際は東さわりを少し緩めてから、糸巻きを内側に押しながら調弦し、最後にさわりを戻します。'
          : 'Back off the azuma-sawari screw while tuning the 1st string (Ichi-no-ito), press wooden itomaki pegs firmly inward, then dial sawari buzz back in.',
    };
  }

  if (presetId === 'erhu-pipa') {
    if (tuningId === 'pipa-standard') {
      return {
        tone,
        badge: lang === 'zh' ? '琵琶调弦指引' : lang === 'ja' ? '琵琶調弦ガイド' : 'Pipa Tuning Guide',
        text:
          lang === 'zh'
            ? '在覆手上方适中力度单弹空弦，偏低微紧弦轴、偏高先略松再由低往高调准，保持弦张力稳定。'
            : lang === 'ja'
            ? '開放弦を明瞭に弾き、やや低めから締め上げて合わせるとペグの滑りを防げます。'
            : 'Pluck open strings cleanly near the soundboard and always approach target pitch from slightly flat to stabilize peg tension.',
      };
    }
    return {
      tone,
      badge: lang === 'zh' ? '二胡拉弓调音指引' : lang === 'ja' ? '二胡調弦ガイド' : 'Erhu Bowing Guide',
      text:
        lang === 'zh'
          ? '中弓匀速平稳拉空弦、切勿揉弦；大跨度拧木轴并向内轻压，±10 音分以内请使用琴码上方微调器。'
          : lang === 'ja'
          ? 'ビブラートをかけずに中弓で一定に引き、大きな調整は軸で、±10¢以内の微調整はアジャスターを使用します。'
          : 'Draw a steady middle-bow stroke with zero vibrato; press wooden pegs inward for coarse turns and use fine tuners for ±10¢ precision.',
    };
  }

  if (presetId === 'violin-family') {
    return {
      tone,
      badge: lang === 'zh' ? '提琴弓弦指引' : lang === 'ja' ? '弦楽器調弦ガイド' : 'Bowed String Guide',
      text:
        lang === 'zh'
          ? '无揉弦平稳运弓测音；±15 音分以内优先使用拉弦板微调螺丝，大跨度拧弦轴时务必向内轻推固定。'
          : lang === 'ja'
          ? 'ビブラートなしで一定に弓を引き、±15¢以内はアジャスターで、大きく動かす時はペグを内側に押しながら調整します。'
          : 'Bow steadily without vibrato; use tailpiece fine tuners for small ±15¢ adjustments and press wooden pegs gently inward on large turns.',
    };
  }

  if (tone === 'flat') {
    return {
      tone,
      badge: lang === 'zh' ? '拧紧弦钮 ↑' : lang === 'ja' ? 'ペグを締める ↑' : 'Tighten Peg ↑',
      text:
        lang === 'zh'
          ? '当前偏低：缓慢拧紧弦钮，平稳拉升至 0¢ 绿色锁定区即可。'
          : lang === 'ja'
          ? '低めです：ペグをゆっくり締めて 0¢ の緑ゾーンまで引き上げてください。'
          : 'Flat: Slowly tighten the tuning peg upward until the needle locks inside the green 0¢ zone.',
    };
  }
  if (tone === 'sharp') {
    return {
      tone,
      badge: lang === 'zh' ? '先松后紧 ↓↑' : lang === 'ja' ? '緩めてから締める ↓↑' : 'Loosen & Tune Up ↓↑',
      text:
        lang === 'zh'
          ? '当前偏高：先稍微拧松至略低于目标音，再由低往高拧紧到 0¢，防止齿轮虚位跑音。'
          : lang === 'ja'
          ? '高めです：一度目標音より少し低く緩めてから、再び締め上げて合わせると狂いにくくなります。'
          : 'Sharp: Detune slightly below target pitch first, then tighten UPWARD to 0¢ so gear slack never slips.',
    };
  }
  return {
    tone,
    badge: lang === 'zh' ? '专业防跑音提示' : lang === 'ja' ? 'チューニングのコツ' : 'Tuning Stability Tip',
    text:
      lang === 'zh'
        ? '永远从略低于目标音的位置「由低往高拧紧」至 0¢，可消除弦钮齿轮虚位并保持持久音准。'
        : lang === 'ja'
        ? '常に少し低い状態から締め上げて 0¢ に合わせることで、ペグの遊びをなくし安定させます。'
        : 'Always approach target pitch from slightly flat and tighten UPWARD to eliminate tuning-gear slack.',
  };
}

export const App: React.FC = () => {
  // Multi-Tool Navigation State (auto-detects dedicated SEO route path)
  const [activeTool, setActiveTool] = useState<ActiveToolTab>(() => {
    if (typeof window === 'undefined') return 'tuner';
    const p = window.location.pathname.toLowerCase();
    if (p.includes('vocal-range') || p.includes('what-note')) return 'vocal-range';
    if (p.includes('classroom-noise')) return 'classroom-noise';
    if (p.includes('tone-generator') || p.includes('frequency-generator')) return 'tone-generator';
    if (p.includes('metronome')) return 'metronome';
    if (p.includes('chord')) return 'chords';
    if (p.includes('ear-trainer')) return 'ear-trainer';
    if (p.includes('decibel')) return 'decibel';
    return 'tuner';
  });

  // Default to US ('en') on canonical English URLs to prevent mixed-language hydration; honor explicit ?region=
  const [region, setRegion] = useState<GeoRegionCode>(() => {
    if (typeof window === 'undefined') return 'US';
    const forced = new URLSearchParams(window.location.search).get('region')?.toUpperCase();
    if (forced === 'CN' || forced === 'US' || forced === 'EU' || forced === 'JP') {
      return forced;
    }
    return 'US';
  });
  const [colorMode, setColorMode] = useState<ColorMode>('light');
  const [showRegionMenu, setShowRegionMenu] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', colorMode === 'dark');
  }, [colorMode]);

  const lang = REGION_TO_LANG[region];
  const theme = REGIONAL_THEMES[region][colorMode];
  const t = UI_TEXT[lang];
  const routeSeoH1 = useMemo(
    () => (typeof window === 'undefined' ? getRouteSeoH1('/') : getRouteSeoH1(window.location.pathname)),
    []
  );

  // Honor explicit ?region=CN|US|EU|JP & ?mode=dark|light query overrides without GeoIP auto-flipping
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forcedRegion = params.get('region')?.toUpperCase();
    const forcedMode = params.get('mode')?.toLowerCase();

    if (forcedMode === 'light' || forcedMode === 'dark') {
      setColorMode(forcedMode);
    }

    if (
      forcedRegion === 'CN' ||
      forcedRegion === 'US' ||
      forcedRegion === 'EU' ||
      forcedRegion === 'JP'
    ) {
      setRegion(forcedRegion);
    }
  }, []);

  // Update document lang attribute dynamically for strict language purity
  useEffect(() => {
    document.documentElement.lang =
      lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja' : 'en';
  }, [lang]);

  // Instrument & Tuning State (auto-matches dedicated SEO route path like /ukulele-tuner, /guzheng-tuner, /kalimba-tuner, etc.)
  const initialSelection = useMemo(() => {
    const fallbackPreset = INSTRUMENT_PRESETS[0];
    if (typeof window === 'undefined') {
      return { preset: fallbackPreset, tuning: fallbackPreset.tunings[0] };
    }
    const p = window.location.pathname.toLowerCase();
    if (p.includes('ukulele')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'ukulele') || fallbackPreset;
      return { preset: pr, tuning: pr.tunings[0] };
    }
    if (p.includes('violin')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'violin') || fallbackPreset;
      return { preset: pr, tuning: pr.tunings[0] };
    }
    if (p.includes('guzheng')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'guzheng') || fallbackPreset;
      return { preset: pr, tuning: pr.tunings[0] };
    }
    if (p.includes('bass')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'bass') || fallbackPreset;
      return { preset: pr, tuning: pr.tunings[0] };
    }
    if (p.includes('kalimba')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'kalimba') || fallbackPreset;
      return { preset: pr, tuning: pr.tunings[0] };
    }
    if (p.includes('pipa')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'erhu-pipa') || fallbackPreset;
      const tn = pr.tunings.find((v) => v.id === 'pipa-standard') || pr.tunings[0];
      return { preset: pr, tuning: tn };
    }
    if (p.includes('erhu')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'erhu-pipa') || fallbackPreset;
      const tn = pr.tunings.find((v) => v.id === 'erhu-standard') || pr.tunings[0];
      return { preset: pr, tuning: tn };
    }
    if (p.includes('facgce')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'guitar') || fallbackPreset;
      const tn = pr.tunings.find((v) => v.id === 'guitar-facgce') || pr.tunings[0];
      return { preset: pr, tuning: tn };
    }
    if (p.includes('dadgad')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'guitar') || fallbackPreset;
      const tn = pr.tunings.find((v) => v.id === 'guitar-dadgad') || pr.tunings[0];
      return { preset: pr, tuning: tn };
    }
    if (p.includes('drop-c')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'guitar') || fallbackPreset;
      const tn = pr.tunings.find((v) => v.id === 'guitar-drop-c') || pr.tunings[0];
      return { preset: pr, tuning: tn };
    }
    if (p.includes('oud')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'oud') || fallbackPreset;
      return { preset: pr, tuning: pr.tunings[0] };
    }
    if (p.includes('shamisen')) {
      const pr = INSTRUMENT_PRESETS.find((x) => x.id === 'shamisen') || fallbackPreset;
      return { preset: pr, tuning: pr.tunings[0] };
    }
    return { preset: fallbackPreset, tuning: fallbackPreset.tunings[0] };
  }, []);

  const [selectedPreset, setSelectedPreset] = useState<InstrumentPreset>(
    initialSelection.preset
  );
  const [selectedTuning, setSelectedTuning] = useState<TuningVariant>(
    initialSelection.tuning
  );

  // Default to 'tune-manual' (String-First Workflow: select which string to tune first!)
  const [tunerMode, setTunerMode] = useState<TunerMode>('tune-manual');
  const [autoAdvanceNextString, setAutoAdvanceNextString] = useState<boolean>(false);

  // Calibration, Timbre & Noise Reduction Settings
  const [a4Hz, setA4Hz] = useState<number>(440);
  const [temperament, setTemperament] = useState<TemperamentId>('equal');
  const [notationStyle, setNotationStyle] = useState<NotationStyle>('letter');
  const [dampingMode, setDampingMode] = useState<'fast' | 'balanced' | 'smooth'>('balanced');
  const [noiseGateDb, setNoiseGateDb] = useState<number>(-48);
  const [deepNoiseSuppression, setDeepNoiseSuppression] = useState<boolean>(false);
  const [waveform, setWaveform] = useState<ToneWaveform>('auto-instrument');
  const [toneVolume, setToneVolume] = useState<number>(0.65);
  const [showPitchTrail, setShowPitchTrail] = useState<boolean>(true);
  const [enableLockChime, setEnableLockChime] = useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Target & Stabilized Pitch State
  const [targetMidi, setTargetMidi] = useState<number>(
    initialSelection.tuning?.strings[0]?.midi ?? 40
  );
  const [measuredFreq, setMeasuredFreq] = useState<number | null>(null);
  const [currentFloatMidi, setCurrentFloatMidi] = useState<number>(
    initialSelection.tuning?.strings[0]?.midi ?? 40
  );
  const [centsOffset, setCentsOffset] = useState<number>(0);
  const [hasSignal, setHasSignal] = useState<boolean>(false);
  const [clarity, setClarity] = useState<number>(0);
  const [rmsDb, setRmsDb] = useState<number>(-100);
  const [envelopePhase, setEnvelopePhase] = useState<EnvelopePhase>('idle');
  const [isSustainLocked, setIsSustainLocked] = useState<boolean>(false);
  const [isNoisyEnvironment, setIsNoisyEnvironment] = useState<boolean>(false);
  const [noiseAlertDismissed, setNoiseAlertDismissed] = useState<boolean>(false);
  const [holdProgress, setHoldProgress] = useState<number>(0);
  const [tunedStrings, setTunedStrings] = useState<Set<number>>(new Set());

  // Microphone & Simulation State (never auto-open fullscreen modal on page load — avoids Google intrusive interstitial penalty)
  const [isMicListening, setIsMicListening] = useState<boolean>(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [isMicModalOpen, setIsMicModalOpen] = useState<boolean>(false);

  // Audio & DSP Filter Chain Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const highPassFilterRef = useRef<BiquadFilterNode | null>(null);
  const lowPassFilterRef = useRef<BiquadFilterNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const rafLoopRef = useRef<number | null>(null);
  const pitchProcessorRef = useRef<PitchProcessor>(new PitchProcessor());
  const toneGenRef = useRef<ReferenceToneGenerator>(new ReferenceToneGenerator());
  const holdProgressRef = useRef<{ midi: number; progress: number; chimed: boolean }>({
    midi: 40,
    progress: 0,
    chimed: false,
  });

  // Resolve authentic acoustic instrument timbre
  const resolvedTimbre = useMemo(() => {
    if (waveform !== 'auto-instrument') return waveform;
    return selectedTuning.defaultTimbre || selectedPreset.defaultTimbre || 'acoustic-guitar';
  }, [waveform, selectedTuning, selectedPreset]);

  const activeTimbreLabel = useMemo(() => {
    const found = TIMBRE_OPTIONS.find((item) => item.id === resolvedTimbre);
    return found ? found.name[lang] : '';
  }, [resolvedTimbre, lang]);

  // Keep latest state in refs for inside requestAnimationFrame loop
  const stateRef = useRef({
    tunerMode,
    autoAdvanceNextString,
    selectedPreset,
    selectedTuning,
    targetMidi,
    a4Hz,
    temperament,
    noiseGateDb,
    deepNoiseSuppression,
    enableLockChime,
  });

  useEffect(() => {
    stateRef.current = {
      tunerMode,
      autoAdvanceNextString,
      selectedPreset,
      selectedTuning,
      targetMidi,
      a4Hz,
      temperament,
      noiseGateDb,
      deepNoiseSuppression,
      enableLockChime,
    };

    if (highPassFilterRef.current && lowPassFilterRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      if (tunerMode === 'tune-manual') {
        const targetHz = midiToFrequency(targetMidi, a4Hz, temperament);
        highPassFilterRef.current.frequency.setTargetAtTime(
          Math.max(22, targetHz * 0.68),
          now,
          0.04
        );
        lowPassFilterRef.current.frequency.setTargetAtTime(
          Math.min(2500, targetHz * 1.45),
          now,
          0.04
        );
      } else if (deepNoiseSuppression) {
        highPassFilterRef.current.frequency.setTargetAtTime(
          Math.max(25, selectedPreset.minFreqHz * 0.78),
          now,
          0.04
        );
        lowPassFilterRef.current.frequency.setTargetAtTime(
          Math.min(2500, selectedPreset.maxFreqHz * 1.25),
          now,
          0.04
        );
      } else {
        highPassFilterRef.current.frequency.setTargetAtTime(26, now, 0.04);
        lowPassFilterRef.current.frequency.setTargetAtTime(2200, now, 0.04);
      }
    }
  }, [
    tunerMode,
    autoAdvanceNextString,
    selectedPreset,
    selectedTuning,
    targetMidi,
    a4Hz,
    temperament,
    noiseGateDb,
    deepNoiseSuppression,
    enableLockChime,
  ]);

  const instrumentMidis = useMemo(() => {
    return new Set(selectedTuning.strings.map((s) => s.midi));
  }, [selectedTuning]);

  const matchedString = useMemo(() => {
    return selectedTuning.strings.find((s) => s.midi === targetMidi) || null;
  }, [selectedTuning, targetMidi]);

  const targetNote = useMemo(() => {
    return getNoteInfo(targetMidi, a4Hz, temperament);
  }, [targetMidi, a4Hz, temperament]);

  // Process stabilized pitch & Hold-in-Small-Fluctuation-Zone Confirmation Chime!
  const processDetectedPitch = useCallback(
    (
      freq: number | null,
      lockedMidiFromDetector: number | null,
      conf: number,
      db: number,
      phase: EnvelopePhase,
      sustainLocked: boolean,
      noisyEnv: boolean
    ) => {
      const st = stateRef.current;
      setRmsDb(db);
      setClarity(conf);
      setEnvelopePhase(phase);
      setIsSustainLocked(sustainLocked);
      setIsNoisyEnvironment(noisyEnv);

      if (!freq || freq <= 0) {
        setHasSignal(false);
        setMeasuredFreq(null);
        if (!holdProgressRef.current.chimed) {
          holdProgressRef.current.progress = Math.max(
            0,
            holdProgressRef.current.progress - 1.2
          );
          setHoldProgress(holdProgressRef.current.progress);
        }
        return;
      }

      setHasSignal(true);
      setMeasuredFreq(freq);

      const floatMidi = frequencyToFloatMidi(freq, st.a4Hz);
      setCurrentFloatMidi(floatMidi);

      let chosenMidi = st.targetMidi;

      if (st.tunerMode === 'tune-auto') {
        if (
          st.selectedPreset.id !== 'chromatic' &&
          st.selectedTuning.strings.length > 0
        ) {
          let bestString = st.selectedTuning.strings[0];
          let minDiff = Infinity;
          let currentStringDiff = Infinity;

          for (const str of st.selectedTuning.strings) {
            const strFreq = midiToFrequency(str.midi, st.a4Hz, st.temperament);
            const diffCents = Math.abs(getCentsOffset(freq, strFreq));
            if (str.midi === st.targetMidi) {
              currentStringDiff = diffCents;
            }
            if (diffCents < minDiff) {
              minDiff = diffCents;
              bestString = str;
            }
          }

          if (currentStringDiff <= minDiff + 30) {
            chosenMidi = st.targetMidi;
          } else {
            chosenMidi = bestString.midi;
          }
        } else {
          chosenMidi =
            lockedMidiFromDetector ??
            Math.max(21, Math.min(108, Math.round(floatMidi)));
        }
        if (chosenMidi !== st.targetMidi) {
          setTargetMidi(chosenMidi);
          holdProgressRef.current = { midi: chosenMidi, progress: 0, chimed: false };
          setHoldProgress(0);
        }
      }

      const targetHz = midiToFrequency(chosenMidi, st.a4Hz, st.temperament);
      const rawCents = getCentsOffset(freq, targetHz);
      const clampedCents = Math.max(-50, Math.min(50, rawCents));
      setCentsOffset(clampedCents);

      if (holdProgressRef.current.midi !== chosenMidi) {
        holdProgressRef.current = { midi: chosenMidi, progress: 0, chimed: false };
      }

      if (Math.abs(rawCents) <= 5.5 && phase !== 'attack') {
        if (!holdProgressRef.current.chimed) {
          const nextProg = Math.min(100, holdProgressRef.current.progress + 2.2);
          holdProgressRef.current.progress = nextProg;
          setHoldProgress(nextProg);

          if (nextProg >= 100) {
            holdProgressRef.current.chimed = true;
            if (st.enableLockChime) {
              toneGenRef.current.playLockChime();
            }
            setTunedStrings((prev) => {
              const next = new Set(prev);
              next.add(chosenMidi);
              if (st.autoAdvanceNextString) {
                setTimeout(() => {
                  const nextUntuned = st.selectedTuning.strings.find(
                    (s) => s.midi !== chosenMidi && !next.has(s.midi)
                  );
                  if (nextUntuned) {
                    setTargetMidi(nextUntuned.midi);
                    setCurrentFloatMidi(nextUntuned.midi);
                    holdProgressRef.current = {
                      midi: nextUntuned.midi,
                      progress: 0,
                      chimed: false,
                    };
                    setHoldProgress(0);
                  }
                }, 1300);
              }
              return next;
            });
          }
        }
      } else if (!holdProgressRef.current.chimed) {
        const decayStep = Math.abs(rawCents) <= 10 ? 0.5 : 1.5;
        holdProgressRef.current.progress = Math.max(
          0,
          holdProgressRef.current.progress - decayStep
        );
        setHoldProgress(holdProgressRef.current.progress);
      }
    },
    []
  );

  // Stop Microphone
  const stopMicrophone = useCallback(() => {
    if (rafLoopRef.current) {
      cancelAnimationFrame(rafLoopRef.current);
      rafLoopRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    highPassFilterRef.current = null;
    lowPassFilterRef.current = null;
    pitchProcessorRef.current.reset();
    setIsMicListening(false);
    setHasSignal(false);
    setMeasuredFreq(null);
    setRmsDb(-100);
    setEnvelopePhase('idle');
    setIsSustainLocked(false);
  }, []);

  // Start Microphone Listening
  const startMicrophone = useCallback(async () => {
    setMicError(null);
    setIsSimulating(false);
    toneGenRef.current.stopContinuous();
    if (tunerMode === 'sound-it') {
      setTunerMode('tune-manual');
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          autoGainControl: false,
          noiseSuppression: false,
          channelCount: 1,
        },
      });

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      const source = audioCtx.createMediaStreamSource(stream);

      const humNotch = audioCtx.createBiquadFilter();
      humNotch.type = 'notch';
      humNotch.frequency.value = 50;
      humNotch.Q.value = 10;

      const targetHz = midiToFrequency(
        stateRef.current.targetMidi,
        stateRef.current.a4Hz,
        stateRef.current.temperament
      );

      const highPass = audioCtx.createBiquadFilter();
      highPass.type = 'highpass';
      highPass.Q.value = 0.707;
      highPass.frequency.value =
        stateRef.current.tunerMode === 'tune-manual'
          ? Math.max(22, targetHz * 0.68)
          : 26;

      const lowPass = audioCtx.createBiquadFilter();
      lowPass.type = 'lowpass';
      lowPass.Q.value = 0.707;
      lowPass.frequency.value =
        stateRef.current.tunerMode === 'tune-manual'
          ? Math.min(2500, targetHz * 1.45)
          : 2200;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0;

      source.connect(humNotch);
      humNotch.connect(highPass);
      highPass.connect(lowPass);
      lowPass.connect(analyser);

      audioCtxRef.current = audioCtx;
      analyserRef.current = analyser;
      highPassFilterRef.current = highPass;
      lowPassFilterRef.current = lowPass;
      mediaStreamRef.current = stream;
      pitchProcessorRef.current.reset();
      setIsMicListening(true);
      setIsMicModalOpen(false);

      const buffer = new Float32Array(analyser.fftSize);
      const analyzeLoop = () => {
        if (!analyserRef.current || !audioCtxRef.current) return;
        analyserRef.current.getFloatTimeDomainData(buffer);
        const st = stateRef.current;
        const expectedHz =
          st.tunerMode === 'tune-manual'
            ? midiToFrequency(st.targetMidi, st.a4Hz, st.temperament)
            : null;

        const result = pitchProcessorRef.current.detect(
          buffer,
          audioCtxRef.current.sampleRate,
          st.noiseGateDb,
          st.deepNoiseSuppression,
          st.deepNoiseSuppression
            ? Math.max(25, st.selectedPreset.minFreqHz * 0.72)
            : 27.5,
          st.deepNoiseSuppression
            ? Math.min(2200, st.selectedPreset.maxFreqHz * 1.35)
            : 2200,
          expectedHz
        );
        processDetectedPitch(
          result.frequency,
          result.lockedMidi,
          result.clarity,
          result.rmsDb,
          result.envelopePhase,
          result.isSustainLocked,
          result.isNoisyEnvironment
        );
        rafLoopRef.current = requestAnimationFrame(analyzeLoop);
      };

      rafLoopRef.current = requestAnimationFrame(analyzeLoop);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'NotAllowedError: Microphone permission denied';
      setMicError(message);
      setIsMicListening(false);
      setIsMicModalOpen(true);
    }
  }, [processDetectedPitch, tunerMode]);

  useEffect(() => {
    if (activeTool !== 'tuner') {
      if (isMicListening) stopMicrophone();
      setIsSimulating(false);
      toneGenRef.current.stopContinuous();
    }
  }, [activeTool, isMicListening, stopMicrophone]);

  // Interactive Simulation Mode
  useEffect(() => {
    if (!isSimulating) return;
    let simFrame = 0;
    let rafId: number;
    holdProgressRef.current = {
      midi: stateRef.current.targetMidi,
      progress: 0,
      chimed: false,
    };
    setHoldProgress(0);

    const runSimulation = () => {
      simFrame += 1;
      const st = stateRef.current;
      const baseHz = midiToFrequency(st.targetMidi, st.a4Hz, st.temperament);

      const cycle = (simFrame % 360) / 360;
      let simCents = 0;
      let phase: EnvelopePhase = 'sustain';
      const sustainLocked = true;

      if (cycle < 0.35) {
        const progress = cycle / 0.35;
        simCents = -16 * (1 - progress) + Math.sin(simFrame * 0.08) * 0.4;
      } else if (cycle < 0.88) {
        simCents = Math.sin(simFrame * 0.07) * 1.6;
      } else {
        phase = 'decay';
        simCents = 0.2;
      }

      const simFreq = baseHz * Math.pow(2, simCents / 1200);
      const simDb = phase === 'decay' ? -36 : -18 + Math.sin(simFrame * 0.06) * 1.5;
      processDetectedPitch(
        simFreq,
        st.targetMidi,
        0.96,
        simDb,
        phase,
        sustainLocked,
        false
      );

      rafId = requestAnimationFrame(runSimulation);
    };

    rafId = requestAnimationFrame(runSimulation);
    return () => cancelAnimationFrame(rafId);
  }, [isSimulating, processDetectedPitch]);

  // Handle Sound It continuous reference tone mode
  useEffect(() => {
    if (tunerMode === 'sound-it' && activeTool === 'tuner') {
      if (isMicListening) {
        stopMicrophone();
      }
      setIsSimulating(false);
      const hz = midiToFrequency(targetMidi, a4Hz, temperament);
      toneGenRef.current.startContinuous(hz, resolvedTimbre, toneVolume);
    } else {
      toneGenRef.current.stopContinuous();
    }
    return () => {
      toneGenRef.current.stopContinuous();
    };
  }, [tunerMode, activeTool]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (tunerMode === 'sound-it') {
      const hz = midiToFrequency(targetMidi, a4Hz, temperament);
      toneGenRef.current.updateFrequency(hz);
    }
  }, [targetMidi, a4Hz, temperament, tunerMode]);

  useEffect(() => {
    if (tunerMode === 'sound-it') {
      toneGenRef.current.updateTimbre(resolvedTimbre);
    }
  }, [resolvedTimbre, tunerMode]);

  useEffect(() => {
    if (tunerMode === 'sound-it') {
      toneGenRef.current.updateVolume(toneVolume);
    }
  }, [toneVolume, tunerMode]);

  const handleSelectPreset = (preset: InstrumentPreset) => {
    setSelectedPreset(preset);
    const firstTuning = preset.tunings[0];
    setSelectedTuning(firstTuning);
    setTunedStrings(new Set());
    if (firstTuning.strings.length > 0) {
      const initialStr = firstTuning.strings[0];
      setTargetMidi(initialStr.midi);
      setCurrentFloatMidi(initialStr.midi);
      holdProgressRef.current = { midi: initialStr.midi, progress: 0, chimed: false };
      setHoldProgress(0);
      pitchProcessorRef.current.reset();
      const timbre =
        waveform !== 'auto-instrument'
          ? waveform
          : firstTuning.defaultTimbre || preset.defaultTimbre;
      if (!isMicListening && tunerMode !== 'sound-it') {
        const hz = midiToFrequency(initialStr.midi, a4Hz, temperament);
        toneGenRef.current.triggerPluck(hz, toneVolume, timbre);
      }
    }
  };

  const handleSelectTuning = (tuning: TuningVariant) => {
    setSelectedTuning(tuning);
    setTunedStrings(new Set());
    if (tuning.strings.length > 0) {
      const first = tuning.strings[0];
      setTargetMidi(first.midi);
      setCurrentFloatMidi(first.midi);
      holdProgressRef.current = { midi: first.midi, progress: 0, chimed: false };
      setHoldProgress(0);
      pitchProcessorRef.current.reset();
    }
  };

  const handleSelectString = (str: StringSpec, playPreview: boolean) => {
    setTargetMidi(str.midi);
    setCurrentFloatMidi(str.midi);
    setCentsOffset(0);
    holdProgressRef.current = {
      midi: str.midi,
      progress: tunedStrings.has(str.midi) ? 100 : 0,
      chimed: tunedStrings.has(str.midi),
    };
    setHoldProgress(tunedStrings.has(str.midi) ? 100 : 0);
    pitchProcessorRef.current.reset();

    if (tunerMode === 'tune-auto') {
      setTunerMode('tune-manual');
    }

    const hz = midiToFrequency(str.midi, a4Hz, temperament);
    if (tunerMode === 'sound-it') {
      toneGenRef.current.updateFrequency(hz);
    } else if (playPreview && !isMicListening) {
      toneGenRef.current.triggerPluck(hz, toneVolume, resolvedTimbre);
    }
  };

  const handleSelectTapeMidi = (midi: number) => {
    setTargetMidi(midi);
    setCurrentFloatMidi(midi);
    setCentsOffset(0);
    holdProgressRef.current = { midi, progress: 0, chimed: false };
    setHoldProgress(0);
    pitchProcessorRef.current.reset();
    const hz = midiToFrequency(midi, a4Hz, temperament);
    if (tunerMode === 'tune-auto') {
      setTunerMode('tune-manual');
    }
    if (tunerMode !== 'sound-it' && !isMicListening) {
      toneGenRef.current.triggerPluck(hz, toneVolume, resolvedTimbre);
    }
  };

  const handleResetDefaults = () => {
    setA4Hz(440);
    setTemperament('equal');
    setNotationStyle('letter');
    setDampingMode('balanced');
    setNoiseGateDb(-48);
    setDeepNoiseSuppression(false);
    setWaveform('auto-instrument');
    setToneVolume(0.65);
    setShowPitchTrail(true);
    setEnableLockChime(true);
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between pb-safe transition-colors duration-300"
      style={{
        backgroundColor: theme.bgPrimary,
        color: theme.textPrimary,
      }}
    >
      {/* Top Header & Multi-Tool Suite Navigation */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md border-b px-3 sm:px-6 pt-2 pb-1.5 transition-colors duration-300"
        style={{
          backgroundColor: theme.bgHeader,
          borderColor: theme.borderPrimary,
        }}
      >
        <div className="max-w-7xl mx-auto space-y-1.5">
          {/* Row 1: Brand, IP Region Switcher, Day/Night Toggle & Quick Controls */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            {/* Brand Logo + Region + Day/Night Switcher */}
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: `${theme.accentHex}20`,
                  borderColor: `${theme.accentHex}66`,
                }}
              >
                <Radio className="w-4 h-4" style={{ color: theme.accentHex }} />
              </div>
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <a
                    href="/"
                    className="text-xs sm:text-base font-extrabold tracking-tight hover:opacity-90"
                  >
                    {t.brandName}{' '}
                    <span
                      className="font-mono"
                      style={{ color: theme.accentHex }}
                    >
                      {t.brandTag}
                    </span>
                  </a>

                  {/* Geo Region Selector Pill */}
                  <div className="relative">
                    <button
                      id="region-selector-btn"
                      type="button"
                      onClick={() => setShowRegionMenu((v) => !v)}
                      className="px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-semibold border flex items-center gap-1 transition-all"
                      style={{
                        backgroundColor: `${theme.secondaryHex}18`,
                        borderColor: `${theme.secondaryHex}55`,
                        color: theme.secondaryHex,
                      }}
                    >
                      <Globe className="w-3 h-3 shrink-0" />
                      <span className="truncate max-w-[115px] sm:max-w-none">
                        {t.regionName[region]}
                      </span>
                    </button>

                    {showRegionMenu && (
                      <div
                        className="absolute left-0 mt-1.5 w-60 rounded-xl border p-2 shadow-2xl z-50 space-y-1 text-xs"
                        style={{
                          backgroundColor: theme.bgCard,
                          borderColor: theme.borderPrimary,
                          color: theme.textPrimary,
                        }}
                      >
                        <div
                          className="px-2 py-1 text-[10px] font-semibold border-b"
                          style={{
                            borderColor: theme.borderPrimary,
                            color: theme.textSecondary,
                          }}
                        >
                          {t.regionMenuTitle}
                        </div>
                        {(['CN', 'US', 'EU', 'JP'] as GeoRegionCode[]).map(
                          (regCode) => (
                            <button
                              key={regCode}
                              type="button"
                              onClick={() => {
                                setRegion(regCode);
                                setShowRegionMenu(false);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition-colors"
                              style={{
                                backgroundColor:
                                  region === regCode
                                    ? `${theme.accentHex}22`
                                    : 'transparent',
                              }}
                            >
                              <span>{t.regionName[regCode]}</span>
                              <span
                                className="w-3 h-3 rounded-full border shrink-0"
                                style={{
                                  backgroundColor:
                                    REGIONAL_THEMES[regCode][colorMode]
                                      .accentHex,
                                  borderColor: theme.borderPrimary,
                                }}
                              />
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>

                  {/* Day / Night (Light / Dark) Mode Toggle for EVERY Region! */}
                  <button
                    id="color-mode-toggle-btn"
                    type="button"
                    onClick={() =>
                      setColorMode((m) => (m === 'dark' ? 'light' : 'dark'))
                    }
                    className="px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-semibold border flex items-center gap-1 transition-all"
                    style={{
                      backgroundColor: theme.bgSubtle,
                      borderColor: theme.borderPrimary,
                      color: theme.textPrimary,
                    }}
                    title={
                      colorMode === 'dark' ? t.switchToLight : t.switchToDark
                    }
                  >
                    {colorMode === 'dark' ? (
                      <>
                        <Sun
                          className="w-3 h-3"
                          style={{ color: theme.warnHex }}
                        />
                        <span>{t.modeLight}</span>
                      </>
                    ) : (
                      <>
                        <Moon
                          className="w-3 h-3"
                          style={{ color: theme.secondaryHex }}
                        />
                        <span>{t.modeDark}</span>
                      </>
                    )}
                  </button>
                </div>
                <h1
                  className="text-[11px] sm:text-xs font-bold leading-snug mt-0.5"
                  style={{ color: theme.textSecondary }}
                >
                  {lang === 'en' ? routeSeoH1 : t.seoH1}
                </h1>
              </div>
            </div>

            {/* Right Action Controls */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              {activeTool === 'tuner' && (
                <button
                  type="button"
                  onClick={() => setDeepNoiseSuppression((v) => !v)}
                  className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold border flex items-center gap-1 transition-all"
                  style={{
                    backgroundColor: deepNoiseSuppression
                      ? `${theme.accentHex}22`
                      : theme.bgCard,
                    borderColor: deepNoiseSuppression
                      ? theme.accentHex
                      : theme.borderPrimary,
                    color: deepNoiseSuppression
                      ? theme.accentHex
                      : theme.textSecondary,
                  }}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {deepNoiseSuppression
                      ? t.noiseReductionOn
                      : t.noiseReductionOff}
                  </span>
                </button>
              )}

              {activeTool === 'tuner' && (
                <button
                  type="button"
                  onClick={() => {
                    if (isSimulating) {
                      setIsSimulating(false);
                      setHasSignal(false);
                      setMeasuredFreq(null);
                      setEnvelopePhase('idle');
                    } else {
                      if (isMicListening) stopMicrophone();
                      if (tunerMode === 'sound-it') setTunerMode('tune-manual');
                      setIsSimulating(true);
                    }
                  }}
                  className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium border flex items-center gap-1 transition-all"
                  style={{
                    backgroundColor: isSimulating
                      ? `${theme.warnHex}22`
                      : theme.bgCard,
                    borderColor: isSimulating
                      ? theme.warnHex
                      : theme.borderPrimary,
                    color: isSimulating ? theme.warnHex : theme.textSecondary,
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {isSimulating ? t.simOn : t.simOff}
                  </span>
                </button>
              )}

              {activeTool === 'tuner' && (
                <button
                  type="button"
                  onClick={() => {
                    if (isMicListening) {
                      stopMicrophone();
                    } else {
                      startMicrophone();
                    }
                  }}
                  className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border transition-all"
                  style={{
                    backgroundColor: isMicListening
                      ? theme.accentHex
                      : `${theme.accentHex}22`,
                    borderColor: theme.accentHex,
                    color: isMicListening ? '#ffffff' : theme.accentHex,
                  }}
                >
                  {isMicListening ? (
                    <>
                      <Mic className="w-3.5 h-3.5 animate-pulse" />
                      <span>{t.micOn}</span>
                    </>
                  ) : (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      <span>{t.micOff}</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="p-1.5 sm:p-2 rounded-xl border transition-colors"
                style={{
                  backgroundColor: theme.bgCard,
                  borderColor: theme.borderPrimary,
                  color: theme.textPrimary,
                }}
                aria-label={t.settingsTitle}
              >
                <Sliders className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Row 2: 5-in-1 Music Tool Suite Switcher Tabs */}
          <nav
            aria-label={t.tabTuner}
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5"
          >
            {[
              { id: 'tuner', label: t.tabTuner, icon: Gauge },
              {
                id: 'tone-generator',
                label: lang === 'zh' ? '频率发生器' : lang === 'ja' ? '周波数発振器' : 'Tone Gen',
                icon: Radio,
              },
              {
                id: 'vocal-range',
                label: lang === 'zh' ? '音域测试' : lang === 'ja' ? '音域測定' : 'Vocal Range',
                icon: Music2,
              },
              {
                id: 'classroom-noise',
                label: lang === 'zh' ? '教室音量屏' : lang === 'ja' ? '教室音量計' : 'Classroom dB',
                icon: Sparkles,
              },
              { id: 'metronome', label: t.tabMetronome, icon: Timer },
              { id: 'chords', label: t.tabChords, icon: Guitar },
              { id: 'ear-trainer', label: t.tabEar, icon: Headphones },
              { id: 'decibel', label: t.tabDecibel, icon: BarChart3 },
            ].map((tab) => {
              const IconComp = tab.icon;
              const active = activeTool === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTool(tab.id as ActiveToolTab)}
                  className="shrink-0 px-2.5 sm:px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1 border transition-all"
                  style={{
                    backgroundColor: active ? theme.accentHex : theme.bgCard,
                    borderColor: active ? theme.accentHex : theme.borderPrimary,
                    color: active ? '#ffffff' : theme.textSecondary,
                  }}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Responsive Workbench Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-2.5 sm:px-6 py-2 sm:py-3 flex flex-col justify-between gap-2.5">
        {activeTool === 'tuner' && (
          <>
            {/* Smart Noisy Environment Alert Banner */}
            {isMicListening &&
              isNoisyEnvironment &&
              !deepNoiseSuppression &&
              !noiseAlertDismissed && (
                <div
                  className="rounded-xl border px-3.5 py-2 text-xs flex flex-wrap items-center justify-between gap-2 shadow-md"
                  style={{
                    backgroundColor: `${theme.warnHex}20`,
                    borderColor: theme.warnHex,
                    color: theme.textPrimary,
                  }}
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert
                      className="w-4 h-4 shrink-0"
                      style={{ color: theme.warnHex }}
                    />
                    <span>
                      <strong>{t.noisyAlertTitle}</strong>
                      {t.noisyAlertDesc}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDeepNoiseSuppression(true)}
                      className="px-3 py-1 rounded-lg text-white font-bold transition-colors"
                      style={{ backgroundColor: theme.warnHex }}
                    >
                      {t.noisyAlertBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNoiseAlertDismissed(true)}
                      className="px-1.5"
                      style={{ color: theme.textSecondary }}
                    >
                      {t.ignoreBtn}
                    </button>
                  </div>
                </div>
              )}

            {micError && (
              <div
                className="rounded-xl border px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2"
                style={{
                  backgroundColor: `${theme.dangerHex}20`,
                  borderColor: theme.dangerHex,
                  color: theme.dangerHex,
                }}
              >
                <div className="space-y-0.5">
                  <div className="font-bold">{t.micModalErrorTitle}</div>
                  <div className="opacity-90">{t.micModalErrorSteps}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startMicrophone()}
                    className="px-3 py-1 rounded-lg font-bold text-white"
                    style={{ backgroundColor: theme.dangerHex }}
                  >
                    {t.micModalRetryBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMicError(null)}
                    className="px-1.5 font-semibold"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {!isMicListening &&
              !isSimulating &&
              tunerMode !== 'sound-it' &&
              !micError && (
                <div
                  className="rounded-xl border px-3.5 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
                  style={{
                    backgroundColor: `${theme.accentHex}16`,
                    borderColor: `${theme.accentHex}66`,
                    color: theme.textPrimary,
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Mic
                      className="w-4 h-4 shrink-0 animate-pulse"
                      style={{ color: theme.accentHex }}
                    />
                    <span>{t.micBannerPrompt}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMicModalOpen(true)}
                    className="px-3 py-1 rounded-lg font-bold text-white shrink-0 transition-opacity hover:opacity-95"
                    style={{ backgroundColor: theme.accentHex }}
                  >
                    {t.micBannerBtn}
                  </button>
                </div>
              )}

            {/*
              Responsive Layout:
              - On Mobile (<1024px): String Selector Panel is FIRST (order-1) right at the top of the first screen,
                followed immediately by the Dial Meter (order-2), so BOTH fit 100% inside the first screen (<667px)!
              - On Desktop (>=1024px): 12-col side-by-side Workbench (Left 7 cols: Dial + Tape + Modes | Right 5 cols: String Selector)
            */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-4 items-start">
              {/* String Selector Panel: order-1 on mobile (visible immediately at top of first screen!), order-2 on desktop */}
              <div className="order-1 lg:order-2 lg:col-span-5">
                <InstrumentStringsPanel
                  selectedPreset={selectedPreset}
                  selectedTuning={selectedTuning}
                  targetMidi={targetMidi}
                  a4Hz={a4Hz}
                  temperament={temperament}
                  isManualLocked={tunerMode === 'tune-manual'}
                  autoAdvanceNextString={autoAdvanceNextString}
                  tunedStrings={tunedStrings}
                  theme={theme}
                  lang={lang}
                  onSelectPreset={handleSelectPreset}
                  onSelectTuning={handleSelectTuning}
                  onSelectString={handleSelectString}
                  onToggleAutoAdvance={() => setAutoAdvanceNextString((v) => !v)}
                  onResetTunedStrings={() => {
                    setTunedStrings(new Set());
                    holdProgressRef.current = {
                      midi: targetMidi,
                      progress: 0,
                      chimed: false,
                    };
                    setHoldProgress(0);
                  }}
                />
              </div>

              {/* Dial Meter + Scrolling Tape + Mode Buttons: order-2 on mobile (also inside first screen!), order-1 on desktop */}
              <div className="order-2 lg:order-1 lg:col-span-7 space-y-2.5 sm:space-y-3">
                <GStringsDialMeter
                  targetNote={targetNote}
                  measuredFreq={measuredFreq}
                  centsOffset={centsOffset}
                  hasSignal={hasSignal}
                  clarity={clarity}
                  rmsDb={rmsDb}
                  envelopePhase={envelopePhase}
                  isSustainLocked={isSustainLocked}
                  deepNoiseSuppression={deepNoiseSuppression}
                  dampingMode={dampingMode}
                  notationStyle={notationStyle}
                  showPitchTrail={showPitchTrail}
                  matchedStringLabel={
                    matchedString ? matchedString.label[lang] : null
                  }
                  activeTimbreLabel={activeTimbreLabel}
                  isManualLocked={tunerMode === 'tune-manual'}
                  isSoundItMode={tunerMode === 'sound-it'}
                  holdProgress={holdProgress}
                  isCurrentStringTuned={tunedStrings.has(targetMidi)}
                  theme={theme}
                  lang={lang}
                />

                {/* Dynamic Instrument-Specific Physical Tuning Guidance */}
                {(() => {
                  const guide = getPhysicalTuningGuidance(
                    selectedPreset.id,
                    selectedTuning.id,
                    hasSignal,
                    centsOffset,
                    lang
                  );
                  const badgeColor =
                    guide.tone === 'flat'
                      ? theme.warnHex
                      : guide.tone === 'sharp'
                      ? theme.dangerHex
                      : theme.accentHex;
                  return (
                    <div
                      id="instrument-tuning-guide"
                      className="rounded-xl border px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 transition-colors duration-200"
                      style={{
                        backgroundColor: `${badgeColor}14`,
                        borderColor: `${badgeColor}55`,
                        color: theme.textPrimary,
                      }}
                    >
                      <span
                        className="inline-flex items-center self-start sm:self-center shrink-0 px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-extrabold tracking-tight text-white"
                        style={{ backgroundColor: badgeColor }}
                      >
                        {guide.badge}
                      </span>
                      <span className="leading-snug opacity-95">
                        {guide.text}
                      </span>
                    </div>
                  );
                })()}

                <ScrollingNoteTape
                  currentFloatMidi={currentFloatMidi}
                  targetMidi={targetMidi}
                  a4Hz={a4Hz}
                  temperament={temperament}
                  notationStyle={notationStyle}
                  instrumentMidis={instrumentMidis}
                  onSelectMidi={handleSelectTapeMidi}
                  hasSignal={hasSignal}
                  isSoundItMode={tunerMode === 'sound-it'}
                  theme={theme}
                  lang={lang}
                />

                {/* 3-Button Mode Bar */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTunerMode('tune-manual');
                      if (!isMicListening && !isSimulating) {
                        startMicrophone();
                      }
                    }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2.5 rounded-xl font-bold text-xs sm:text-sm border transition-all"
                    style={{
                      backgroundColor:
                        tunerMode === 'tune-manual'
                          ? `${theme.accentHex}24`
                          : theme.bgCard,
                      borderColor:
                        tunerMode === 'tune-manual'
                          ? theme.accentHex
                          : theme.borderPrimary,
                      color:
                        tunerMode === 'tune-manual'
                          ? theme.accentHex
                          : theme.textSecondary,
                    }}
                  >
                    <Crosshair className="w-4 h-4 shrink-0" />
                    <div className="text-center sm:text-left">
                      <div>{t.modeManualTitle}</div>
                      <div className="text-[10px] font-normal opacity-80">
                        {t.modeManualSub}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTunerMode('tune-auto');
                      if (!isMicListening && !isSimulating) {
                        startMicrophone();
                      }
                    }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2.5 rounded-xl font-bold text-xs sm:text-sm border transition-all"
                    style={{
                      backgroundColor:
                        tunerMode === 'tune-auto'
                          ? `${theme.secondaryHex}24`
                          : theme.bgCard,
                      borderColor:
                        tunerMode === 'tune-auto'
                          ? theme.secondaryHex
                          : theme.borderPrimary,
                      color:
                        tunerMode === 'tune-auto'
                          ? theme.secondaryHex
                          : theme.textSecondary,
                    }}
                  >
                    <Wand2 className="w-4 h-4 shrink-0" />
                    <div className="text-center sm:text-left">
                      <div>{t.modeAutoTitle}</div>
                      <div className="text-[10px] font-normal opacity-80">
                        {t.modeAutoSub}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (tunerMode === 'sound-it') {
                        setTunerMode('tune-manual');
                      } else {
                        setTunerMode('sound-it');
                      }
                    }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2.5 rounded-xl font-bold text-xs sm:text-sm border transition-all"
                    style={{
                      backgroundColor:
                        tunerMode === 'sound-it'
                          ? `${theme.warnHex}24`
                          : theme.bgCard,
                      borderColor:
                        tunerMode === 'sound-it'
                          ? theme.warnHex
                          : theme.borderPrimary,
                      color:
                        tunerMode === 'sound-it'
                          ? theme.warnHex
                          : theme.textSecondary,
                    }}
                  >
                    {tunerMode === 'sound-it' ? (
                      <Volume2 className="w-4 h-4 shrink-0 animate-bounce" />
                    ) : (
                      <VolumeX className="w-4 h-4 shrink-0" />
                    )}
                    <div className="text-center sm:text-left">
                      <div>{t.modeSoundTitle}</div>
                      <div className="text-[10px] font-normal opacity-80">
                        {t.modeSoundSub}
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTool === 'tone-generator' && (
          <ToneGeneratorTool theme={theme} lang={lang} />
        )}
        {activeTool === 'vocal-range' && (
          <VocalRangeTestTool a4Hz={a4Hz} theme={theme} lang={lang} />
        )}
        {activeTool === 'classroom-noise' && (
          <ClassroomNoiseMeterTool theme={theme} lang={lang} />
        )}
        {activeTool === 'metronome' && (
          <MetronomeTool theme={theme} lang={lang} />
        )}
        {activeTool === 'chords' && (
          <ChordLibraryTool a4Hz={a4Hz} theme={theme} lang={lang} />
        )}
        {activeTool === 'ear-trainer' && (
          <EarTrainerTool a4Hz={a4Hz} theme={theme} lang={lang} />
        )}
        {activeTool === 'decibel' && (
          <DecibelMeterTool theme={theme} lang={lang} />
        )}
      </main>

      {/* SEO Structured Guide, Tuning Reference Table, FAQ & Compliance Footer */}
      <SeoKnowledgeFooter theme={theme} lang={lang} />

      {/* Microphone / Recording Permission Prompt Modal (Localized to Page Language) */}
      <MicPermissionModal
        isOpen={isMicModalOpen}
        hasError={Boolean(micError)}
        errorDetail={micError}
        theme={theme}
        lang={lang}
        region={region}
        onChangeRegion={(reg) => setRegion(reg)}
        onAllowMic={() => {
          startMicrophone();
        }}
        onUseReferenceTone={() => {
          setMicError(null);
          setIsMicModalOpen(false);
          setTunerMode('sound-it');
        }}
        onClose={() => {
          setIsMicModalOpen(false);
        }}
      />

      {/* Pro Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        a4Hz={a4Hz}
        onChangeA4Hz={setA4Hz}
        temperament={temperament}
        onChangeTemperament={setTemperament}
        notationStyle={notationStyle}
        onChangeNotationStyle={setNotationStyle}
        dampingMode={dampingMode}
        onChangeDampingMode={setDampingMode}
        noiseGateDb={noiseGateDb}
        onChangeNoiseGateDb={setNoiseGateDb}
        deepNoiseSuppression={deepNoiseSuppression}
        onChangeDeepNoiseSuppression={setDeepNoiseSuppression}
        waveform={waveform}
        onChangeWaveform={setWaveform}
        toneVolume={toneVolume}
        onChangeToneVolume={setToneVolume}
        showPitchTrail={showPitchTrail}
        onChangeShowPitchTrail={setShowPitchTrail}
        enableLockChime={enableLockChime}
        onChangeEnableLockChime={setEnableLockChime}
        onResetDefaults={handleResetDefaults}
        theme={theme}
        lang={lang}
      />
    </div>
  );
};

export default App;
