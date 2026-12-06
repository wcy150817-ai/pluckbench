import React, { useState } from 'react';
import { ThemePalette, SupportedLang } from '../i18n/localeTheme';
import { Shield, FileText } from 'lucide-react';

const LEGAL_CONTENT: Record<
  SupportedLang,
  {
    copyright: string;
    privacyBtn: string;
    termsBtn: string;
    privacyText1: string;
    privacyText2: string;
    termsText1: string;
    termsText2: string;
    closeBtn: string;
  }
> = {
  zh: {
    copyright: '© 2026 音律工坊 专业版 — 全平台在线乐器调音器与音乐工具箱',
    privacyBtn: '隐私政策',
    termsBtn: '服务条款',
    privacyText1:
      '1. 本地音频处理：本工具请求的麦克风权限仅用于在您的浏览器本地实时计算乐器音频频率与环境声压，绝不录制、存储或向任何外部服务器传输音频数据。',
    privacyText2:
      '2. 本地偏好存储：您设置的基准频率、律制、降噪开关与日夜配色仅保存在您的设备本地存储中。',
    termsText1:
      '1. 免费工具许可：本在线乐器调音器、节拍器、和弦库、练耳训练与分贝仪供音乐学习者、乐手与教育工作者免费使用。',
    termsText2:
      '2. 调弦安全提示：在给高张力细弦调音时，请对照目标赫兹频率缓慢拧动弦轴，避免过度拧紧导致断弦。',
    closeBtn: '关闭',
  },
  en: {
    copyright: '© 2026 PluckBench Pro — Free Online Instrument Tuner & Web Audio Music Workbench',
    privacyBtn: 'Privacy Policy',
    termsBtn: 'Terms of Service',
    privacyText1:
      '1. Local Audio Processing: Microphone access is used exclusively inside your browser via the Web Audio API to calculate pitch frequency and sound pressure level in real time. Audio is never recorded, stored, or transmitted to any server.',
    privacyText2:
      '2. Local Preferences: Your A4 calibration, temperament, noise filter, and light/dark theme settings are stored locally on your device.',
    termsText1:
      '1. Free Usage License: PluckBench Pro provides its instrument tuners, metronome, chord library, ear trainer, and decibel meter free of charge for musicians, students, and educators.',
    termsText2:
      '2. String Safety Notice: When tuning high-tension treble strings, turn tuning pegs gradually while watching the Hz readout to avoid over-tightening and string breakage.',
    closeBtn: 'Close',
  },
  ja: {
    copyright: '© 2026 音律工房 プロ — マルチプラットフォーム音楽ツール',
    privacyBtn: 'プライバシーポリシー',
    termsBtn: '利用規約',
    privacyText1:
      '1. ローカル音声処理：マイク権限はブラウザ内の Web Audio API によるリアルタイム周波数解析にのみ使用されます。音声データが録音・保存・外部送信されることは一切ありません。',
    privacyText2:
      '2. 設定の保存：A4基準ピッチ、音律、ノイズ除去、ライト/ダークテーマ設定はお使いの端末内にのみ保存されます。',
    termsText1:
      '1. 無料利用許諾：本ツール（チューナー・メトロノーム・コード辞典・耳トレ・騒音計）は音楽学習者・演奏者・教育者どなたでも無料でご利用いただけます。',
    termsText2:
      '2. 弦の巻きすぎ防止：高音弦を調律する際は、周波数表示を確認しながらペグを少しずつ回し、弦の破損にご注意ください。',
    closeBtn: '閉じる',
  },
};

export const SeoKnowledgeFooter: React.FC<{
  theme: ThemePalette;
  lang: SupportedLang;
}> = ({ theme, lang }) => {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const c = LEGAL_CONTENT[lang];

  return (
    <footer
      className="max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 border-t mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs transition-colors duration-300"
      style={{
        borderColor: theme.borderPrimary,
        color: theme.textMuted,
      }}
    >
      <div>{c.copyright}</div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => setLegalModal('privacy')}
          className="hover:underline flex items-center gap-1"
        >
          <Shield className="w-3.5 h-3.5" />
          <span>{c.privacyBtn}</span>
        </button>
        <button
          type="button"
          onClick={() => setLegalModal('terms')}
          className="hover:underline flex items-center gap-1"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{c.termsBtn}</span>
        </button>
      </div>

      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div
            className="max-w-lg w-full rounded-2xl border p-6 space-y-4 text-xs"
            style={{
              backgroundColor: theme.bgCard,
              borderColor: theme.borderPrimary,
              color: theme.textPrimary,
            }}
          >
            <h3 className="text-base font-bold">
              {legalModal === 'privacy' ? c.privacyBtn : c.termsBtn}
            </h3>
            <div
              className="space-y-2 leading-relaxed"
              style={{ color: theme.textSecondary }}
            >
              {legalModal === 'privacy' ? (
                <>
                  <p>{c.privacyText1}</p>
                  <p>{c.privacyText2}</p>
                </>
              ) : (
                <>
                  <p>{c.termsText1}</p>
                  <p>{c.termsText2}</p>
                </>
              )}
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-1.5 rounded-xl text-white font-bold"
                style={{ backgroundColor: theme.accentHex }}
              >
                {c.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
