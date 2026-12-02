import React from 'react';
import {
  INSTRUMENT_PRESETS,
  InstrumentPreset,
  TuningVariant,
  StringSpec,
  TemperamentId,
  midiToFrequency,
} from '../data/instruments';
import { ThemePalette, SupportedLang, UI_TEXT } from '../i18n/localeTheme';
import { CheckCircle2, Lock, Volume2, RotateCcw, ArrowRight } from 'lucide-react';

interface InstrumentStringsPanelProps {
  selectedPreset: InstrumentPreset;
  selectedTuning: TuningVariant;
  targetMidi: number;
  a4Hz: number;
  temperament: TemperamentId;
  isManualLocked: boolean;
  autoAdvanceNextString: boolean;
  tunedStrings: Set<number>;
  theme: ThemePalette;
  lang: SupportedLang;
  onSelectPreset: (preset: InstrumentPreset) => void;
  onSelectTuning: (tuning: TuningVariant) => void;
  onSelectString: (str: StringSpec, playPreview: boolean) => void;
  onToggleAutoAdvance: () => void;
  onResetTunedStrings: () => void;
}

export const InstrumentStringsPanel: React.FC<InstrumentStringsPanelProps> = ({
  selectedPreset,
  selectedTuning,
  targetMidi,
  a4Hz,
  temperament,
  isManualLocked,
  autoAdvanceNextString,
  tunedStrings,
  theme,
  lang,
  onSelectPreset,
  onSelectTuning,
  onSelectString,
  onToggleAutoAdvance,
  onResetTunedStrings,
}) => {
  const t = UI_TEXT[lang];
  const allTuned =
    selectedTuning.strings.length > 0 &&
    selectedTuning.strings.every((s) => tunedStrings.has(s.midi));

  return (
    <div
      id="string-selector-panel"
      className="w-full rounded-2xl border p-2.5 sm:p-4 shadow-md space-y-2 sm:space-y-3 transition-colors duration-300"
      style={{
        backgroundColor: theme.bgCard,
        borderColor: theme.borderPrimary,
      }}
    >
      {/* Top Step Guidance Banner + Tuning Variant Selector combined compactly */}
      <div
        className="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] sm:text-xs"
        style={{
          backgroundColor: `${theme.accentHex}14`,
          borderColor: `${theme.accentHex}44`,
          color: theme.textPrimary,
        }}
      >
        <div className="flex items-center gap-1.5 font-bold">
          <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: theme.accentHex }} />
          <span>{t.step1SelectString}</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1 cursor-pointer text-[11px] opacity-90">
            <input
              type="checkbox"
              checked={autoAdvanceNextString}
              onChange={onToggleAutoAdvance}
              className="rounded w-3.5 h-3.5 accent-emerald-500"
            />
            <span>{t.autoAdvanceLabel}</span>
          </label>
          {tunedStrings.size > 0 && (
            <button
              type="button"
              onClick={onResetTunedStrings}
              className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] border transition-colors"
              style={{
                backgroundColor: theme.bgSubtle,
                borderColor: theme.borderPrimary,
                color: theme.textSecondary,
              }}
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>
                {tunedStrings.size}/{selectedTuning.strings.length}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Row 1: All Instrument Presets Visible (No Hidden Horizontal Clipping) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {INSTRUMENT_PRESETS.map((preset) => {
            const active = preset.id === selectedPreset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: active
                    ? `${theme.accentHex}24`
                    : theme.bgSubtle,
                  borderColor: active ? theme.accentHex : theme.borderPrimary,
                  color: active ? theme.accentHex : theme.textSecondary,
                }}
              >
                <span>{preset.name[lang]}</span>
              </button>
            );
          })}
        </div>

        {selectedPreset.tunings.length > 1 && (
          <div className="flex items-center gap-2">
            <span
              className="text-[11px] font-semibold shrink-0"
              style={{ color: theme.textMuted }}
            >
              {t.tuningVariantLabel}
            </span>
            <select
              value={selectedTuning.id}
              onChange={(e) => {
                const found = selectedPreset.tunings.find(
                  (tv) => tv.id === e.target.value
                );
                if (found) onSelectTuning(found);
              }}
              aria-label={t.tuningVariantLabel}
              className="flex-1 min-w-0 text-xs rounded-lg px-2.5 py-1.5 border focus:outline-none"
              style={{
                backgroundColor: theme.bgSubtle,
                color: theme.textPrimary,
                borderColor: theme.borderPrimary,
              }}
            >
              {selectedPreset.tunings.map((tv) => (
                <option key={tv.id} value={tv.id}>
                  {tv.name[lang]}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Row 2: Instrument-Specific Interactive Layout (17-Key Kalimba Alternating Tines / 21-String Guzheng Registers / Standard Grid) */}
      {selectedPreset.id === 'kalimba' && selectedTuning.strings.length === 17 ? (
        (() => {
          const activeTine =
            selectedTuning.strings.find((s) => s.midi === targetMidi) ||
            selectedTuning.strings[8];
          const activeTineIdx = selectedTuning.strings.findIndex(
            (s) => s.midi === activeTine.midi
          );
          const activeTineHz = midiToFrequency(activeTine.midi, a4Hz, temperament);
          const paintedIndices = new Set([2, 5, 8, 11, 14]);
          const thumbZoneLabel =
            activeTineIdx === 8
              ? lang === 'zh'
                ? '正中主音键（最长）'
                : lang === 'ja'
                ? '中央メインキー（最長）'
                : 'Center Tine (Longest)'
              : activeTineIdx < 8
              ? lang === 'zh'
                ? `左手区 · 左数第 ${8 - activeTineIdx} 键`
                : lang === 'ja'
                ? `左手エリア · 左${8 - activeTineIdx}`
                : `Left Thumb · L${8 - activeTineIdx}`
              : lang === 'zh'
              ? `右手区 · 右数第 ${activeTineIdx - 8} 键`
              : lang === 'ja'
              ? `右手エリア · 右${activeTineIdx - 8}`
              : `Right Thumb · R${activeTineIdx - 8}`;

          return (
            <div id="kalimba-tines-board" className="space-y-2">
              <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold px-0.5">
                <span style={{ color: theme.textMuted }}>
                  {lang === 'zh'
                    ? '← 左手高音 (L8)'
                    : lang === 'ja'
                    ? '← 左高音 (L8)'
                    : '← Left (L8)'}
                </span>
                <span style={{ color: theme.accentHex }}>
                  {lang === 'zh'
                    ? '17键左右交替长短琴键 · 点击发声'
                    : lang === 'ja'
                    ? '17キー左右交互配列 · タップで試聴'
                    : '17-Key Alternating Tines · Click to Pluck'}
                </span>
                <span style={{ color: theme.textMuted }}>
                  {lang === 'zh'
                    ? '右手高音 (R8) →'
                    : lang === 'ja'
                    ? '右高音 (R8) →'
                    : '(R8) Right →'}
                </span>
              </div>

              {/* Wooden Resonator Board + 17 Hanging Spring-Steel Tines */}
              <div
                className="relative rounded-2xl border px-1.5 sm:px-2.5 pt-2.5 pb-3 overflow-hidden shadow-inner"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(120,72,38,0.34) 0%, rgba(74,42,22,0.48) 100%)',
                  borderColor: 'rgba(180,125,78,0.45)',
                }}
              >
                {/* Top Metal Pressure Bar & Wooden Bridge */}
                <div
                  className="w-full h-2.5 rounded-full mb-1.5 flex items-center justify-between px-2 border"
                  style={{
                    background:
                      'linear-gradient(90deg, #94a3b8 0%, #e2e8f0 50%, #94a3b8 100%)',
                    borderColor: 'rgba(15,23,42,0.35)',
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                </div>

                {/* 17 Alternating Vertical Metal Tines (Tallest Center C4/G4, Shorter Edges) */}
                <div
                  className="grid items-start gap-[2px] sm:gap-1 h-[176px] sm:h-[204px]"
                  style={{ gridTemplateColumns: 'repeat(17, minmax(0, 1fr))' }}
                >
                  {selectedTuning.strings.map((str, idx) => {
                    const isCurrentTarget = str.midi === targetMidi;
                    const isTuned = tunedStrings.has(str.midi);
                    const distFromCenter = Math.abs(idx - 8);
                    const heightPct = 100 - distFromCenter * 5.6;
                    const isPaintedGuide = paintedIndices.has(idx);
                    const exactHz = midiToFrequency(str.midi, a4Hz, temperament);
                    const shortPos =
                      idx === 8
                        ? 'M'
                        : idx < 8
                        ? `L${8 - idx}`
                        : `R${idx - 8}`;

                    return (
                      <button
                        key={`${str.stringNumber}-${str.midi}`}
                        type="button"
                        data-tine-note={str.noteName}
                        title={`${str.label[lang]} · ${exactHz.toFixed(1)} Hz`}
                        onClick={() => onSelectString(str, true)}
                        className="kalimba-tine-btn group relative flex flex-col items-center justify-between rounded-b-md sm:rounded-b-lg border-x border-b transition-all cursor-pointer active:translate-y-[2px] pt-1 pb-1.5 px-0 focus:outline-none"
                        style={{
                          height: `${heightPct}%`,
                          background: isCurrentTarget
                            ? `linear-gradient(180deg, ${theme.accentHex}dd 0%, ${theme.accentHex} 100%)`
                            : isTuned
                            ? `linear-gradient(180deg, ${theme.accentHex}44 0%, ${theme.accentHex}26 100%)`
                            : isPaintedGuide
                            ? 'linear-gradient(180deg, #475569 0%, #334155 62%, #cbd5e1 62%, #e2e8f0 100%)'
                            : 'linear-gradient(180deg, #cbd5e1 0%, #f1f5f9 55%, #e2e8f0 100%)',
                          borderColor: isCurrentTarget
                            ? '#ffffff'
                            : isTuned
                            ? theme.accentHex
                            : 'rgba(15,23,42,0.35)',
                          boxShadow: isCurrentTarget
                            ? `0 4px 14px ${theme.accentHex}88`
                            : 'inset 0 -2px 3px rgba(15,23,42,0.18)',
                        }}
                      >
                        <span
                          className="text-[7px] sm:text-[8px] font-bold leading-none opacity-75"
                          style={{
                            color: isCurrentTarget
                              ? '#ffffff'
                              : isPaintedGuide && !isTuned
                              ? '#e2e8f0'
                              : '#334155',
                          }}
                        >
                          {shortPos}
                        </span>

                        <div className="flex flex-col items-center leading-none gap-0.5">
                          {isTuned && (
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{
                                backgroundColor: isCurrentTarget
                                  ? '#ffffff'
                                  : theme.accentHex,
                              }}
                            />
                          )}
                          <span
                            className="text-[8px] sm:text-[10px] font-extrabold tracking-tighter"
                            style={{
                              color: isCurrentTarget ? '#ffffff' : '#0f172a',
                            }}
                          >
                            {str.noteName}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Kalimba Tine Detail & Quick Pluck Bar */}
              <div
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs"
                style={{
                  backgroundColor: theme.bgSubtle,
                  borderColor: `${theme.accentHex}55`,
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className="font-extrabold text-sm"
                      style={{ color: theme.accentHex }}
                    >
                      {activeTine.label[lang]}
                    </span>
                    <span
                      className="font-mono text-[11px] font-semibold"
                      style={{ color: theme.secondaryHex }}
                    >
                      {activeTineHz.toFixed(1)} Hz
                    </span>
                  </div>
                  <div
                    className="text-[10px] sm:text-[11px]"
                    style={{ color: theme.textMuted }}
                  >
                    {thumbZoneLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectString(activeTine, true)}
                  className="shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 border transition-opacity hover:opacity-90 cursor-pointer"
                  style={{
                    backgroundColor: `${theme.accentHex}22`,
                    borderColor: theme.accentHex,
                    color: theme.accentHex,
                  }}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'zh'
                      ? '拨响此键'
                      : lang === 'ja'
                      ? '試聴'
                      : 'Pluck Tine'}
                  </span>
                </button>
              </div>
            </div>
          );
        })()
      ) : selectedPreset.id === 'guzheng' ? (
        (() => {
          const registers =
            selectedTuning.strings.length === 21
              ? [
                  {
                    id: 'bass',
                    title:
                      lang === 'zh'
                        ? '低音区 (21–15弦)'
                        : lang === 'ja'
                        ? '低音域 (21–15弦)'
                        : 'Bass Register (21st–15th)',
                    strings: selectedTuning.strings.slice(0, 7),
                  },
                  {
                    id: 'mid',
                    title:
                      lang === 'zh'
                        ? '中音区 (14–8弦)'
                        : lang === 'ja'
                        ? '中音域 (14–8弦)'
                        : 'Mid Register (14th–8th)',
                    strings: selectedTuning.strings.slice(7, 14),
                  },
                  {
                    id: 'treble',
                    title:
                      lang === 'zh'
                        ? '高音区 (7–1弦)'
                        : lang === 'ja'
                        ? '高音域 (7–1弦)'
                        : 'Treble Register (7th–1st)',
                    strings: selectedTuning.strings.slice(14, 21),
                  },
                ]
              : [
                  {
                    id: 'core',
                    title:
                      lang === 'zh'
                        ? '中音与绿弦核心基准组'
                        : lang === 'ja'
                        ? '中音・緑弦コアセット'
                        : 'Core & Green Anchor Strings',
                    strings: selectedTuning.strings,
                  },
                ];

          return (
            <div id="guzheng-register-panel" className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] px-0.5">
                <span className="flex items-center gap-1.5 font-semibold text-emerald-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                  {lang === 'zh'
                    ? '绿弦为 A 音定位基准弦（18 / 13 / 8 / 3 弦）'
                    : lang === 'ja'
                    ? '緑弦は A 音アンカー弦（18・13・8・3弦）'
                    : 'Green badges = A anchor strings (18th / 13th / 8th / 3rd)'}
                </span>
              </div>

              {registers.map((reg) => (
                <div key={reg.id} className="space-y-1">
                  <div
                    className="text-[10px] font-bold uppercase tracking-wider px-0.5"
                    style={{ color: theme.textMuted }}
                  >
                    {reg.title}
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1">
                    {reg.strings.map((str) => {
                      const isCurrentTarget = str.midi === targetMidi;
                      const isTuned = tunedStrings.has(str.midi);
                      const strLabel = str.label[lang];
                      const isGuzhengGreen =
                        strLabel.includes('绿') ||
                        strLabel.includes('Grn') ||
                        strLabel.includes('緑');
                      const exactHz = midiToFrequency(str.midi, a4Hz, temperament);

                      return (
                        <button
                          key={`${str.stringNumber}-${str.midi}`}
                          type="button"
                          onClick={() => onSelectString(str, true)}
                          className="string-selector-btn relative flex flex-col items-center justify-center px-1.5 py-1.5 rounded-xl border text-center transition-all cursor-pointer"
                          style={{
                            backgroundColor: isCurrentTarget
                              ? `${theme.accentHex}26`
                              : isGuzhengGreen
                              ? 'rgba(16, 185, 129, 0.16)'
                              : isTuned
                              ? `${theme.accentHex}10`
                              : theme.bgSubtle,
                            borderColor: isCurrentTarget
                              ? theme.accentHex
                              : isGuzhengGreen
                              ? '#10b981'
                              : isTuned
                              ? `${theme.accentHex}66`
                              : theme.borderPrimary,
                            boxShadow: isCurrentTarget
                              ? `0 0 10px ${theme.accentHex}33`
                              : 'none',
                          }}
                        >
                          <div className="flex items-center gap-0.5">
                            {isGuzhengGreen && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
                                aria-label="Green anchor string"
                              />
                            )}
                            <span
                              className="text-[10px] font-bold leading-tight"
                              style={{
                                color: isCurrentTarget
                                  ? theme.accentHex
                                  : isGuzhengGreen
                                  ? '#10b981'
                                  : theme.textPrimary,
                              }}
                            >
                              #{str.stringNumber} {str.noteName}
                            </span>
                          </div>
                          <span
                            className="font-mono text-[9px] mt-0.5"
                            style={{ color: theme.secondaryHex }}
                          >
                            {exactHz.toFixed(0)}Hz
                          </span>
                          {isTuned && (
                            <CheckCircle2
                              className="w-2.5 h-2.5 absolute top-1 right-1"
                              style={{ color: theme.accentHex }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          );
        })()
      ) : (
        <div
          className={`grid gap-1.5 sm:gap-2 ${
            selectedTuning.strings.length > 8
              ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5'
              : selectedTuning.strings.length === 2
              ? 'grid-cols-2'
              : selectedTuning.strings.length === 4
              ? 'grid-cols-4'
              : 'grid-cols-3'
          }`}
        >
          {selectedTuning.strings.map((str) => {
            const isCurrentTarget = str.midi === targetMidi;
            const isTuned = tunedStrings.has(str.midi);
            const strLabel = str.label[lang];
            const exactHz = midiToFrequency(str.midi, a4Hz, temperament);

            return (
              <button
                key={`${str.stringNumber}-${str.midi}`}
                type="button"
                onClick={() => onSelectString(str, true)}
                className="string-selector-btn group relative flex flex-col items-start justify-between px-2.5 py-1.5 sm:p-2.5 rounded-xl border text-left transition-all cursor-pointer"
                style={{
                  backgroundColor: isCurrentTarget
                    ? `${theme.accentHex}22`
                    : isTuned
                    ? `${theme.accentHex}0d`
                    : theme.bgSubtle,
                  borderColor: isCurrentTarget
                    ? theme.accentHex
                    : isTuned
                    ? `${theme.accentHex}66`
                    : theme.borderPrimary,
                  boxShadow: isCurrentTarget
                    ? `0 0 12px ${theme.accentHex}33`
                    : 'none',
                }}
              >
                <div className="flex items-center justify-between w-full gap-1">
                  <span
                    className="text-xs sm:text-sm font-bold tracking-tight truncate"
                    style={{
                      color: isCurrentTarget
                        ? theme.accentHex
                        : theme.textPrimary,
                    }}
                  >
                    {strLabel}
                  </span>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {isTuned && (
                      <CheckCircle2
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: theme.accentHex }}
                      />
                    )}
                    <Volume2
                      className={`w-3 h-3 transition-opacity ${
                        isCurrentTarget
                          ? 'opacity-90'
                          : 'opacity-40 group-hover:opacity-100'
                      }`}
                      style={{ color: theme.secondaryHex }}
                    />
                  </div>
                </div>

                <div className="mt-0.5 sm:mt-1 flex items-center justify-between w-full">
                  <span
                    className="font-mono text-[10px] sm:text-[11px] font-semibold"
                    style={{ color: theme.secondaryHex }}
                  >
                    {exactHz.toFixed(1)} Hz
                  </span>
                  {isCurrentTarget && (
                    <span
                      className="text-[9px] sm:text-[10px] px-1 py-0.2 rounded font-bold"
                      style={{
                        backgroundColor: `${theme.accentHex}30`,
                        color: theme.accentHex,
                      }}
                    >
                      {isManualLocked ? t.stringLockedBadge : t.currentStringBadge}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* All Tuned Banner or Next Untuned String Shortcut */}
      {allTuned ? (
        <div
          className="px-3 py-1.5 rounded-xl border text-xs font-bold text-center"
          style={{
            backgroundColor: `${theme.accentHex}20`,
            borderColor: theme.accentHex,
            color: theme.accentHex,
          }}
        >
          {t.allStringsTuned}
        </div>
      ) : (
        tunedStrings.has(targetMidi) && (
          <button
            type="button"
            onClick={() => {
              const untuned = selectedTuning.strings.find(
                (s) => !tunedStrings.has(s.midi)
              );
              if (untuned) onSelectString(untuned, true);
            }}
            className="w-full py-1.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
            style={{
              backgroundColor: `${theme.secondaryHex}20`,
              borderColor: theme.secondaryHex,
              color: theme.secondaryHex,
            }}
          >
            <span>{t.nextUntunedString}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )
      )}
    </div>
  );
};
