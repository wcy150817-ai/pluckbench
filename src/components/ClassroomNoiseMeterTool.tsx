import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Bell,
  BellOff,
  Maximize2,
  Minimize2,
  Sparkles,
  RotateCcw,
  Star,
  ShieldCheck,
} from 'lucide-react';
import { ThemePalette, SupportedLang } from '../i18n/localeTheme';

interface ClassroomNoiseMeterToolProps {
  theme: ThemePalette;
  lang: SupportedLang;
}

type BallTheme = 'bubbles' | 'emojis' | 'stars';

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  emoji: string;
}

const BALL_COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899', '#14b8a6', '#3b82f6'];
const EMOJI_SET = ['😊', '🎵', '⭐', '🦋', '🌈', '🐝', '🎈', '🍀'];
const STAR_SET = ['⭐', '🌟', '✨', '🪐', '🚀', '☄️', '🌙', '💫'];

const CLASSROOM_PRESETS = [
  { id: 'silent', label: { en: '🤫 Silent Reading', zh: '🤫 安静阅读', ja: '🤫 静かな読書' }, db: 52 },
  { id: 'group', label: { en: '💬 Group Work', zh: '💬 小组讨论', ja: '💬 グループ学習' }, db: 65 },
  { id: 'active', label: { en: '🎨 Activity Time', zh: '🎨 自由活动', ja: '🎨 アクティビティ' }, db: 76 },
];

export const ClassroomNoiseMeterTool: React.FC<ClassroomNoiseMeterToolProps> = ({
  theme,
  lang,
}) => {
  const [isMicOn, setIsMicOn] = useState(false);
  const [isDemoOn, setIsDemoOn] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [currentDb, setCurrentDb] = useState<number>(38);
  const [peakDb, setPeakDb] = useState<number>(38);
  const [thresholdDb, setThresholdDb] = useState<number>(65);
  const [sensitivity, setSensitivity] = useState<number>(1.2);
  const [chimeEnabled, setChimeEnabled] = useState<boolean>(true);
  const [ballTheme, setBallTheme] = useState<BallTheme>('bubbles');
  const [quietSeconds, setQuietSeconds] = useState<number>(0);
  const [starsEarned, setStarsEarned] = useState<number>(0);
  const [loudAlerts, setLoudAlerts] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animRef = useRef<number | null>(null);
  const ballsRef = useRef<Ball[]>([]);
  const dbRef = useRef<number>(38);
  const lastChimeRef = useRef<number>(0);

  const thresholdRef = useRef(thresholdDb);
  const sensRef = useRef(sensitivity);
  const chimeRef = useRef(chimeEnabled);
  const themeStyleRef = useRef(ballTheme);
  const isLightRef = useRef(theme.isLight);

  useEffect(() => { thresholdRef.current = thresholdDb; }, [thresholdDb]);
  useEffect(() => { sensRef.current = sensitivity; }, [sensitivity]);
  useEffect(() => { chimeRef.current = chimeEnabled; }, [chimeEnabled]);
  useEffect(() => { themeStyleRef.current = ballTheme; }, [ballTheme]);
  useEffect(() => { isLightRef.current = theme.isLight; }, [theme.isLight]);

  const playGentleBell = useCallback(() => {
    const nowMs = Date.now();
    if (nowMs - lastChimeRef.current < 4500) return;
    lastChimeRef.current = nowMs;
    setLoudAlerts((n) => n + 1);

    if (!chimeRef.current) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [659.25, 523.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.16);
        gain.gain.setValueAtTime(0.001, now + idx * 0.16);
        gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.16 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.16 + 0.48);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.52);
      });
      setTimeout(() => ctx.close().catch(() => {}), 900);
    } catch {
      // ignore audio error
    }
  }, []);

  const stopMic = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setIsMicOn(false);
  }, []);

  const startMic = useCallback(async () => {
    setMicError(null);
    setIsDemoOn(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      setIsMicOn(true);
    } catch {
      setMicError(
        lang === 'zh'
          ? '未获得麦克风权限，请点击地址栏允许麦克风，或先点击「演示声音」体验弹跳球效果。'
          : 'Microphone access was blocked. Allow mic permission in your browser, or click "Try Demo Noise" to preview the bouncing balls.'
      );
    }
  }, [lang]);

  // Quiet streak timer (awards a Star every 30s below threshold while active)
  useEffect(() => {
    if (!isMicOn && !isDemoOn) return;
    const timer = window.setInterval(() => {
      if (dbRef.current <= thresholdRef.current) {
        setQuietSeconds((prev) => {
          const next = prev + 1;
          if (next > 0 && next % 30 === 0) {
            setStarsEarned((s) => s + 1);
          }
          return next;
        });
      } else {
        setQuietSeconds(0);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isMicOn, isDemoOn]);

  // Physics Bouncing Balls + Live Audio Sampling Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const initBalls = (w: number, h: number) => {
      const arr: Ball[] = [];
      for (let i = 0; i < 24; i++) {
        const r = 16 + (i % 4) * 5;
        arr.push({
          x: 30 + ((w - 60) / 24) * i + Math.random() * 14,
          y: h - r - Math.random() * 60,
          vx: (Math.random() - 0.5) * 1.4,
          vy: 0,
          r,
          color: BALL_COLORS[i % BALL_COLORS.length],
          emoji: EMOJI_SET[i % EMOJI_SET.length],
        });
      }
      ballsRef.current = arr;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(220, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (ballsRef.current.length === 0) {
        initBalls(rect.width, rect.height);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    const timeData = new Float32Array(1024);
    let demoPhase = 0;
    let uiTick = 0;

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      // 1. Sample live dB SPL (or Demo wave)
      let targetDb = 36;
      if (analyserRef.current) {
        analyserRef.current.getFloatTimeDomainData(timeData);
        let sum = 0;
        for (let i = 0; i < timeData.length; i++) sum += timeData[i] * timeData[i];
        const rms = Math.sqrt(sum / timeData.length);
        const rawDb = rms > 1e-5 ? 20 * Math.log10(rms) + 96 : 32;
        targetDb = Math.max(30, Math.min(100, rawDb * (0.72 + sensRef.current * 0.25)));
      } else if (isDemoOn) {
        demoPhase += 0.032;
        const wave = Math.sin(demoPhase) * 14 + Math.sin(demoPhase * 2.7) * 9 + Math.cos(demoPhase * 0.5) * 6;
        targetDb = Math.max(35, Math.min(88, 56 + wave));
      }

      dbRef.current = dbRef.current * 0.8 + targetDb * 0.2;
      const liveDb = dbRef.current;

      uiTick += 1;
      if (uiTick % 4 === 0) {
        const rounded = Math.round(liveDb);
        setCurrentDb(rounded);
        setPeakDb((p) => Math.max(p, rounded));
      }

      const isLoud = liveDb > thresholdRef.current;
      if (isLoud && (analyserRef.current || isDemoOn)) {
        playGentleBell();
      }

      // 2. Bright Classroom Background Gradient
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (isLightRef.current) {
        if (isLoud) {
          grad.addColorStop(0, '#fff1f2');
          grad.addColorStop(1, '#ffe4e6');
        } else if (liveDb > thresholdRef.current - 10) {
          grad.addColorStop(0, '#fffbeb');
          grad.addColorStop(1, '#fef3c7');
        } else {
          grad.addColorStop(0, '#f0f9ff');
          grad.addColorStop(0.6, '#f8fafc');
          grad.addColorStop(1, '#ecfdf5');
        }
      } else {
        grad.addColorStop(0, isLoud ? '#2a0f18' : '#0b1326');
        grad.addColorStop(1, '#091020');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Draw dashed threshold line across canvas
      const normThresh = Math.max(0.15, Math.min(0.85, (thresholdRef.current - 30) / 65));
      const threshY = h - normThresh * (h - 30);
      ctx.save();
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = isLoud ? '#e11d48' : isLightRef.current ? '#94a3b8' : '#475569';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(12, threshY);
      ctx.lineTo(w - 12, threshY);
      ctx.stroke();
      ctx.fillStyle = isLoud ? '#e11d48' : isLightRef.current ? '#64748b' : '#94a3b8';
      ctx.font = '700 11px ui-sans-serif, system-ui, sans-serif';
      ctx.fillText(`Limit ${thresholdRef.current} dB`, 16, threshY - 6);
      ctx.restore();

      // 3. Update & Draw Bouncing Balls
      const energy = Math.max(0, (liveDb - 36) / 55) * sensRef.current;
      const mode = themeStyleRef.current;

      for (let i = 0; i < ballsRef.current.length; i++) {
        const b = ballsRef.current[i];
        b.vy += 0.48; // gravity
        if (b.y >= h - b.r - 3 && energy > 0.08) {
          const kick = energy * (10 + (i % 5) * 1.9 + Math.random() * 4.5);
          b.vy = -Math.min(20, kick);
          b.vx += (Math.random() - 0.5) * energy * 1.8;
        }
        b.vx *= 0.99;
        b.x += b.vx;
        b.y += b.vy;

        if (b.y > h - b.r) {
          b.y = h - b.r;
          b.vy = -b.vy * 0.55;
        }
        if (b.y < b.r) {
          b.y = b.r;
          b.vy = Math.abs(b.vy) * 0.5;
        }
        if (b.x < b.r) {
          b.x = b.r;
          b.vx = Math.abs(b.vx);
        }
        if (b.x > w - b.r) {
          b.x = w - b.r;
          b.vx = -Math.abs(b.vx);
        }

        // Draw sphere with bright glossy highlight
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.shadowColor = `${b.color}55`;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Specular gloss dot
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fill();

        if (mode !== 'bubbles') {
          const icon = mode === 'emojis' ? EMOJI_SET[i % EMOJI_SET.length] : STAR_SET[i % STAR_SET.length];
          ctx.font = `${Math.round(b.r * 1.1)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(icon, b.x, b.y + 1);
        }
        ctx.restore();
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', resize);
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, [isDemoOn, playGentleBell]);

  useEffect(() => {
    return () => stopMic();
  }, [stopMic]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && stageRef.current) {
      stageRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const zone =
    currentDb > thresholdDb
      ? 'loud'
      : currentDb > thresholdDb - 10
      ? 'warn'
      : 'quiet';

  const zoneMeta = {
    quiet: {
      bg: '#10b981',
      label: lang === 'zh' ? '🟢 安静专注区 · 表现超棒！' : lang === 'ja' ? '🟢 静かな集中ゾーン' : '🟢 Quiet Focus Zone — Great Job!',
    },
    warn: {
      bg: '#f59e0b',
      label: lang === 'zh' ? '🟡 轻声讨论区 · 注意控制音量' : lang === 'ja' ? '🟡 少し声が大きくなっています' : '🟡 Inside Voices — Keep It Steady',
    },
    loud: {
      bg: '#e11d48',
      label: lang === 'zh' ? '🔴 音量超标！请安静下来' : lang === 'ja' ? '🔴 静かにしてください！' : '🔴 Too Loud! Voices Down Please',
    },
  }[zone];

  const streakStr = `${Math.floor(quietSeconds / 60)}:${String(quietSeconds % 60).padStart(2, '0')}`;

  return (
    <div id="classroom-noise-workbench" ref={stageRef} className="w-full space-y-3 sm:space-y-4">
      {/* Top Action & Traffic-Light Status Bar */}
      <div
        className="rounded-2xl border p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2.5 shadow-sm"
        style={{ backgroundColor: theme.bgCard, borderColor: theme.borderPrimary }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="classroom-mic-btn"
            type="button"
            onClick={() => (isMicOn ? stopMic() : startMic())}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5 cursor-pointer shadow-sm"
            style={{ backgroundColor: isMicOn ? '#e11d48' : '#0284c7' }}
          >
            {isMicOn ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{isMicOn ? (lang === 'zh' ? '停止监测' : 'Stop Mic') : lang === 'zh' ? '开启教室拾音' : 'Start Classroom Mic'}</span>
          </button>

          <button
            id="classroom-demo-btn"
            type="button"
            onClick={() => {
              if (isMicOn) stopMic();
              setIsDemoOn((v) => !v);
            }}
            className="px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: isDemoOn ? '#fef3c7' : theme.bgSubtle,
              borderColor: isDemoOn ? '#f59e0b' : theme.borderPrimary,
              color: isDemoOn ? '#92400e' : theme.textPrimary,
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isDemoOn ? (lang === 'zh' ? '停止演示' : 'Stop Demo') : lang === 'zh' ? '演示声音效果' : 'Try Demo Noise'}</span>
          </button>
        </div>

        {/* Live Traffic Light Status Banner */}
        <div
          id="classroom-status-pill"
          className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold text-white shadow-sm transition-colors duration-200"
          style={{ backgroundColor: zoneMeta.bg }}
        >
          {zoneMeta.label}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setChimeEnabled((v) => !v)}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 cursor-pointer"
            style={{ backgroundColor: theme.bgSubtle, borderColor: theme.borderPrimary, color: theme.textPrimary }}
          >
            {chimeEnabled ? <Bell className="w-3.5 h-3.5 text-amber-500" /> : <BellOff className="w-3.5 h-3.5 opacity-60" />}
            <span>{chimeEnabled ? (lang === 'zh' ? '提示音开' : 'Chime On') : lang === 'zh' ? '静音提示' : 'Silent'}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 cursor-pointer"
            style={{ backgroundColor: theme.bgSubtle, borderColor: theme.borderPrimary, color: theme.textPrimary }}
            title="Fullscreen Smartboard Mode"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{lang === 'zh' ? '白板全屏' : 'Smartboard'}</span>
          </button>
        </div>
      </div>

      {micError && (
        <div className="rounded-xl border border-amber-400 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900">
          {micError}
        </div>
      )}

      {/* Main Bright Bouncing Balls Canvas + Live KPI Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
        {/* Left 8 Cols: Interactive Bouncing Balls Canvas */}
        <div
          className="lg:col-span-8 rounded-2xl border overflow-hidden shadow-sm flex flex-col"
          style={{ backgroundColor: theme.bgCard, borderColor: zone === 'loud' ? '#e11d48' : theme.borderPrimary }}
        >
          <div className="relative flex-1 min-h-[270px] sm:min-h-[340px]">
            <canvas
              ref={canvasRef}
              id="classroom-balls-canvas"
              className="w-full h-full block"
              style={{ minHeight: '270px' }}
            />
            {/* Big Floating dB Readout Badge */}
            <div
              className="absolute top-3 right-3 px-3.5 py-2 rounded-2xl border backdrop-blur-md shadow-sm text-right"
              style={{
                backgroundColor: theme.isLight ? 'rgba(255,255,255,0.88)' : 'rgba(15,23,42,0.84)',
                borderColor: theme.borderPrimary,
              }}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.textMuted }}>
                {lang === 'zh' ? '当前教室音量' : 'Live Classroom Level'}
              </div>
              <div id="classroom-db-readout" className="text-3xl sm:text-4xl font-black font-mono leading-none mt-0.5" style={{ color: zoneMeta.bg }}>
                {currentDb} <span className="text-base font-bold">dB</span>
              </div>
            </div>
          </div>

          {/* Bottom Visual Theme Switcher */}
          <div
            className="px-3.5 py-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{ backgroundColor: theme.bgSubtle, borderColor: theme.borderPrimary }}
          >
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[11px]" style={{ color: theme.textMuted }}>
                {lang === 'zh' ? '弹跳样式：' : 'Visual Theme:'}
              </span>
              {(
                [
                  { id: 'bubbles', label: lang === 'zh' ? '彩色泡泡' : 'Color Bubbles' },
                  { id: 'emojis', label: lang === 'zh' ? '开心表情 😊' : 'Happy Emojis 😊' },
                  { id: 'stars', label: lang === 'zh' ? '星空星星 ⭐' : 'Space Stars ⭐' },
                ] as const
              ).map((bt) => (
                <button
                  key={bt.id}
                  type="button"
                  onClick={() => setBallTheme(bt.id)}
                  className="px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-all"
                  style={{
                    backgroundColor: ballTheme === bt.id ? theme.accentHex : theme.bgCard,
                    borderColor: ballTheme === bt.id ? theme.accentHex : theme.borderPrimary,
                    color: ballTheme === bt.id ? '#ffffff' : theme.textPrimary,
                  }}
                >
                  {bt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 text-[11px] font-semibold" style={{ color: theme.textMuted }}>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{lang === 'zh' ? '纯本地测音 · 不录音不上传' : '100% Local Audio · Never Recorded (FERPA Safe)'}</span>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Teacher Presets, Quiet Stars & Sliders */}
        <div
          className="lg:col-span-4 rounded-2xl border p-4 space-y-4 shadow-sm flex flex-col justify-between"
          style={{ backgroundColor: theme.bgCard, borderColor: theme.borderPrimary }}
        >
          <div className="space-y-4">
            {/* Classroom Reward Gamification */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border p-2.5" style={{ backgroundColor: theme.bgSubtle, borderColor: theme.borderPrimary }}>
                <div className="text-[10px] font-bold" style={{ color: theme.textMuted }}>
                  {lang === 'zh' ? '静音连胜' : 'Quiet Streak'}
                </div>
                <div className="text-lg font-black font-mono mt-0.5 text-emerald-600">{streakStr}</div>
              </div>
              <div className="rounded-xl border p-2.5" style={{ backgroundColor: theme.bgSubtle, borderColor: theme.borderPrimary }}>
                <div className="text-[10px] font-bold" style={{ color: theme.textMuted }}>
                  {lang === 'zh' ? '奖励星星' : 'Quiet Stars'}
                </div>
                <div className="text-lg font-black font-mono mt-0.5 text-amber-500 flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                  <span>{starsEarned}</span>
                </div>
              </div>
              <div className="rounded-xl border p-2.5" style={{ backgroundColor: theme.bgSubtle, borderColor: theme.borderPrimary }}>
                <div className="text-[10px] font-bold" style={{ color: theme.textMuted }}>
                  {lang === 'zh' ? '超标提醒' : 'Loud Alerts'}
                </div>
                <div className="text-lg font-black font-mono mt-0.5 text-rose-600">{loudAlerts}</div>
              </div>
            </div>

            {/* Classroom Activity Presets */}
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold" style={{ color: theme.textPrimary }}>
                {lang === 'zh' ? '一键场景阈值预设' : 'Classroom Activity Presets'}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {CLASSROOM_PRESETS.map((p) => {
                  const active = thresholdDb === p.db;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setThresholdDb(p.db)}
                      className="px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer transition-all"
                      style={{
                        backgroundColor: active ? `${theme.accentHex}18` : theme.bgSubtle,
                        borderColor: active ? theme.accentHex : theme.borderPrimary,
                        color: active ? theme.accentHex : theme.textPrimary,
                      }}
                    >
                      <span>{p.label[lang]}</span>
                      <span className="font-mono">{p.db} dB</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-3 pt-1">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold" style={{ color: theme.textPrimary }}>
                  <span>{lang === 'zh' ? '噪音红线阈值' : 'Max Noise Limit'}</span>
                  <span className="font-mono" style={{ color: theme.accentHex }}>{thresholdDb} dB</span>
                </div>
                <input
                  type="range"
                  min={42}
                  max={85}
                  value={thresholdDb}
                  onChange={(e) => setThresholdDb(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold" style={{ color: theme.textPrimary }}>
                  <span>{lang === 'zh' ? '麦克风灵敏度' : 'Mic Sensitivity'}</span>
                  <span className="font-mono" style={{ color: theme.accentHex }}>{sensitivity.toFixed(1)}×</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2.4}
                  step={0.1}
                  value={sensitivity}
                  onChange={(e) => setSensitivity(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t flex items-center justify-between text-xs" style={{ borderColor: theme.borderPrimary }}>
            <span style={{ color: theme.textMuted }}>
              {lang === 'zh' ? `最高峰值：${peakDb} dB` : `Session Peak: ${peakDb} dB`}
            </span>
            <button
              type="button"
              onClick={() => {
                setPeakDb(currentDb);
                setQuietSeconds(0);
                setStarsEarned(0);
                setLoudAlerts(0);
              }}
              className="px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: theme.bgSubtle, borderColor: theme.borderPrimary, color: theme.textSecondary }}
            >
              <RotateCcw className="w-3 h-3" />
              <span>{lang === 'zh' ? '重置计数' : 'Reset Stats'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
