import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');

const SITE_ORIGIN = 'https://www.pluckbench.com';

const ROUTE_LASTMOD = {
  '/': '2026-12-05',
  '/online-tone-generator': '2026-12-04',
  '/guzheng-tuner': '2026-12-03',
  '/vocal-range-test': '2026-12-02',
  '/classroom-noise-meter': '2026-12-02',
  '/erhu-tuner': '2026-12-01',
  '/kalimba-tuner': '2026-12-01',
  '/pipa-tuner': '2026-12-01',
  '/facgce-tuner': '2026-12-01',
  '/oud-tuner': '2026-12-01',
  '/shamisen-tuner': '2026-12-01',
  '/dadgad-tuner': '2026-12-01',
  '/drop-c-tuner': '2026-12-01',
  '/ukulele-tuner': '2026-11-18',
  '/violin-tuner': '2026-11-17',
  '/online-stimmgeraet-gitarre': '2026-11-03',
  '/bpm-to-ms-delay-time-calculator': '2026-11-02',
  '/interval-ear-trainer-frequency-ratio-calculator': '2026-11-02',
  '/guitar-string-gauge-tension-calculator': '2026-10-31',
  '/432hz-vs-440hz-vs-442hz-pitch-frequency-calculator': '2026-10-30',
  '/drop-d-alternate-guitar-tuning-chart': '2026-10-29',
  '/capo-transposition-chord-chart-calculator': '2026-10-29',
  '/guzheng-21-string-modulation-chart': '2026-10-29',
  '/guitar-tuner': '2026-10-29',
  '/bass-tuner': '2026-10-29',
  '/online-metronome': '2026-10-29',
  '/guitar-chords': '2026-10-29',
  '/decibel-meter': '2026-10-29',
};

function getRouteLastmod(canonicalPath) {
  return ROUTE_LASTMOD[canonicalPath] || '2026-10-29';
}

/**
 * 8 Live Interactive Calculator / Reference Guide Pages
 * Placed in public/<slug>/index.html and copied to dist/<slug>/index.html by Vite.
 */
const LIVE_CALCULATOR_PAGES = [
  {
    canonicalPath: '/online-stimmgeraet-gitarre',
    priority: '0.88',
    shortLabel: 'Online Stimmgerät für Gitarre (E-A-D-G-H-e)',
  },
  {
    canonicalPath: '/drop-d-alternate-guitar-tuning-chart',
    priority: '0.85',
    shortLabel: 'Drop D & Alternate Tuning Calculator',
  },
  {
    canonicalPath: '/bpm-to-ms-delay-time-calculator',
    priority: '0.85',
    shortLabel: 'BPM to ms Delay & Pre-Delay Calculator',
  },
  {
    canonicalPath: '/capo-transposition-chord-chart-calculator',
    priority: '0.85',
    shortLabel: 'Capo Chord Transposition Calculator',
  },
  {
    canonicalPath: '/guzheng-21-string-modulation-chart',
    priority: '0.85',
    shortLabel: '21-String Guzheng Modulation Chart',
  },
  {
    canonicalPath: '/432hz-vs-440hz-vs-442hz-pitch-frequency-calculator',
    priority: '0.85',
    shortLabel: '432Hz vs 440Hz vs 442Hz Pitch Calculator',
  },
  {
    canonicalPath: '/guitar-string-gauge-tension-calculator',
    priority: '0.85',
    shortLabel: 'Guitar & Bass String Tension Calculator',
  },
  {
    canonicalPath: '/interval-ear-trainer-frequency-ratio-calculator',
    priority: '0.85',
    shortLabel: 'Interval Frequency Ratio & Beat Hz Calculator',
  },
];

/**
 * 9 Core App SEO Pages following GeFei SEO SOP:
 * - 1 Core Keyword per Page ("一个关键词一个页面")
 * - Title: 50-60 characters, [Core Keyword] - [Value Prop] | PluckBench
 * - Description: 150-160 characters, [Problem] + [Solution] + [CTA]
 * - Strictly 1 <h1>, structured <h2> & <h3> hierarchy
 * - Static HTML injected directly into <div id="root">...</div> so view-source: shows full content
 * - The 4 previously "Discovered - currently not indexed" pages (/bass-tuner, /online-metronome,
 *   /guitar-chords, /guzheng-tuner) include 1,600+ words of unique, specialized acoustic engineering guides.
 */
const SEO_PAGES = [
  {
    slug: '',
    canonicalPath: '/',
    priority: '1.0',
    keyword: 'online instrument tuner',
    title: 'Online Instrument Tuner, Metronome & Chords | PluckBench', // 56 chars
    description:
      'Need an accurate online instrument tuner? Tune guitar, ukulele, violin, and guzheng via microphone with sustain pitch lock and noise filter. Tune free now!', // 155 chars
    h1: 'Online Instrument Tuner, Metronome & Chord Workbench — PluckBench Pro',
    instrumentName: 'Chromatic & Multi-Instrument',
    tuningSummary: 'Guitar (E2-E4), Ukulele (G4-A4), Violin (G3-E5), Guzheng (D2-D6), Bass (E1-G2)',
    freqRange: '27.5 Hz (A0) – 4186.0 Hz (C8)',
    timbreDesc: 'Karplus-Strong physical modeling plucked string and bowed resonator synthesis',
    tuningRows: [
      ['Acoustic / Electric Guitar (6-String)', 'E2 – A2 – D3 – G3 – B3 – E4', '82.41 Hz – 329.63 Hz', '±1.5 cents Sustain Lock'],
      ['Soprano / Concert / Tenor Ukulele', 'G4 – C4 – E4 – A4', '261.63 Hz – 440.00 Hz', '±1.5 cents Re-entrant'],
      ['Violin / Bowed Strings (4-String)', 'G3 – D4 – A4 – E5', '196.00 Hz – 659.26 Hz', '440 / 442 Hz Orchestral'],
      ['Guzheng (21-String D Major Pentatonic)', 'D2 – E2 – F#2 – A2 – B2 ... D6', '73.42 Hz – 1174.66 Hz', 'Equal & Just Intonation'],
      ['4-String & 5-String Bass Guitar', 'B0 – E1 – A1 – D2 – G2', '30.87 Hz – 98.00 Hz', 'Sub-Bass Harmonic Lock'],
      ['Erhu (2-String Bowed) & Pipa (4-String)', 'D4 – A4 / A2 – D3 – E3 – A3', '110.00 Hz – 440.00 Hz', 'Formant Bowed & Lute'],
      ['17-Key Kalimba & Mountain Dulcimer (DAd)', 'C4 – E6 / D3 – A3 – D4', '146.83 Hz – 1318.51 Hz', 'Tine & Drone Lock'],
      ['Alternate Guitar (DADGAD / FACGCE / Drop C)', 'D2–D4 / F2–E4 / C2–D4', '65.41 Hz – 329.63 Hz', 'Open & Heavy Presets'],
    ],
    faq: [
      {
        q: 'Why does a plucked string read sharp right after plucking on an online instrument tuner?',
        a: 'When you pluck a string on a guitar, ukulele, pipa, or guzheng, finger displacement momentarily increases tension, producing a 15 to 40 cent sharp transient during the first 100 milliseconds. Our 3-stage sustain-phase pitch tracker skips the initial attack peak and locks onto the true harmonic fundamental.',
      },
      {
        q: 'How can I tune my instrument accurately in a noisy rehearsal room or classroom?',
        a: 'Enable the Noise Shield button in the top bar and select Manual String Lock. This online instrument tuner applies a narrow high-Q bandpass filter around your target string frequency and rejects ambient speech, air conditioning hum, and room echo.',
      },
      {
        q: 'Does PluckBench require installing a mobile app or uploading microphone audio?',
        a: 'No installation or account is required, and zero audio ever leaves your device. PluckBench runs 100% locally in Chrome, Safari, Edge, and mobile browsers via the Web Audio API with sub-millisecond pitch analysis and physical modeling reference tones.',
      },
      {
        q: 'Which world, folk, and alternate-tuning instruments are supported on PluckBench?',
        a: 'Beyond standard 6-string guitar, bass, ukulele, and violin, PluckBench offers dedicated tuners for 21-string Guzheng, 2-string Erhu, 4-string Pipa, 17-key Kalimba, Arabic/Turkish Oud, Honchoshi/Niagari/Sansagari Shamisen, DADGAD, Midwest Emo FACGCE, and Drop C—plus a Vocal Range Test, Online Tone Generator, and Classroom Noise Meter.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <p class="text-[11px] leading-relaxed text-slate-400 border-b border-slate-800 pb-3">
              <strong>Editorial &amp; Affiliate Disclosure:</strong> All browser tuners, acoustic meters, and frequency calculators on PluckBench are 100% free with local-only Web Audio processing. Clicking clearly marked sponsored links to music learning resources or instrument makers may earn us a small commission at no extra cost to you.
            </p>
            <h2 class="text-lg font-bold text-slate-100">
              Interactive Concert Pitch (432 / 440 / 442 Hz) &amp; Multi-Instrument String Frequency Calculator
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Switching from standard concert pitch (<strong>A4 = 440.00 Hz</strong>) to European orchestral pitch (<strong>442 Hz</strong>), chamber baroque/ambient <strong>432 Hz</strong>, or checking folk tunings like <strong>Mountain Dulcimer (D3&ndash;A3&ndash;D4)</strong>? Select an instrument preset and reference A4 Hertz value below to compute exact 12-tone equal-temperament (12-TET) target frequencies via <code>f = A4 &times; 2^((MIDI &minus; 69) / 12)</code>:
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label for="pb-home-inst" class="block text-[11px] font-bold text-slate-400 mb-1">Instrument / Tuning Preset</label>
                <select id="pb-home-inst" class="w-full px-3 py-2 text-xs font-semibold rounded-lg bg-slate-950 border border-slate-700 text-slate-100">
                  <option value="guitar" selected>6-String Guitar (E2 A2 D3 G3 B3 E4)</option>
                  <option value="uke">Ukulele High-G (G4 C4 E4 A4)</option>
                  <option value="violin">Violin (G3 D4 A4 E5)</option>
                  <option value="erhu">Erhu Inner/Outer (D4 A4)</option>
                  <option value="pipa">Pipa 4-String (A2 D3 E3 A3)</option>
                  <option value="dulcimer">Mountain Dulcimer DAd (D3 A3 D4)</option>
                  <option value="dadgad">Celtic DADGAD Guitar (D2 A2 D3 G3 A3 D4)</option>
                  <option value="dropc">Drop C Guitar (C2 G2 C3 F3 A3 D4)</option>
                </select>
              </div>
              <div>
                <label for="pb-home-a4" class="block text-[11px] font-bold text-slate-400 mb-1">Concert A4 Reference (Hz)</label>
                <input id="pb-home-a4" type="number" min="415" max="466" step="0.5" value="440" class="w-full px-3 py-2 text-xs font-semibold rounded-lg bg-slate-950 border border-slate-700 text-slate-100" />
              </div>
              <button id="pb-home-calc-btn" type="button" class="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer">
                Recalculate String Hz
              </button>
            </div>
            <div id="pb-home-freq-out" class="p-3.5 rounded-xl border border-slate-700 bg-slate-950/70 text-xs leading-relaxed text-emerald-300 font-mono">
              6-String Guitar @ A4 = 440.0 Hz (+0.0 cents vs 440 Hz): E2 82.41 Hz | A2 110.00 Hz | D3 146.83 Hz | G3 196.00 Hz | B3 246.94 Hz | E4 329.63 Hz
            </div>
            <script>
            (function(){
              function initHomeCalc(){
                var instEl = document.getElementById('pb-home-inst');
                var a4El = document.getElementById('pb-home-a4');
                var btnEl = document.getElementById('pb-home-calc-btn');
                var outEl = document.getElementById('pb-home-freq-out');
                if(!instEl || !a4El || !outEl) return;
                var PRESETS = {
                  guitar: { label: '6-String Guitar', notes: [['E2',40],['A2',45],['D3',50],['G3',55],['B3',59],['E4',64]] },
                  uke: { label: 'Ukulele High-G', notes: [['G4',67],['C4',60],['E4',64],['A4',69]] },
                  violin: { label: 'Violin', notes: [['G3',55],['D4',62],['A4',69],['E5',76]] },
                  erhu: { label: 'Erhu (Inner/Outer)', notes: [['D4',62],['A4',69]] },
                  pipa: { label: 'Pipa 4-String', notes: [['A2',45],['D3',50],['E3',52],['A3',57]] },
                  dulcimer: { label: 'Mountain Dulcimer (DAd)', notes: [['D3',50],['A3',57],['D4',62]] },
                  dadgad: { label: 'DADGAD Guitar', notes: [['D2',38],['A2',45],['D3',50],['G3',55],['A3',57],['D4',62]] },
                  dropc: { label: 'Drop C Guitar', notes: [['C2',36],['G2',43],['C3',48],['F3',53],['A3',57],['D4',62]] }
                };
                function updateFreqs(){
                  var key = instEl.value || 'guitar';
                  var rawA4 = parseFloat(a4El.value);
                  var a4 = (isNaN(rawA4) || rawA4 < 400 || rawA4 > 480) ? 440 : rawA4;
                  var cents = 1200 * (Math.log(a4 / 440) / Math.LN2);
                  var sign = cents >= 0 ? '+' : '';
                  var p = PRESETS[key] || PRESETS.guitar;
                  var parts = p.notes.map(function(n){
                    var hz = a4 * Math.pow(2, (n[1] - 69) / 12);
                    return n[0] + ' ' + hz.toFixed(2) + ' Hz';
                  });
                  outEl.textContent = p.label + ' @ A4 = ' + a4.toFixed(1) + ' Hz (' + sign + cents.toFixed(1) + ' cents vs 440 Hz): ' + parts.join(' | ');
                }
                instEl.addEventListener('change', updateFreqs);
                a4El.addEventListener('input', updateFreqs);
                if(btnEl) btnEl.addEventListener('click', updateFreqs);
              }
              if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHomeCalc); else initHomeCalc();
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-5">
            <h2 class="text-lg font-bold text-slate-100">
              Complete PluckBench Directory: 28 Dedicated Instrument Tuners, Audio Analyzers &amp; Studio Calculators
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Every tool below runs directly in your browser with specialized string presets, octave-locked pitch tracking, and acoustic reference charts. Jump straight to the dedicated workbench for your instrument or audio engineering task:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div class="p-4 rounded-xl border border-slate-800 bg-slate-950/50 space-y-2">
                <h3 class="text-sm font-bold text-emerald-400">1. Western String &amp; Alternate Guitar Tuners</h3>
                <ul class="space-y-1.5 text-slate-300 leading-relaxed">
                  <li><a href="/guitar-tuner" class="text-emerald-400 font-semibold underline">Online 6-String Guitar Tuner</a> &mdash; Standard E (82.41&ndash;329.63 Hz), Drop D &amp; Half-Step Down presets.</li>
                  <li><a href="/ukulele-tuner" class="text-emerald-400 font-semibold underline">Online Ukulele Tuner</a> &mdash; High-G re-entrant (G4&ndash;C4&ndash;E4&ndash;A4), Low-G, and Baritone D&ndash;G&ndash;B&ndash;E modes.</li>
                  <li><a href="/violin-tuner" class="text-emerald-400 font-semibold underline">Online Violin Tuner</a> &mdash; Orchestral 440 / 442 Hz with pure Pythagorean fifth (3:2) intonation option.</li>
                  <li><a href="/bass-tuner" class="text-emerald-400 font-semibold underline">4 &amp; 5-String Sub-Bass Tuner</a> &mdash; Low B0 (30.87 Hz) and E1 (41.20 Hz) overtone-assisted pitch lock.</li>
                  <li><a href="/dadgad-tuner" class="text-emerald-400 font-semibold underline">DADGAD Celtic &amp; Fingerstyle Guitar Tuner</a> &mdash; Modal Dsus4 drone calibration (D2&ndash;A2&ndash;D3&ndash;G3&ndash;A3&ndash;D4).</li>
                  <li><a href="/facgce-tuner" class="text-emerald-400 font-semibold underline">FACGCE Midwest Emo &amp; Math-Rock Tuner</a> &mdash; Open Fmaj9 voicing with string-tension guidance.</li>
                  <li><a href="/drop-c-tuner" class="text-emerald-400 font-semibold underline">Drop C Heavy Guitar Tuner</a> &mdash; Low C2 (65.41 Hz) tracking with heavy-gauge setup chart.</li>
                </ul>
              </div>
              <div class="p-4 rounded-xl border border-slate-800 bg-slate-950/50 space-y-2">
                <h3 class="text-sm font-bold text-emerald-400">2. World, Traditional &amp; Folk Instrument Tuners</h3>
                <ul class="space-y-1.5 text-slate-300 leading-relaxed">
                  <li><a href="/guzheng-tuner" class="text-emerald-400 font-semibold underline">21-String Guzheng Tuner</a> &mdash; Full D/G/C/F/A/Bb pentatonic registers with green A-string anchors and Yanzhu bridge calculator.</li>
                  <li><a href="/erhu-tuner" class="text-emerald-400 font-semibold underline">Online Erhu Tuner (D4&ndash;A4)</a> &mdash; Bowed sustain tracking for inner D4 (293.66 Hz) and outer A4 (440.00 Hz) strings.</li>
                  <li><a href="/pipa-tuner" class="text-emerald-400 font-semibold underline">4-String Pipa Tuner (A2&ndash;D3&ndash;E3&ndash;A3)</a> &mdash; Fast lute transient filtering for steel-wound nylon strings.</li>
                  <li><a href="/kalimba-tuner" class="text-emerald-400 font-semibold underline">17-Key &amp; 21-Key Kalimba Thumb Piano Tuner</a> &mdash; Alternating left/right C-major tine layout (C4&ndash;E6) with tuning-hammer guide.</li>
                  <li><a href="/oud-tuner" class="text-emerald-400 font-semibold underline">Arabic &amp; Turkish Oud Tuner</a> &mdash; C&ndash;F&ndash;A&ndash;D&ndash;G&ndash;C and Boleslavsky/Turkish double-course ud presets.</li>
                  <li><a href="/shamisen-tuner" class="text-emerald-400 font-semibold underline">Japanese Shamisen Tuner</a> &mdash; Honchoshi (1-4-8), Niagari (1-5-8), and Sansagari (1-4-7) relative interval modes.</li>
                </ul>
              </div>
              <div class="p-4 rounded-xl border border-slate-800 bg-slate-950/50 space-y-2">
                <h3 class="text-sm font-bold text-emerald-400">3. Vocal, Practice, Rhythm &amp; Acoustic Meters</h3>
                <ul class="space-y-1.5 text-slate-300 leading-relaxed">
                  <li><a href="/vocal-range-test" class="text-emerald-400 font-semibold underline">Online Vocal Range Test &amp; Voice Type Finder</a> &mdash; Detect your lowest and highest sung notes (Bass to Soprano) in real time.</li>
                  <li><a href="/online-tone-generator" class="text-emerald-400 font-semibold underline">Online Tone Generator (20 Hz &ndash; 20,000 Hz)</a> &mdash; Pure sine/square/sawtooth oscillator, L/R speaker check, and subwoofer bass sweep.</li>
                  <li><a href="/online-metronome" class="text-emerald-400 font-semibold underline">Zero-Drift Web Audio Online Metronome</a> &mdash; Hardware-clocked 20&ndash;300 BPM click, tap tempo, and odd meters (5/4, 7/8).</li>
                  <li><a href="/guitar-chords" class="text-emerald-400 font-semibold underline">Interactive Guitar &amp; Ukulele Chord Library</a> &mdash; Voicing diagrams with strummed Karplus-Strong audio playback.</li>
                  <li><a href="/decibel-meter" class="text-emerald-400 font-semibold underline">Online Decibel Meter &amp; Spectrum Analyzer</a> &mdash; Real-time room dB monitoring and NIOSH safe-listening reference chart.</li>
                  <li><a href="/classroom-noise-meter" class="text-emerald-400 font-semibold underline">Classroom Noise Level Meter for Teachers</a> &mdash; Visual quiet/group-work traffic-light monitor running locally without recording students.</li>
                </ul>
              </div>
              <div class="p-4 rounded-xl border border-slate-800 bg-slate-950/50 space-y-2">
                <h3 class="text-sm font-bold text-emerald-400">4. Luthier, Studio Mixing &amp; Pitch Engineering Calculators</h3>
                <ul class="space-y-1.5 text-slate-300 leading-relaxed">
                  <li><a href="/bpm-to-ms-delay-time-calculator" class="text-emerald-400 font-semibold underline">BPM to Milliseconds (ms) Delay &amp; Reverb Pre-Delay Calculator</a> &mdash; Quarter, dotted-eighth, triplet, and LFO Hz sync tables.</li>
                  <li><a href="/432hz-vs-440hz-vs-442hz-pitch-frequency-calculator" class="text-emerald-400 font-semibold underline">432 Hz vs 440 Hz vs 442 Hz Pitch Converter</a> &mdash; Exact cent offsets (-31.77&cent; at 432 Hz; +7.85&cent; at 442 Hz) across all octaves.</li>
                  <li><a href="/guitar-string-gauge-tension-calculator" class="text-emerald-400 font-semibold underline">Guitar &amp; Bass String Gauge Tension Calculator</a> &mdash; Match scale length (24.75&Prime;&ndash;35&Prime;) and wound/plain gauges to balanced lbs tension.</li>
                  <li><a href="/capo-transposition-chord-chart-calculator" class="text-emerald-400 font-semibold underline">Guitar &amp; Ukulele Capo Key Transposition Calculator</a> &mdash; Instant concert-pitch chord converter for Capo frets 1 through 11.</li>
                  <li><a href="/drop-d-alternate-guitar-tuning-chart" class="text-emerald-400 font-semibold underline">Drop D, Open G &amp; Eb Alternate Tuning Frequency Chart</a> &mdash; Complete Hertz &amp; fret-offset reference.</li>
                  <li><a href="/guzheng-21-string-modulation-chart" class="text-emerald-400 font-semibold underline">21-String Guzheng Modulation &amp; Bridge Chart</a> &mdash; Printable 1=D/G/C/F/A/Bb string map.</li>
                  <li><a href="/interval-ear-trainer-frequency-ratio-calculator" class="text-emerald-400 font-semibold underline">Just Intonation vs 12-TET Interval &amp; Beat Frequency Calculator</a> &mdash; Acoustic beating Hz math for piano/string tuning.</li>
                  <li><a href="/online-stimmgeraet-gitarre" class="text-emerald-400 font-semibold underline">Online Stimmger&auml;t f&uuml;r Gitarre (E-A-D-G-H-e)</a> &mdash; German H/B notation &amp; Kammerton 440/442/443 Hz guide.</li>
                </ul>
              </div>
            </div>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              How Browser Pitch Detection Works: McLeod Autocorrelation vs Standard FFT Spectrum Bins
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Why do many generic microphone tuners jump erratically on low E2 guitar strings (82.41 Hz) or 5-string bass B0 strings (30.87 Hz)? A standard Fast Fourier Transform (FFT) running at a 48,000 Hz browser sample rate with a 2,048-sample buffer has a raw frequency bin spacing of <code>48,000 / 2,048 = 23.44 Hz</code>—wider than an entire musical third in the bass register, where a single semitone between E1 (41.20 Hz) and F1 (43.65 Hz) spans only 2.45 Hz.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              Instead of relying on coarse FFT bins, PluckBench computes time-domain normalized square difference autocorrelation (the McLeod Pitch Method) with parabolic peak interpolation across a 4,096-sample sliding window. Combined with harmonic overtone verification (confirming <code>2f</code> and <code>3f</code> integer multiples when small laptop microphones roll off sub-60 Hz fundamentals) and a 90-millisecond post-pluck transient gate, this architecture resolves pitch deviations down to fractions of a cent without sluggish multi-second lag.
            </p>
            <div class="p-4 rounded-xl border border-emerald-800/60 bg-emerald-950/30 space-y-3">
              <p class="text-xs font-bold text-emerald-300">
                Recommended Music Study Guides, Headless/Fretwork Guitars &amp; Musician Practice Gear
              </p>
              <p class="text-xs text-slate-300 leading-relaxed">
                Pairing accurate daily tuning with structured chord voicings, well-intonated stainless-steel fretwork, or practice accessories? Explore our vetted partner resources below:
              </p>
              <div class="flex flex-wrap gap-2.5 pt-1">
                <a href="https://bbux.me/b9xCEBDSZ" target="_blank" rel="sponsored noopener" style="display:inline-block; background:#047857 !important; color:#ffffff !important; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Explore Guitar Chord, Scale &amp; Alternate Tuning eBooks &rarr;</a>
                <a href="https://bbux.me/BarMtMwIw" target="_blank" rel="sponsored noopener" style="display:inline-block; background:#0f766e !important; color:#ffffff !important; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Compare Roasted-Maple &amp; Stainless-Fret Electric Guitars (EART) &rarr;</a>
                <a href="https://bbux.me/T9xC6WZH9" target="_blank" rel="sponsored noopener" style="display:inline-block; background:#1e293b !important; color:#ffffff !important; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Browse Musician Studio Accessories &amp; Gifts &rarr;</a>
              </div>
            </div>
          </section>`,
  },
  {
    slug: 'guitar-tuner',
    canonicalPath: '/guitar-tuner',
    priority: '0.9',
    keyword: 'online guitar tuner',
    title: 'Online Guitar Tuner - Standard & Drop D Tuning | PluckBench', // 59 chars
    description:
      'Looking for a fast online guitar tuner? Tune acoustic and electric guitars in Standard, Drop D, or Eb via microphone with sustain lock. Start tuning free!', // 154 chars
    h1: 'Online Guitar Tuner — Standard E, Drop D & Open Tunings via Microphone',
    instrumentName: 'Acoustic & Electric Guitar',
    tuningSummary: 'Standard (E2 A2 D3 G3 B3 E4), Drop D (D2 A2 D3 G3 B3 E4), Half-Step Down (Eb2-Eb4), Open G & DADGAD',
    freqRange: '73.42 Hz (D2) – 329.63 Hz (E4)',
    timbreDesc: 'Karplus-Strong acoustic steel-string and warm electric guitar reference tones',
    tuningRows: [
      ['6th String (Low E)', 'E2 (Standard) / D2 (Drop D)', '82.41 Hz / 73.42 Hz', 'Wound Bronze / Nickel'],
      ['5th String (A)', 'A2', '110.00 Hz', 'Wound Fundamental Lock'],
      ['4th String (D)', 'D3', '146.83 Hz', 'Sustain Window 95ms'],
      ['3rd String (G)', 'G3', '196.00 Hz', 'Intonation Compensated'],
      ['2nd String (B)', 'B3', '246.94 Hz', 'Plain Steel Precision'],
      ['1st String (High E)', 'E4', '329.63 Hz', '±1.0 Cent Lock Chime'],
    ],
    faq: [
      {
        q: 'How do I tune a 6-string guitar using this online guitar tuner?',
        a: 'Click the string you want to tune on the first-screen selector (from 6th string E2 to 1st string E4), grant microphone access, and pluck a single string cleanly. The sustain-phase detector locks onto the steady tone and plays a confirmation chime when the needle settles within ±2 cents.',
      },
      {
        q: 'Can I calibrate Drop D, Half-Step Down, and DADGAD alternate tunings?',
        a: 'Yes. Switch the tuning preset selector from Standard E to Drop D, Half-Step Down (Eb), Open G, or DADGAD, and the online guitar tuner automatically recalibrates all six target string frequencies and bandpass filters.',
      },
      {
        q: 'Why does the G3 string on acoustic guitars often sound slightly off?',
        a: 'Unwound G3 strings have high stiffness relative to their diameter, causing pronounced attack pitch chirp. PluckBench ignores the first 90ms attack peak so you tune the sustained pitch that listeners actually hear in chords.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-3">
            <h2 class="text-lg font-bold text-slate-100">
              Online Stimmgerät für Gitarre (Deutsch / DACH): E-A-D-G-H-e Standard-Stimmung &amp; H/B-Notation
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Suchen Sie ein deutschsprachiges <strong>Online Stimmgerät für Gitarre</strong> mit den deutschen Notennamen <strong>E2 &ndash; A2 &ndash; D3 &ndash; G3 &ndash; H3 &ndash; e4</strong> (Merkspruch: <em>&bdquo;Eine Alte Dame Geht Heringe essen&ldquo;</em>) sowie Kammerton-Umrechnung für <strong>440 Hz, 442 Hz und 443 Hz</strong>? Auf internationalen Tunern wird die deutsche <strong>2. Saite (H-Saite, 246,94 Hz)</strong> als <code class="text-emerald-400">B3</code> angezeigt, während das deutsche <em>B</em> (233,08 Hz) international <code class="text-emerald-400">Bb3</code> heißt. Öffnen Sie unseren vollständigen Leitfaden und interaktiven Rechner: <a href="/online-stimmgeraet-gitarre" class="text-emerald-400 font-semibold underline">Online Stimmgerät für Gitarre (E-A-D-G-H-e Frequenz- &amp; Saitenspannungs-Rechner) &rarr;</a>
            </p>
          </section>`,
  },
  {
    slug: 'ukulele-tuner',
    canonicalPath: '/ukulele-tuner',
    priority: '0.9',
    keyword: 'online ukulele tuner',
    title: 'Online Ukulele Tuner - GCEA Soprano & Baritone | PluckBench', // 59 chars
    description:
      'Need a reliable online ukulele tuner? Tune Soprano, Concert, Tenor (G4-C4-E4-A4), Low G, and Baritone ukuleles with nylon reference tones. Tune free today!', // 155 chars
    h1: 'Online Ukulele Tuner — Standard GCEA, Low G & Baritone Ukulele Tuning',
    instrumentName: 'Soprano, Concert, Tenor & Baritone Ukulele',
    tuningSummary: 'Standard Re-entrant G4-C4-E4-A4, Low G (G3-C4-E4-A4), Baritone (D3-G3-B3-E4)',
    freqRange: '146.83 Hz (D3) – 440.00 Hz (A4)',
    timbreDesc: 'Warm nylon-string physical modeling ukulele pluck synthesis',
    tuningRows: [
      ['4th String (Top G)', 'G4 (Re-entrant) / G3 (Low G)', '392.00 Hz / 196.00 Hz', 'Nylon / Fluorocarbon'],
      ['3rd String (Lowest Pitch C)', 'C4 (Middle C)', '261.63 Hz', 'Core Resonance String'],
      ['2nd String (E)', 'E4', '329.63 Hz', 'Sweet Major Third'],
      ['1st String (Bottom A)', 'A4 (Concert Pitch)', '440.00 Hz', '±1.5 Cent Sustain Lock'],
    ],
    faq: [
      {
        q: 'Why is the 4th string (G4) higher in pitch than the 3rd string (C4) on an online ukulele tuner?',
        a: 'Standard soprano, concert, and tenor ukuleles use re-entrant GCEA tuning where the 4th string is tuned to G4 (392.00 Hz), just below the 1st string A4 (440.00 Hz). Clear scientific pitch octave labels ensure you never accidentally over-tighten a string.',
      },
      {
        q: 'Why do new nylon ukulele strings keep going flat after tuning?',
        a: 'Fresh nylon and fluorocarbon ukulele strings stretch for several days. Tune each string up to pitch, gently stretch the string over the soundhole, and re-check with the online ukulele tuner until the sustain lock chime holds steady.',
      },
      {
        q: 'Are Low G and Baritone ukulele presets supported?',
        a: 'Yes. Select Low G (G3-C4-E4-A4) or Baritone (D3-G3-B3-E4) in the preset bar to update both the nylon reference pluck sound and the microphone target frequencies.',
      },
      {
        q: 'How does an automatic ukulele tuner detect G4 vs G3 without manual string selection?',
        a: 'In automatic chromatic detection mode, our 4096-sample McLeod Pitch Method (MPM) autocorrelation engine measures the fundamental period of your plucked string and compares it against both re-entrant High G4 (392.00 Hz) and linear Low G3 (196.00 Hz) using octave-disambiguation harmonic ratio checks.',
      },
      {
        q: 'What is the difference between Soprano, Concert, Tenor, and Baritone ukulele scale lengths?',
        a: 'Standard vibrating scale lengths (nut to saddle) are 13.5 inches (343 mm) for Soprano, 15.0 inches (381 mm) for Concert, 17.0 inches (432 mm) for Tenor, and 19.0 inches (483 mm) for Baritone. Soprano, Concert, and Tenor ukuleles all share G-C-E-A tuning, whereas Baritone ukuleles tune a fourth lower to D3-G3-B3-E4.',
      },
      {
        q: 'Wie stimmt man eine Ukulele online (Standard G-C-E-A & Bariton D-G-H-E)?',
        a: 'Auf Deutsch werden die vier Saiten einer Sopran-, Konzert- oder Tenor-Ukulele von oben (4. Saite) nach unten (1. Saite) auf G4 (392,00 Hz) – C4 (261,63 Hz) – E4 (329,63 Hz) – A4 (440,00 Hz) gestimmt. Bei einer Bariton-Ukulele lautet die Stimmung D3 – G3 – H3 – E4 (entspricht den vier hohen Saiten einer Gitarre).',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-emerald-800/70 bg-slate-900/80 space-y-5">
            <div class="text-xs text-slate-400 border-l-4 border-emerald-500 pl-3 py-1 bg-slate-950/60 rounded-r-lg">
              <strong>Acoustic Engineering &amp; Affiliate Disclosure:</strong> All ukulele frequencies on this page are derived from the ISO 16 standard concert pitch formula (<code>f = A4 &times; 2^((n-69)/12)</code>) and Mersenne&apos;s vibrating string law. When you purchase music theory books, session audio services, or practice accessories through partner links below, PluckBench may earn an affiliate commission at no extra cost to you.
            </div>
            <h2 class="text-lg font-bold text-slate-100">
              Interactive Ukulele String Frequency, Scale Length &amp; Mersenne Tension Calculator (2026)
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Whether you need an <strong>online tuner for ukulele</strong>, an <strong>automatic ukulele tuner</strong> reference chart, or exact string tension targets when switching a Concert or Tenor instrument from re-entrant High G4 (<code>392.00 Hz</code>) to linear Low G3 (<code>196.00 Hz</code>), use the calculator below to compute exact string frequencies and relative tension across any A4 concert calibration (432 Hz to 446 Hz):
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/90 p-4 rounded-xl border border-slate-800">
              <div>
                <label for="ukeScaleSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Ukulele Body &amp; Scale Length</label>
                <select id="ukeScaleSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="13.5">Soprano Ukulele (13.5 in / 343 mm)</option>
                  <option value="15.0" selected>Concert Ukulele (15.0 in / 381 mm)</option>
                  <option value="17.0">Tenor Ukulele (17.0 in / 432 mm)</option>
                  <option value="19.0">Baritone Ukulele (19.0 in / 483 mm)</option>
                </select>
              </div>
              <div>
                <label for="ukeTuningSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Target Tuning Preset</label>
                <select id="ukeTuningSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="gcea_high" selected>Standard Re-Entrant G4-C4-E4-A4 (High G)</option>
                  <option value="gcea_low">Linear Low-G Tuning G3-C4-E4-A4</option>
                  <option value="baritone">Baritone D3-G3-B3-E4 (German D-G-H-E)</option>
                  <option value="d6">Traditional D6 Tuning A4-D4-F#4-B4 (+2 Semitones)</option>
                </select>
              </div>
              <div>
                <label for="ukeA4Input" class="block text-xs font-bold text-slate-300 mb-1.5">Reference Concert Pitch A4 (Hz)</label>
                <input id="ukeA4Input" type="number" value="440" min="430" max="448" step="1" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100" />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button type="button" id="ukeCalcBtn" style="background:#047857 !important; color:#ffffff !important;" class="px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer">
                Calculate Ukulele String Hz &amp; Scale Tension &rarr;
              </button>
              <div class="flex flex-wrap gap-2">
                <a href="/capo-transposition-chord-chart-calculator" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Open Ukulele Capo Transposer &rarr;</a>
                <a href="/guitar-chords" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Interactive Chord Library &rarr;</a>
              </div>
            </div>
            <div id="ukeCalcResult" class="p-4 rounded-xl bg-slate-950 border border-emerald-700/60 text-xs text-slate-200 leading-relaxed font-mono">
              Concert Ukulele (15.0&quot; / 381 mm) | Standard G4-C4-E4-A4 @ A4=440 Hz: String 4 (G4) = 392.00 Hz | String 3 (C4) = 261.63 Hz | String 2 (E4) = 329.63 Hz | String 1 (A4) = 440.00 Hz | Relative Scale Tension Index: 1.00x (Fluorocarbon/Nylon Set ~27.4 lbs total)
            </div>
            <script>
            (function(){
              function initUkeCalc(){
                var scaleEl = document.getElementById("ukeScaleSelect");
                var tuneEl = document.getElementById("ukeTuningSelect");
                var a4El = document.getElementById("ukeA4Input");
                var btnEl = document.getElementById("ukeCalcBtn");
                var outEl = document.getElementById("ukeCalcResult");
                function calc(){
                  if(!scaleEl || !tuneEl || !a4El || !outEl) return;
                  var scaleIn = parseFloat(scaleEl.value) || 15.0;
                  var scaleMm = Math.round(scaleIn * 25.4);
                  var a4 = Math.max(415, Math.min(460, parseFloat(a4El.value) || 440));
                  var mode = tuneEl.value;
                  var semitones = [-2, -9, -5, 0];
                  var labels = ["String 4 (G4)", "String 3 (C4)", "String 2 (E4)", "String 1 (A4)"];
                  var modeName = "Standard Re-Entrant G4-C4-E4-A4";
                  if(mode === "gcea_low"){
                    semitones = [-14, -9, -5, 0];
                    labels = ["String 4 (Low G3)", "String 3 (C4)", "String 2 (E4)", "String 1 (A4)"];
                    modeName = "Linear Low-G G3-C4-E4-A4";
                  } else if(mode === "baritone"){
                    semitones = [-19, -14, -10, -5];
                    labels = ["String 4 (D3)", "String 3 (G3)", "String 2 (B3/H3)", "String 1 (E4)"];
                    modeName = "Baritone D3-G3-B3-E4";
                  } else if(mode === "d6"){
                    semitones = [0, -7, -3, 2];
                    labels = ["String 4 (A4)", "String 3 (D4)", "String 2 (F#4)", "String 1 (B4)"];
                    modeName = "Traditional D6 A4-D4-F#4-B4";
                  }
                  var parts = [];
                  for(var i=0; i<4; i++){
                    var f = a4 * Math.pow(2, semitones[i] / 12.0);
                    parts.push(labels[i] + " = " + f.toFixed(2) + " Hz");
                  }
                  var tensionRatio = Math.pow(scaleIn / 15.0, 2) * Math.pow(a4 / 440.0, 2) * (mode === "d6" ? 1.26 : 1.0);
                  var totalLbs = (27.4 * tensionRatio).toFixed(1);
                  outEl.textContent = "Scale " + scaleIn.toFixed(1) + " in (" + scaleMm + " mm) | " + modeName + " @ A4=" + a4 + " Hz: " + parts.join(" | ") + " | Relative Tension Multiplier: " + tensionRatio.toFixed(2) + "x (~" + totalLbs + " lbs total set tension)";
                }
                if(btnEl) btnEl.addEventListener("click", calc);
                if(scaleEl) scaleEl.addEventListener("change", calc);
                if(tuneEl) tuneEl.addEventListener("change", calc);
                if(a4El) a4El.addEventListener("input", calc);
              }
              if(document.readyState === "loading"){
                document.addEventListener("DOMContentLoaded", initUkeCalc);
              } else {
                initUkeCalc();
              }
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Complete Ukulele Tuning Chart: Standard GCEA, Low G, Baritone &amp; D6 Frequencies
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              When using an <strong>online ukulele tuner</strong> with a laptop or smartphone microphone, understanding the difference between <strong>re-entrant tuning</strong> and <strong>linear tuning</strong> prevents broken strings and octave confusion. On a standard Soprano (<code>13.5&quot;</code> scale), Concert (<code>15.0&quot;</code> scale), or Tenor (<code>17.0&quot;</code> scale) ukulele, the top 4th string is tuned to <strong>G4 (392.00 Hz)</strong>—which is actually a fifth <em>higher</em> than the 3rd string <strong>C4 (261.63 Hz, Middle C)</strong> and just one whole step lower than the bottom 1st string <strong>A4 (440.00 Hz)</strong>. That bright, closely voiced cluster gives Hawaiian ukulele strumming its unmistakable chime.
            </p>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-300">
                    <th class="py-2 pr-3 font-semibold">Ukulele Tuning System</th>
                    <th class="py-2 pr-3 font-semibold">4th String (Top)</th>
                    <th class="py-2 pr-3 font-semibold">3rd String</th>
                    <th class="py-2 pr-3 font-semibold">2nd String</th>
                    <th class="py-2 font-semibold">1st String (Bottom)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/70 text-slate-300">
                  <tr>
                    <td class="py-2 pr-3 font-bold text-emerald-400">Standard C6 Re-Entrant (High G)</td>
                    <td class="py-2 pr-3 font-mono">G4 (392.00 Hz)</td>
                    <td class="py-2 pr-3 font-mono">C4 (261.63 Hz)</td>
                    <td class="py-2 pr-3 font-mono">E4 (329.63 Hz)</td>
                    <td class="py-2 font-mono">A4 (440.00 Hz)</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-3 font-bold text-emerald-400">Linear Low-G (Solo Fingerstyle)</td>
                    <td class="py-2 pr-3 font-mono">G3 (196.00 Hz)</td>
                    <td class="py-2 pr-3 font-mono">C4 (261.63 Hz)</td>
                    <td class="py-2 pr-3 font-mono">E4 (329.63 Hz)</td>
                    <td class="py-2 font-mono">A4 (440.00 Hz)</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-3 font-bold text-emerald-400">Baritone Ukulele (Guitar DGBE)</td>
                    <td class="py-2 pr-3 font-mono">D3 (146.83 Hz)</td>
                    <td class="py-2 pr-3 font-mono">G3 (196.00 Hz)</td>
                    <td class="py-2 pr-3 font-mono">B3 / H3 (246.94 Hz)</td>
                    <td class="py-2 font-mono">E4 (329.63 Hz)</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-3 font-bold text-emerald-400">Traditional D6 (Soprano ADF#B)</td>
                    <td class="py-2 pr-3 font-mono">A4 (440.00 Hz)</td>
                    <td class="py-2 pr-3 font-mono">D4 (293.66 Hz)</td>
                    <td class="py-2 pr-3 font-mono">F#4 (369.99 Hz)</td>
                    <td class="py-2 font-mono">B4 (493.88 Hz)</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-3 font-bold text-emerald-400">Hawaiian Slack-Key (Taro Patch C)</td>
                    <td class="py-2 pr-3 font-mono">G4 (392.00 Hz)</td>
                    <td class="py-2 pr-3 font-mono">C4 (261.63 Hz)</td>
                    <td class="py-2 pr-3 font-mono">E4 (329.63 Hz)</td>
                    <td class="py-2 font-mono">G4 (392.00 Hz)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Important Note on Low G Strings:</strong> You cannot simply loosen a standard unweighted High-G4 nylon string down a full octave to <code>G3 = 196.00 Hz</code>; at one-quarter of its design tension (by Mersenne&apos;s Law, halving frequency reduces tension by <code>75%</code>), a thin G4 string becomes floppy and unplayable. To tune to Low G3, install a dedicated wound copper-nylon or high-density fluorocarbon <code>.032&quot;–.036&quot;</code> Low-G fourth string. For deeper string mass and tension physics, compare our <a href="/guitar-string-gauge-tension-calculator" class="text-emerald-400 underline">String Gauge &amp; Tension Calculator</a> and <a href="/432hz-vs-440hz-vs-442hz-pitch-frequency-calculator" class="text-emerald-400 underline">432 Hz vs 440 Hz vs 442 Hz Pitch Frequency Calculator</a>.
            </p>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Ukulele Chords Tuner Online: Essential Beginner Chord Fingerings &amp; Intonation Check
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Players searching for a <strong>ukulele chords tuner online</strong> often notice that their ukulele reads &ldquo;in tune&rdquo; on open strings (<code>0-0-0-0</code>, which forms a natural <code>C6</code> chord: G4–C4–E4–A4) yet sounds slightly sharp when fretting first-position chords like <code>F Major</code> or <code>G7</code>. Because short-scale ukulele strings (especially 13.5-inch Soprano models) experience higher relative deflection angle when pressed down behind the 1st or 2nd fret, use these 8 core chord shapes to verify both open-string calibration and fretted intonation—or open our full <a href="/guitar-chords" class="text-emerald-400 underline">Interactive Guitar &amp; Ukulele Chord Library</a> and <a href="/capo-transposition-chord-chart-calculator" class="text-emerald-400 underline">Capo Transposition Chord Chart Calculator</a>:
            </p>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-300">
                    <th class="py-2 pr-3 font-semibold">Chord Name</th>
                    <th class="py-2 pr-3 font-semibold">Fret Diagram (G-C-E-A)</th>
                    <th class="py-2 pr-3 font-semibold">Sounding Notes (Low to High)</th>
                    <th class="py-2 font-semibold">Target Fundamental Hz Check</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/70 text-slate-300">
                  <tr>
                    <td class="py-2 pr-3 font-bold text-emerald-400">C Major (C)</td>
                    <td class="py-2 pr-3 font-mono">0 – 0 – 0 – 3</td>
                    <td class="py-2 pr-3">G4 – C4 – E4 – C5</td>
                    <td class="py-2 font-mono">392.00 / 261.63 / 329.63 / 523.25 Hz</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-3 font-bold text-emerald-400">A Minor (Am)</td>
                    <td class="py-2 pr-3 font-mono">2 – 0 – 0 – 0</td>
                    <td class="py-2 pr-3">A4 – C4 – E4 – A4</td>
                    <td class="py-2 font-mono">440.00 / 261.63 / 329.63 / 440.00 Hz</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-3 font-bold text-emerald-400">F Major (F)</td>
                    <td class="py-2 pr-3 font-mono">2 – 0 – 1 – 0</td>
                    <td class="py-2 pr-3">A4 – C4 – F4 – A4</td>
                    <td class="py-2 font-mono">440.00 / 261.63 / 349.23 / 440.00 Hz</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-3 font-bold text-emerald-400">G Major (G)</td>
                    <td class="py-2 pr-3 font-mono">0 – 2 – 3 – 2</td>
                    <td class="py-2 pr-3">G4 – D4 – G4 – B4</td>
                    <td class="py-2 font-mono">392.00 / 293.66 / 392.00 / 493.88 Hz</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-3 font-bold text-emerald-400">G Dominant 7th (G7)</td>
                    <td class="py-2 pr-3 font-mono">0 – 2 – 1 – 2</td>
                    <td class="py-2 pr-3">G4 – D4 – F4 – B4</td>
                    <td class="py-2 font-mono">392.00 / 293.66 / 349.23 / 493.88 Hz</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-3 font-bold text-emerald-400">D Minor (Dm)</td>
                    <td class="py-2 pr-3 font-mono">2 – 2 – 1 – 0</td>
                    <td class="py-2 pr-3">A4 – D4 – F4 – A4</td>
                    <td class="py-2 font-mono">440.00 / 293.66 / 349.23 / 440.00 Hz</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Pro Intonation Tip (The A Minor Unison Check):</strong> Fret the 4th string at the 2nd fret (<code>2-0-0-0</code>, <code>A Minor</code>) and pluck the 4th string and open 1st string together. Both should produce a beatless unison at <strong>A4 = 440.00 Hz</strong>. If the fretted 4th string sounds 8 to 15 cents sharp compared to the open 1st string, your nut slot on the G string is slightly high—you can sweeten first-position chords by tuning the open G4 string down 2 to 3 cents (to ~<code>391.3 Hz</code>).
            </p>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-3" lang="de">
            <h2 class="text-lg font-bold text-slate-100">
              Ukulele stimmen online per Mikrofon: G-C-E-A Standardstimmung, Low G &amp; Bariton (Deutsch)
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Möchten Sie Ihre <strong>Ukulele stimmen online</strong> direkt im Browser über das Mikrofon Ihres Smartphones, Tablets oder Laptops? Bei einer Sopran-, Konzert- oder Tenor-Ukulele lautet die hawaiianische Standardstimmung von der obersten (4.) zur untersten (1.) Saite <strong>G4 (392,00 Hz) – C4 (261,63 Hz) – E4 (329,63 Hz) – A4 (440,00 Hz)</strong> (Eselsbrücke: <em>&bdquo;Gute Clowns Essen Alles&ldquo;</em>). Beachten Sie die rückläufige (<em>re-entrant</em>) Oktavlage: Die 4. Saite (<code>G4</code>) klingt höher als die 3. Saite (<code>C4</code>) und liegt nur einen Ganzton unter der 1. Saite (<code>A4</code>).
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              Spielen Sie hingegen eine größere <strong>Bariton-Ukulele</strong> (Mensur ca. 483 mm), wird diese exakt wie die vier hohen Saiten einer Gitarre auf <strong>D3 (146,83 Hz) – G3 (196,00 Hz) – H3 (international B3, 246,94 Hz) – E4 (329,63 Hz)</strong> gestimmt. Weitere Informationen zur deutschen H/B-Notation und Kammerton-Kalibrierung (440 Hz / 442 Hz) finden Sie in unserem deutschen Leitfaden <a href="/online-stimmgeraet-gitarre" class="text-emerald-400 underline font-semibold">Online Stimmgerät für Gitarre (E-A-D-G-H-e Frequenz-Rechner)</a>.
            </p>
          </section>`,
  },
  {
    slug: 'violin-tuner',
    canonicalPath: '/violin-tuner',
    priority: '0.85',
    keyword: 'online violin tuner',
    title: 'Online Violin Tuner - G3 D4 A4 E5 & 442Hz Pitch | PluckBench', // 60 chars
    description:
      'Searching for a precise online violin tuner? Tune G3, D4, A4, and E5 strings with bowed reference tones, 440Hz/442Hz A4 calibration, and just intonation.', // 153 chars
    h1: 'Online Violin Tuner — Precision G3 D4 A4 E5 Bowed Reference & 442Hz Calibration',
    instrumentName: 'Violin, Viola & Cello',
    tuningSummary: 'Violin Standard (G3-D4-A4-E5), Viola (C3-G3-D4-A4), Cello (C2-G2-D3-A3)',
    freqRange: '196.00 Hz (G3) – 659.25 Hz (E5)',
    timbreDesc: 'Continuous bowed sawtooth-harmonic resonator with warm wooden body formants',
    tuningRows: [
      ['4th String (Lowest G)', 'G3', '196.00 Hz (at A4=440Hz)', 'Silver / Synthetic Core'],
      ['3rd String (D)', 'D4', '293.66 Hz (at A4=440Hz)', 'Warm Middle Register'],
      ['2nd String (A — Orchestral Ref)', 'A4', '440.00 Hz / 442.00 Hz', 'Primary Tuning Reference'],
      ['1st String (Highest E)', 'E5', '659.25 Hz (at A4=440Hz)', 'Fine-Tuner Precision'],
    ],
    faq: [
      {
        q: 'Should I tune my violin to 440 Hz or 442 Hz on this online violin tuner?',
        a: 'Solo and chamber players often use 440 Hz, while many modern symphony orchestras tune A4 to 442 Hz for brighter projection. You can adjust A4 calibration in 1 Hz steps from 430 Hz to 450 Hz in the calibration toolbar.',
      },
      {
        q: 'Should I pluck (pizzicato) or bow when calibrating violin strings?',
        a: 'For initial peg adjustments, plucking works well; for final fine-tuner calibration, bow smoothly in the middle of the bow. This online violin tuner locks onto continuous bowed sustain with ±0.5 cent visual resolution.',
      },
      {
        q: 'Are pure fifths and Pythagorean temperament supported for bowed strings?',
        a: 'Yes. Switch the temperament selector between 12-TET Equal Temperament, Just Intonation, and Pythagorean tuning to match solo or string quartet intonation requirements.',
      },
      {
        q: 'What is the difference between pure fifths (3:2) and equal-tempered violin tuning?',
        a: 'Violin strings are tuned in perfect fifths. A pure fifth has a 3:2 frequency ratio (702.0 cents), while 12-TET equal temperament uses 700 cents. At A4 = 440 Hz the pure-fifth E5 is 660.00 Hz and the equal-tempered E5 is 659.26 Hz, a gap of about 2 cents. Many string players tune open fifths slightly wide to the pure ratio and adjust fingered notes by ear.',
      },
      {
        q: 'Wie kann ich meine Geige online stimmen (G-D-A-E)?',
        a: 'Geige stimmen online: Die vier Saiten werden in reinen Quinten von tief nach hoch auf G3 (196,00 Hz), D4 (293,66 Hz), A4 (440,00 Hz) und E5 (659,26 Hz) gestimmt. Stimmen Sie zuerst die A-Saite auf 440 Hz oder 442 Hz, dann D, G und E. Fuer die Feineinstellung am Feinstimmer streichen Sie die Saite mit dem Bogen.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-emerald-800/70 bg-slate-900/80 space-y-5">
            <div class="text-xs text-slate-400 border-l-4 border-emerald-500 pl-3 py-1 bg-slate-950/60 rounded-r-lg">
              <strong>Acoustic Engineering &amp; Affiliate Disclosure:</strong> Frequencies on this page come from the equal-temperament formula (<code>f = A4 &times; 2^((n-69)/12)</code>) and the pure fifth ratio 3:2. Fractional-size string lengths are nominal approximations that vary by maker, so measure your own instrument. If you buy lessons, recordings or practice material through partner links on this page, PluckBench may earn a commission at no extra cost to you.
            </div>
            <h2 class="text-lg font-bold text-slate-100">
              Violin Pitch &amp; Fractional Size Calculator: 12-TET vs Pure Fifths at 440, 442 and 443 Hz
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Use this <strong>online violin tuner</strong> companion to compute target frequencies for G3, D4, A4 and E5 in equal temperament or in pure 3:2 fifths, and to see how string tension scales when the same string is used on a shorter fractional-size violin (4/4, 3/4, 1/2 or 1/4).
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/90 p-4 rounded-xl border border-slate-800">
              <div>
                <label for="vioA4" class="block text-xs font-bold text-slate-300 mb-1.5">Concert pitch A4 (Hz)</label>
                <select id="vioA4" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="440" selected>440 Hz</option>
                  <option value="442">442 Hz</option>
                  <option value="443">443 Hz</option>
                </select>
              </div>
              <div>
                <label for="vioTemper" class="block text-xs font-bold text-slate-300 mb-1.5">Interval model</label>
                <select id="vioTemper" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="et" selected>12-TET equal temperament</option>
                  <option value="pure">Pure fifths (3:2 from A4)</option>
                </select>
              </div>
              <div>
                <label for="vioSize" class="block text-xs font-bold text-slate-300 mb-1.5">Violin size (nominal string length)</label>
                <select id="vioSize" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="1" selected>4/4 full size (about 330 mm)</option>
                  <option value="0.94">3/4 (about 310 mm)</option>
                  <option value="0.85">1/2 (about 280 mm)</option>
                  <option value="0.77">1/4 (about 255 mm)</option>
                </select>
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button type="button" id="vioCalcBtn" style="background:#047857 !important; color:#ffffff !important;" class="px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer">Calculate Violin String Frequencies &rarr;</button>
              <div class="flex flex-wrap gap-2">
                <a href="/432hz-vs-440hz-vs-442hz-pitch-frequency-calculator" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">440 Hz vs 442 Hz Orchestra Pitch Tool &rarr;</a>
                <a href="/interval-ear-trainer-frequency-ratio-calculator" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Pure Fifth Beat Frequency Guide &rarr;</a>
              </div>
            </div>
            <div id="vioCalcResult" class="p-4 rounded-xl bg-slate-950 border border-emerald-700/60 text-xs text-slate-200 leading-relaxed font-mono">
              12-TET at A4=440 Hz: G3 = 196.00 Hz | D4 = 293.66 Hz | A4 = 440.00 Hz | E5 = 659.26 Hz | Relative tension on a 4/4 string: 1.00x
            </div>
            <script>
            (function(){
              function initVioCalc(){
                var a4El = document.getElementById("vioA4");
                var tEl = document.getElementById("vioTemper");
                var sEl = document.getElementById("vioSize");
                var bEl = document.getElementById("vioCalcBtn");
                var oEl = document.getElementById("vioCalcResult");
                function calc(){
                  if(!a4El || !tEl || !sEl || !oEl) return;
                  var a4 = parseFloat(a4El.value) || 440;
                  var mode = tEl.value;
                  var scale = parseFloat(sEl.value) || 1;
                  var f;
                  if(mode === "pure"){
                    f = [a4 / 2.25, a4 / 1.5, a4, a4 * 1.5];
                  } else {
                    f = [a4 * Math.pow(2, -14 / 12), a4 * Math.pow(2, -7 / 12), a4, a4 * Math.pow(2, 7 / 12)];
                  }
                  var names = ["G3", "D4", "A4", "E5"];
                  var parts = [];
                  for(var i = 0; i < 4; i++){ parts.push(names[i] + " = " + f[i].toFixed(2) + " Hz"); }
                  var tension = Math.pow(scale, 2);
                  var label = mode === "pure" ? "Pure fifths (3:2)" : "12-TET";
                  oEl.textContent = label + " at A4=" + a4 + " Hz: " + parts.join(" | ") + " | Relative tension for the same string at this scale length: " + tension.toFixed(2) + "x of a 4/4 setup";
                }
                if(bEl) bEl.addEventListener("click", calc);
                if(a4El) a4El.addEventListener("change", calc);
                if(tEl) tEl.addEventListener("change", calc);
                if(sEl) sEl.addEventListener("change", calc);
              }
              if(document.readyState === "loading"){
                document.addEventListener("DOMContentLoaded", initVioCalc);
              } else {
                initVioCalc();
              }
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Pythagorean Pure Fifths vs 12-TET: Violin Open-String Frequency Table
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              A violin is tuned in four stacked perfect fifths: G3&ndash;D4, D4&ndash;A4 and A4&ndash;E5. A <strong>pure (Pythagorean) fifth</strong> has a frequency ratio of exactly 3:2, which is 701.96 cents. 12-TET equal temperament narrows every fifth to 700 cents so that all keys sound equally acceptable on fixed-pitch instruments. On a violin the difference is small, about two cents per fifth, and many players tune open strings to resonate as pure fifths while adjusting fingered notes by ear.
            </p>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-300">
                    <th class="py-2 pr-3 font-semibold">String</th>
                    <th class="py-2 pr-3 font-semibold">12-TET @ 440</th>
                    <th class="py-2 pr-3 font-semibold">Pure 3:2 @ 440</th>
                    <th class="py-2 pr-3 font-semibold">12-TET @ 442</th>
                    <th class="py-2 pr-3 font-semibold">Pure 3:2 @ 442</th>
                    <th class="py-2 pr-3 font-semibold">12-TET @ 443</th>
                    <th class="py-2 font-semibold">Pure 3:2 @ 443</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/70 text-slate-300 font-mono">
                  <tr><td class="py-2 pr-3 font-bold text-emerald-400">G3</td><td class="py-2 pr-3">196.00</td><td class="py-2 pr-3">195.56</td><td class="py-2 pr-3">196.89</td><td class="py-2 pr-3">196.44</td><td class="py-2 pr-3">197.33</td><td class="py-2">196.89</td></tr>
                  <tr><td class="py-2 pr-3 font-bold text-emerald-400">D4</td><td class="py-2 pr-3">293.66</td><td class="py-2 pr-3">293.33</td><td class="py-2 pr-3">295.00</td><td class="py-2 pr-3">294.67</td><td class="py-2 pr-3">295.67</td><td class="py-2">295.33</td></tr>
                  <tr><td class="py-2 pr-3 font-bold text-emerald-400">A4</td><td class="py-2 pr-3">440.00</td><td class="py-2 pr-3">440.00</td><td class="py-2 pr-3">442.00</td><td class="py-2 pr-3">442.00</td><td class="py-2 pr-3">443.00</td><td class="py-2">443.00</td></tr>
                  <tr><td class="py-2 pr-3 font-bold text-emerald-400">E5</td><td class="py-2 pr-3">659.26</td><td class="py-2 pr-3">660.00</td><td class="py-2 pr-3">662.25</td><td class="py-2 pr-3">663.00</td><td class="py-2 pr-3">663.75</td><td class="py-2">664.50</td></tr>
                </tbody>
              </table>
            </div>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Which A4 should you choose?</strong> Many players use 440 Hz for solo practice and recordings; some ensembles tune higher, commonly 442 Hz or 443 Hz, so check with your teacher or conductor. For a deeper look at reference pitch choices see our <a href="/432hz-vs-440hz-vs-442hz-pitch-frequency-calculator" class="text-emerald-400 underline">432 Hz vs 440 Hz vs 442 Hz Pitch Frequency Calculator</a>, and for general string tension physics use the <a href="/guitar-string-gauge-tension-calculator" class="text-emerald-400 underline">String Gauge &amp; Tension Calculator</a>.
            </p>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              How to Tune a Violin Online Step by Step: A, then D, G and E
            </h2>
            <ol class="list-decimal pl-5 space-y-2 text-xs leading-relaxed text-slate-300">
              <li><strong>Start with A4.</strong> Pluck or bow the open A string and bring it to 440 Hz, or 442 Hz if your group uses it, using the peg until it is close and then the fine tuner.</li>
              <li><strong>Tune D4 to A4.</strong> Bow the open A and D together and adjust D until the two strings sound a steady, beat-free fifth. The target is 293.66 Hz in equal temperament.</li>
              <li><strong>Tune G3 to D4.</strong> Repeat the process for the open G string, aiming for 196.00 Hz at A4 = 440 Hz.</li>
              <li><strong>Tune E5 to A4.</strong> Use the fine tuner on the E string; a peg can easily overshoot this thin string. The target is 659.26 Hz in equal temperament.</li>
              <li><strong>Re-check A4.</strong> Adjusting other strings changes bridge and soundpost tension slightly, so verify the A string again and repeat if needed.</li>
              <li><strong>Be gentle with new strings.</strong> New strings stretch and drift for days; tune a little at a time and check the pegs are seated firmly.</li>
            </ol>
            <p class="text-xs leading-relaxed text-slate-300">
              If you play viola or cello, the same fifths pattern applies one octave or two lower; use the instrument rows in the tuning summary above. Always ask a teacher or luthier before changing strings or adjusting the soundpost.
            </p>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-3" lang="de">
            <h2 class="text-lg font-bold text-slate-100">
              Geige stimmen online per Mikrofon: G-D-A-E in reinen Quinten (Deutsch)
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Wer seine <strong>Geige online stimmen</strong> m&ouml;chte, beginnt mit der A-Saite: <strong>A4 = 440 Hz</strong> (in vielen Orchestern auch 442 Hz oder 443 Hz). Danach werden die &uuml;brigen Saiten in reinen Quinten (Frequenzverh&auml;ltnis 3:2) angestimmt: <strong>G3 = 196,00 Hz, D4 = 293,66 Hz, A4 = 440,00 Hz, E5 = 659,26 Hz</strong> bei gleichstufiger Stimmung. Die Reihenfolge von tief nach hoch lautet G-D-A-E.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              Tipp f&uuml;r die Praxis: Stimmen Sie zun&auml;chst mit den Wirbeln grob vor und nutzen Sie danach den Feinstimmer, besonders an der E-Saite. Streichen Sie mit dem Bogen in der Mitte, damit das Mikrofon einen gleichm&auml;&szlig;igen Ton h&ouml;rt. Weitere Hinweise zur deutschen Notation und zum Kammerton finden Sie in unserem <a href="/online-stimmgeraet-gitarre" class="text-emerald-400 underline font-semibold">Online Stimmger&auml;t f&uuml;r Gitarre</a>.
            </p>
          </section>`,
  },
  {
    slug: 'guzheng-tuner',
    canonicalPath: '/guzheng-tuner',
    priority: '0.85',
    keyword: 'online guzheng tuner',
    title: 'Online Guzheng Tuner - 21-String D, G & C Major | PluckBench', // 60 chars
    description:
      'Need an authentic online guzheng tuner? Tune all 21 strings in D Major, G Major, or C Major pentatonic scales with sustain pitch lock and guzheng tones.', // 153 chars
    h1: 'Online Guzheng Tuner — 21-String D Major, G Major & Pentatonic Bridge Calibration',
    instrumentName: '21-String Chinese Guzheng (古筝)',
    tuningSummary: 'D Major Pentatonic (1=D: D2 E2 F#2 A2 B2 ... D6), G Major (1=G), C Major (1=C)',
    freqRange: '73.42 Hz (String 21 D2) – 1174.66 Hz (String 1 D6)',
    timbreDesc: 'Authentic Guzheng plucked resonance with silk-steel harmonic overtones',
    tuningRows: [
      ['Strings 21–17 (Bass Octave)', 'D2 – E2 – F#2 – A2 (Green) – B2', '73.42 Hz – 123.47 Hz', 'Wound Copper-Steel Bass'],
      ['Strings 16–12 (Tenor Octave)', 'D3 – E3 – F#3 – A3 (Green) – B3', '146.83 Hz – 246.94 Hz', 'Warm Resonant Register'],
      ['Strings 11–7 (Middle Octave)', 'D4 – E4 – F#4 – A4 (Green) – B4', '293.66 Hz – 493.88 Hz', 'A4=440Hz Green String 8'],
      ['Strings 6–1 (Treble Octave)', 'D5 – E5 – F#5 – A5 (Green) – B5 – D6', '587.33 Hz – 1174.66 Hz', 'Sustain Chirp Filtered'],
    ],
    faq: [
      {
        q: 'Why do Guzheng strings show a huge pitch jump right when plucked with picks?',
        a: 'Guzheng strings span over 160 cm across movable bridges (YanZhu), so tortoise-shell or nylon picks create a strong initial tension spike. Our online guzheng tuner filters out the first 110ms attack chirp and measures the true sustained resonance.',
      },
      {
        q: 'Which strings are the green marker strings on a 21-string Guzheng?',
        a: 'In standard D Major (1=D) tuning, the green strings (Strings 3, 8, 13, and 18 or 4, 9, 14, and 19) serve as visual pentatonic octave landmarks. You can switch display notation to Numbered Musical Notation (Jianpu 1-2-3-5-6) inside the online guzheng tuner.',
      },
      {
        q: 'How do I modulate from D Major to G Major on a Guzheng?',
        a: 'Select Guzheng in the preset bar and switch the tuning variant to G Major, raising the four F# strings (#4, #9, #14, and #19) by +100 cents to G natural by sliding their movable Yanzhu bridges 1.5 to 2.5 cm to the right.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Interactive 21-String Guzheng Key-Change Calculator (D Major &rarr; G, C, F, A &amp; Bb)
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Starting from standard <strong>1=D Major</strong> pentatonic tuning, select your target performance key below to see the exact <strong>Yanzhu (雁柱) bridge shift direction</strong> for every affected string across all four octaves—without touching your tuning wrench:
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label for="gz-target-key" class="block text-[11px] font-bold text-slate-400 mb-1">Target Key (From 1=D Major)</label>
                <select id="gz-target-key" class="w-full px-3 py-2 text-xs font-semibold rounded-lg">
                  <option value="G" selected>1=G Major (Raise F# &rarr; G)</option>
                  <option value="C">1=C Major (Raise F#&rarr;G &amp; B&rarr;C)</option>
                  <option value="F">1=F Major (Raise F#&rarr;G, B&rarr;C &amp; E&rarr;F)</option>
                  <option value="A">1=A Major (Lower D &rarr; C#)</option>
                  <option value="Bb">1=Bb Major (Raise F#&rarr;G, B&rarr;C, E&rarr;F, A&rarr;Bb)</option>
                </select>
              </div>
              <div>
                <label for="gz-a4-ref" class="block text-[11px] font-bold text-slate-400 mb-1">Concert Pitch Reference</label>
                <select id="gz-a4-ref" class="w-full px-3 py-2 text-xs font-semibold rounded-lg">
                  <option value="440" selected>A4 = 440 Hz (Standard)</option>
                  <option value="442">A4 = 442 Hz (Concert Ensemble)</option>
                </select>
              </div>
              <button id="gz-calc-btn" type="button" class="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-bold cursor-pointer">
                Calculate Bridge Shifts
              </button>
            </div>
            <div id="gz-shift-output" class="p-3.5 rounded-xl border border-slate-700 bg-slate-950/60 text-xs leading-relaxed text-slate-200 font-mono">
              1=G Major (from 1=D @ A4=440Hz): Slide 4 bridges RIGHT (+100¢, ~1.8–2.5 cm) &rarr; Strings #4 (F#5&rarr;G5 783.99 Hz), #9 (F#4&rarr;G4 392.00 Hz), #14 (F#3&rarr;G3 196.00 Hz), #19 (F#2&rarr;G2 98.00 Hz). Press left of each bridge once to equalize string tension.
            </div>
            <script>
            (function(){
              function initGz(){
                var kEl = document.getElementById('gz-target-key');
                var aEl = document.getElementById('gz-a4-ref');
                var oEl = document.getElementById('gz-shift-output');
                var bEl = document.getElementById('gz-calc-btn');
                if(!kEl || !oEl) return;
                var MAP = {
                  G:  { dir: 'RIGHT (+100¢, ~1.8–2.5 cm)', moves: [['#4','F#5','G5',79],['#9','F#4','G4',67],['#14','F#3','G3',55],['#19','F#2','G2',43]] },
                  C:  { dir: 'RIGHT (+100¢, ~1.8–2.5 cm)', moves: [['#2','B5','C6',84],['#4','F#5','G5',79],['#7','B4','C5',72],['#9','F#4','G4',67],['#12','B3','C4',60],['#14','F#3','G3',55],['#17','B2','C3',48],['#19','F#2','G2',43]] },
                  F:  { dir: 'RIGHT (+100¢, ~1.8–2.5 cm)', moves: [['#2','B5','C6',84],['#4','F#5','G5',79],['#5','E5','F5',77],['#7','B4','C5',72],['#9','F#4','G4',67],['#10','E4','F4',65],['#12','B3','C4',60],['#14','F#3','G3',55],['#15','E3','F3',53],['#17','B2','C3',48],['#19','F#2','G2',43],['#20','E2','F2',41]] },
                  A:  { dir: 'LEFT (-100¢, ~1.8–2.5 cm)',  moves: [['#1','D6','C#6',85],['#6','D5','C#5',73],['#11','D4','C#4',61],['#16','D3','C#3',49],['#21','D2','C#2',37]] },
                  Bb: { dir: 'RIGHT (+100¢, ~1.8–2.5 cm)', moves: [['#2','B5','C6',84],['#3(Grn)','A5','Bb5',82],['#4','F#5','G5',79],['#5','E5','F5',77],['#7','B4','C5',72],['#8(Grn)','A4','Bb4',70],['#9','F#4','G4',67],['#10','E4','F4',65],['#12','B3','C4',60],['#13(Grn)','A3','Bb3',58],['#14','F#3','G3',55],['#15','E3','F3',53],['#17','B2','C3',48],['#18(Grn)','A2','Bb2',46],['#19','F#2','G2',43],['#20','E2','F2',41]] }
                };
                function calc(){
                  var key = kEl.value;
                  var a4 = parseFloat(aEl.value) || 440;
                  var cfg = MAP[key];
                  var list = cfg.moves.map(function(m){
                    var hz = a4 * Math.pow(2, (m[3] - 69) / 12);
                    return m[0] + ' (' + m[1] + '->' + m[2] + ' ' + hz.toFixed(2) + ' Hz)';
                  });
                  oEl.textContent = '1=' + key + ' Major (from 1=D @ A4=' + a4 + 'Hz): Slide ' + cfg.moves.length + ' bridges ' + cfg.dir + ' -> ' + list.join(' | ') + '. Press left of each bridge once to equalize tension.';
                }
                if(bEl) bEl.addEventListener('click', calc);
                kEl.addEventListener('change', calc);
                aEl.addEventListener('change', calc);
              }
              if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initGz); else initGz();
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Complete 21-String Guzheng Frequency Reference &amp; Yanzhu Bridge Modulation Guide
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              A concert 21-string Guzheng spans four complete five-note <em>Gong-Shang-Jue-Zhi-Yu</em> (宫商角徵羽) pentatonic octaves from String #21 (<code class="text-emerald-400">D2 = 73.42 Hz</code>, closest to the performer) up to String #1 (<code class="text-emerald-400">D6 = 1174.66 Hz</code>, farthest from the performer). Because the strings pass over 21 individual movable rosewood or bone bridges (<strong>Yanzhu / 雁柱</strong>) resting on a curved Paulownia soundboard, calibrating a Guzheng requires two distinct operations: fine-tuning the right-hand steel tuning pins with a square tuning wrench, and positioning each Yanzhu bridge along its diagonal scale trajectory. For interactive key changes across D, G, C, F, and A Major, open our dedicated <a href="/guzheng-21-string-modulation-chart" class="text-emerald-400 underline">21-String Guzheng Yanzhu Bridge Modulation Chart &amp; Calculator</a>.
            </p>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-400">
                    <th class="py-2 pr-3 font-semibold">String #</th>
                    <th class="py-2 pr-3 font-semibold">1=D Major Note (Jianpu)</th>
                    <th class="py-2 pr-3 font-semibold">Hz (A4=440Hz)</th>
                    <th class="py-2 pr-3 font-semibold">Hz (A4=442Hz)</th>
                    <th class="py-2 pr-3 font-semibold">1=G Major Mod</th>
                    <th class="py-2 font-semibold">1=C Major Mod</th>
                  </tr>
                </thead>
                <tbody class="font-mono">
                  <tr class="border-b border-slate-800/70"><td>#1 (Treble)</td><td class="text-emerald-400">D6 (1 Do)</td><td>1174.66 Hz</td><td>1180.00 Hz</td><td>D6 (5 Sol)</td><td>D6 (2 Re)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#2</td><td class="text-emerald-400">B5 (6 La)</td><td>987.77 Hz</td><td>992.26 Hz</td><td>B5 (3 Mi)</td><td>C6 (1 Do &rarr; Right)</td></tr>
                  <tr class="border-b border-slate-800/70 bg-emerald-950/20"><td>#3 (Green)</td><td class="text-emerald-400">A5 (5 Sol)</td><td>880.00 Hz</td><td>884.00 Hz</td><td>A5 (2 Re)</td><td>A5 (6 La)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#4</td><td class="text-emerald-400">F#5 (3 Mi)</td><td>739.99 Hz</td><td>743.35 Hz</td><td>G5 (1 Do &rarr; Right)</td><td>G5 (5 Sol &rarr; Right)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#5</td><td class="text-emerald-400">E5 (2 Re)</td><td>659.25 Hz</td><td>662.25 Hz</td><td>E5 (6 La)</td><td>E5 (3 Mi)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#6</td><td class="text-emerald-400">D5 (1 Do)</td><td>587.33 Hz</td><td>590.00 Hz</td><td>D5 (5 Sol)</td><td>D5 (2 Re)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#7</td><td class="text-emerald-400">B4 (6 La)</td><td>493.88 Hz</td><td>496.13 Hz</td><td>B4 (3 Mi)</td><td>C5 (1 Do &rarr; Right)</td></tr>
                  <tr class="border-b border-slate-800/70 bg-emerald-950/20"><td>#8 (Green Ref)</td><td class="text-emerald-400">A4 (5 Sol)</td><td>440.00 Hz</td><td>442.00 Hz</td><td>A4 (2 Re)</td><td>A4 (6 La)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#9</td><td class="text-emerald-400">F#4 (3 Mi)</td><td>369.99 Hz</td><td>371.68 Hz</td><td>G4 (1 Do &rarr; Right)</td><td>G4 (5 Sol &rarr; Right)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#10</td><td class="text-emerald-400">E4 (2 Re)</td><td>329.63 Hz</td><td>331.13 Hz</td><td>E4 (6 La)</td><td>E4 (3 Mi)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#11</td><td class="text-emerald-400">D4 (1 Do)</td><td>293.66 Hz</td><td>295.00 Hz</td><td>D4 (5 Sol)</td><td>D4 (2 Re)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#12</td><td class="text-emerald-400">B3 (6 La)</td><td>246.94 Hz</td><td>248.07 Hz</td><td>B3 (3 Mi)</td><td>C4 (1 Do &rarr; Right)</td></tr>
                  <tr class="border-b border-slate-800/70 bg-emerald-950/20"><td>#13 (Green)</td><td class="text-emerald-400">A3 (5 Sol)</td><td>220.00 Hz</td><td>221.00 Hz</td><td>A3 (2 Re)</td><td>A3 (6 La)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#14</td><td class="text-emerald-400">F#3 (3 Mi)</td><td>185.00 Hz</td><td>185.84 Hz</td><td>G3 (1 Do &rarr; Right)</td><td>G3 (5 Sol &rarr; Right)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#15</td><td class="text-emerald-400">E3 (2 Re)</td><td>164.81 Hz</td><td>165.56 Hz</td><td>E3 (6 La)</td><td>E3 (3 Mi)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#16</td><td class="text-emerald-400">D3 (1 Do)</td><td>146.83 Hz</td><td>147.50 Hz</td><td>D3 (5 Sol)</td><td>D3 (2 Re)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#17</td><td class="text-emerald-400">B2 (6 La)</td><td>123.47 Hz</td><td>124.03 Hz</td><td>B2 (3 Mi)</td><td>C3 (1 Do &rarr; Right)</td></tr>
                  <tr class="border-b border-slate-800/70 bg-emerald-950/20"><td>#18 (Green)</td><td class="text-emerald-400">A2 (5 Sol)</td><td>110.00 Hz</td><td>110.50 Hz</td><td>A2 (2 Re)</td><td>A2 (6 La)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#19</td><td class="text-emerald-400">F#2 (3 Mi)</td><td>92.50 Hz</td><td>92.92 Hz</td><td>G2 (1 Do &rarr; Right)</td><td>G2 (5 Sol &rarr; Right)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#20</td><td class="text-emerald-400">E2 (2 Re)</td><td>82.41 Hz</td><td>82.78 Hz</td><td>E2 (6 La)</td><td>E2 (3 Mi)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>#21 (Bass)</td><td class="text-emerald-400">D2 (1 Do)</td><td>73.42 Hz</td><td>73.75 Hz</td><td>D2 (5 Sol)</td><td>D2 (2 Re)</td></tr>
                </tbody>
              </table>
            </div>
            <h3 class="text-sm font-bold text-slate-100">
              Why Guzheng Silk-Steel Strings Require Attack-Transient Filtering &amp; Equalized Bridge Tension
            </h3>
            <p class="text-xs leading-relaxed text-slate-300">
              Modern concert Guzheng strings consist of a high-tensile steel core wrapped in nylon and braided copper filaments spanning roughly 163 cm from the right fixed bridge (YueShan / 岳山) to the left S-shaped dragon tail (LongWei). When plucked with tortoise-shell or Delrin finger picks (YiJia), the initial displacement of a long, flexible string creates a momentary tension surge that pushes instantaneous frequency 20 to 45 cents sharp during the first 100 milliseconds. Standard clip-on guitar tuners latch onto that initial sharp chirp, tricking players into tuning their Guzheng flat. Our sustain-phase pitch tracker discards the first 110ms attack transient and weights the 150ms–650ms harmonic sustain plateau where the true pentatonic fundamental stabilizes.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              Furthermore, whenever you slide a Yanzhu bridge to the right to raise pitch (for example, moving Strings #4, #9, #14, and #19 from F# to G for 1=G Major), string friction over the bone bridge groove leaves higher tension on the right playing segment than on the left non-playing segment. Always press the string downward firmly on the left side of the Yanzhu bridge once after sliding it—just as you would execute a left-hand RouXian (揉弦) vibrato—so mechanical tension equalizes across both sides of the bridge before reading the final Hertz value. If you also play bowed orchestral strings at 442 Hz, compare temperaments on our <a href="/violin-tuner" class="text-emerald-400 underline">Online Violin &amp; 442Hz Orchestral Tuner</a>.
            </p>
          </section>`,
  },
  {
    slug: 'bass-tuner',
    canonicalPath: '/bass-tuner',
    priority: '0.85',
    keyword: 'online bass tuner',
    title: 'Online Bass Tuner - 4 & 5 String Sub-Bass Lock | PluckBench', // 59 chars
    description:
      'Looking for an accurate online bass tuner? Track low E1 (41.2Hz) and B0 (30.87Hz) fundamentals cleanly using sub-bass autocorrelation and sustain lock.', // 152 chars
    h1: 'Online Bass Tuner — Precision 4-String (E1-G2) & 5-String (B0-G2) Sub-Bass Pitch Lock',
    instrumentName: '4-String & 5-String Electric / Acoustic Bass',
    tuningSummary: '4-String Standard (E1-A1-D2-G2), 5-String Low B (B0-E1-A1-D2-G2), Drop D Bass (D1-A1-D2-G2)',
    freqRange: '30.87 Hz (B0) – 98.00 Hz (G2)',
    timbreDesc: 'Deep sub-bass fundamental synthesis with clean 2nd and 3rd harmonic overtones',
    tuningRows: [
      ['5th String (Low B — 5-String Bass)', 'B0', '30.87 Hz', 'Long-Window Sub-Bass DSP'],
      ['4th String (Low E)', 'E1 (Standard) / D1 (Drop D)', '41.20 Hz / 36.71 Hz', 'Harmonic Fundamental Lock'],
      ['3rd String (A)', 'A1', '55.00 Hz', 'Low-Pass Noise Filtered'],
      ['2nd String (D)', 'D2', '73.42 Hz', 'Sustain Window 110ms'],
      ['1st String (G)', 'G2', '98.00 Hz', '±1.5 Cent Lock Chime'],
    ],
    faq: [
      {
        q: 'Why do many phone and web tuners fail to detect the low E1 or B0 bass string?',
        a: 'Small laptop and phone microphones roll off below 60 Hz, making the 2nd harmonic (82.4 Hz or 61.7 Hz) louder than the fundamental. Our online bass tuner uses an 8192-sample McLeod Pitch Method window that reconstructs the true sub-bass fundamental from its harmonic series.',
      },
      {
        q: 'Should I use neck pickup or bridge pickup when tuning electric bass?',
        a: 'For electric bass, select the neck pickup and roll the tone knob slightly down. This feeds a cleaner fundamental waveform into the online bass tuner for faster sustain lock.',
      },
      {
        q: 'Can I play reference bass notes that are audible on phone speakers?',
        a: 'Yes. The reference generator blends the sub-bass fundamental with balanced upper harmonics so your ear can clearly match pitch even on compact mobile speakers.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Sub-Bass Acoustic Physics: 4-String, 5-String &amp; 6-String Bass Frequency &amp; Tension Guide
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              An electric or acoustic bass guitar operates in the lowest fundamental octave of modern ensemble music, where a single wave period of a 5-string low <code class="text-emerald-400">B0 (30.87 Hz)</code> lasts <code class="text-emerald-400">32.39 milliseconds</code> and a 4-string low <code class="text-emerald-400">E1 (41.20 Hz)</code> lasts <code class="text-emerald-400">24.27 milliseconds</code>. Because compact smartphone and laptop microphone capsules exhibit a physical acoustic high-pass roll-off below 65 Hz, upwards of 80% of the captured acoustic energy from an open B0 or E1 string resides in the 2nd harmonic (<code class="text-emerald-400">2f0: B1 = 61.74 Hz, E2 = 82.41 Hz</code>), 3rd harmonic (<code class="text-emerald-400">3f0: F#2 = 92.60 Hz, B2 = 123.61 Hz</code>), and 4th harmonic (<code class="text-emerald-400">4f0</code>). To calculate exact string tension changes when dropping to D1, C1, or Drop A0, use our interactive <a href="/drop-d-alternate-guitar-tuning-chart" class="text-emerald-400 underline">Drop D, Drop C &amp; Sub-Bass Tuning Frequency &amp; Tension Calculator</a>.
            </p>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-400">
                    <th class="py-2 pr-3 font-semibold">Bass Tuning Preset</th>
                    <th class="py-2 pr-3 font-semibold">String Notes (Low to High)</th>
                    <th class="py-2 pr-3 font-semibold">Fundamental Frequencies (Hz)</th>
                    <th class="py-2 pr-3 font-semibold">12th-Fret Harmonic (2f0)</th>
                    <th class="py-2 font-semibold">Recommended Scale &amp; Gauge</th>
                  </tr>
                </thead>
                <tbody class="font-mono">
                  <tr class="border-b border-slate-800/70"><td>4-String Standard (EADG)</td><td class="text-emerald-400">E1 – A1 – D2 – G2</td><td>41.20 – 55.00 – 73.42 – 98.00 Hz</td><td>82.41 – 196.00 Hz</td><td>34" Scale | .045 – .105</td></tr>
                  <tr class="border-b border-slate-800/70"><td>4-String Drop D (DADG)</td><td class="text-emerald-400">D1 – A1 – D2 – G2</td><td>36.71 – 55.00 – 73.42 – 98.00 Hz</td><td>73.42 – 196.00 Hz</td><td>34" Scale | .050 – .110</td></tr>
                  <tr class="border-b border-slate-800/70"><td>4-String Half-Step Down (Eb)</td><td class="text-emerald-400">Eb1 – Ab1 – Db2 – Gb2</td><td>38.89 – 51.91 – 69.30 – 92.50 Hz</td><td>77.78 – 185.00 Hz</td><td>34" Scale | .045 – .105</td></tr>
                  <tr class="border-b border-slate-800/70"><td>4-String D Standard / Drop C</td><td class="text-emerald-400">C1/D1 – G1 – C2 – F2</td><td>32.70/36.71 – 49.00 – 65.41 – 87.31 Hz</td><td>65.41 – 174.61 Hz</td><td>34"-35" | .055 – .115</td></tr>
                  <tr class="border-b border-slate-800/70 bg-emerald-950/20"><td>5-String Standard (BEADG)</td><td class="text-emerald-400">B0 – E1 – A1 – D2 – G2</td><td>30.87 – 41.20 – 55.00 – 73.42 – 98.00 Hz</td><td>61.74 – 196.00 Hz</td><td>34"-35" | .045 – .130</td></tr>
                  <tr class="border-b border-slate-800/70"><td>5-String Drop A (AEADG)</td><td class="text-emerald-400">A0 – E1 – A1 – D2 – G2</td><td>27.50 – 41.20 – 55.00 – 73.42 – 98.00 Hz</td><td>55.00 – 196.00 Hz</td><td>35"-37" Multiscale | .135-.145</td></tr>
                  <tr class="border-b border-slate-800/70"><td>5-String Tenor High C (EADGC)</td><td class="text-emerald-400">E1 – A1 – D2 – G2 – C3</td><td>41.20 – 55.00 – 73.42 – 98.00 – 130.81 Hz</td><td>82.41 – 261.63 Hz</td><td>34" Scale | .032 – .105</td></tr>
                  <tr class="border-b border-slate-800/70"><td>6-String Extended (BEADGC)</td><td class="text-emerald-400">B0 – E1 – A1 – D2 – G2 – C3</td><td>30.87 – 41.20 – 55.00 – 73.42 – 98.00 – 130.81 Hz</td><td>61.74 – 261.63 Hz</td><td>35" Scale | .032 – .130</td></tr>
                </tbody>
              </table>
            </div>
            <h3 class="text-sm font-bold text-slate-100">
              How McLeod Sub-Bass Autocorrelation &amp; Neck Pickup Selection Prevent Octave Jumping
            </h3>
            <p class="text-xs leading-relaxed text-slate-300">
              Ordinary zero-crossing and short-buffer FFT tuners frequently jump between E1 (41.20 Hz) and E2 (82.41 Hz) or misidentify the strong 3rd harmonic of B0 (F#2 = 92.60 Hz) as a wrong note. PluckBench solves this by extending the time-domain autocorrelation lag search down to 25 Hz and cross-checking the Normalized Square Difference Function (NSDF) peaks at integer sub-multiples. To feed the cleanest possible sine-like fundamental into your microphone or audio interface: (1) solo the <strong>neck pickup</strong> (which sits near the anti-node of the fundamental standing wave, whereas the bridge pickup emphasizes upper metallic overtones); (2) roll your passive tone knob back to 50%; (3) mute all unplayed strings with your fretting hand so sympathetic resonance on B0 or E1 does not bleed into A1 or D2; and (4) if tuning unplugged in a noisy room, chime the <strong>12th-fret natural harmonic</strong>, which projects at exactly twice the fundamental frequency (<code class="text-emerald-400">61.74 Hz</code> for B0 and <code class="text-emerald-400">82.41 Hz</code> for E1) right where mobile microphones have peak sensitivity. Pair your bass setup with our <a href="/guitar-tuner" class="text-emerald-400 underline">Online Guitar Tuner</a> and <a href="/online-metronome" class="text-emerald-400 underline">Zero-Drift Online Metronome</a> for tight rhythm section lock.
            </p>
            <h3 class="text-sm font-bold text-slate-100">
              Scale Length Physics (30" Short-Scale vs 34" Long-Scale vs 35"-37" Multiscale) &amp; Bridge Saddle Intonation
            </h3>
            <p class="text-xs leading-relaxed text-slate-300">
              Why do 5-string bass luthiers favor 35-inch extra-long scale or 34"–37" fanned-fret multiscale fingerboards for the low B0 (30.87 Hz) and Drop A0 (27.50 Hz) strings? According to Mersenne's Law, vibrating string tension increases with the square of scale length ($L^2$). Increasing speaking length from a standard 34-inch Fender Precision/Jazz Bass scale to a 35-inch scale adds $(35/34)^2 - 1 = +5.97\%$ tension at the exact same pitch, while a 37-inch multiscale B0 string adds $+18.43\%$ tension. Higher mechanical tension reduces elliptical string excursion during hard fingerstyle or pick attacks, eliminating both low-fret rattle and the +25 cent sharp attack pitch drift that plagues loose sub-bass strings. Conversely, 30-inch short-scale basses lose $22.1\%$ tension compared to 34-inch basses at the same gauge, requiring thicker <code class="text-emerald-400">.050–.110</code> or flatwound strings to maintain fundamental focus.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              When setting 12th-fret bridge saddle intonation on an electric bass with this online bass tuner, always use taper-core or exposed-core strings on the B0 (.130") and E1 (.105") positions if your saddles are nearing the rear limit of the bridge plate. Because thick double-wound bass strings have substantial bending stiffness where they cross the saddle witness point, press down firmly on the string directly behind the saddle after installing fresh strings to seat the break angle before comparing the 12th-fret natural harmonic against the fretted 12th-fret note.
            </p>
          </section>`,
  },
  {
    slug: 'online-metronome',
    canonicalPath: '/online-metronome',
    priority: '0.85',
    keyword: 'online metronome',
    title: 'Online Metronome - Tap BPM & Visual Beat Pulse | PluckBench', // 59 chars
    description:
      'Practice rhythm with our free online metronome featuring Web Audio hardware-clock timing, Tap BPM tempo detection, downbeat accents, and visual beat LEDs.', // 154 chars
    h1: 'Online Metronome — Zero-Drift Web Audio Tempo Clock, Tap BPM & Time Signatures',
    instrumentName: 'Rhythm & Tempo Practice Workbench',
    tuningSummary: '30 – 260 BPM, 2/4, 3/4, 4/4, 6/8, 5/4 Time Signatures, Tap Tempo & Woodblock/Click Timbres',
    freqRange: '30 BPM (Largo) – 260 BPM (Prestissimo)',
    timbreDesc: 'Sample-accurate Web Audio oscillator & woodblock impulse scheduling',
    tuningRows: [
      ['40 – 66 BPM', 'Largo / Lento / Adagio', 'Slow Expressive Ballads & Bow Control', 'Subdivision Recommended'],
      ['66 – 108 BPM', 'Andante / Moderato', 'Folk Strumming, Pop Grooves & Etudes', '4/4 & 3/4 Standard'],
      ['108 – 156 BPM', 'Allegro / Vivace', 'Rock, Upbeat Acoustic & Classical Solos', 'Downbeat Accent Active'],
      ['156 – 240+ BPM', 'Presto / Prestissimo', 'Fast Alternate Picking & Bebop Runs', 'Zero-Jitter Audio Clock'],
    ],
    faq: [
      {
        q: 'Why is a Web Audio online metronome more accurate than standard browser timers?',
        a: 'Ordinary JavaScript setInterval timers drift by 15–50ms whenever the browser redraws the screen. Our online metronome schedules every click directly on the hardware AudioContext clock for sub-millisecond studio precision.',
      },
      {
        q: 'How does the Tap BPM tempo detector work?',
        a: 'Tap the Tap BPM button four or more times in rhythm with any song you are learning, and the online metronome automatically calculates the average interval and sets the exact BPM.',
      },
      {
        q: 'Can I switch between rhythm practice and the instrument tuner without losing settings?',
        a: 'Yes. PluckBench integrates the online metronome, chromatic tuner, and chord library in one unified workbench so your calibration and preset choices stay active.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Hardware-Clock Lookahead Scheduling vs JavaScript Timer Jitter &amp; BPM-to-Millisecond Math
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Why do so many browser-based click tracks feel unsteady at 140+ BPM? Naive web metronomes rely on <code class="text-emerald-400">window.setInterval()</code> or <code class="text-emerald-400">requestAnimationFrame()</code>, which run on the single-threaded browser UI loop alongside DOM layout rendering and garbage collection. Whenever a frame drops, a main-thread timer can stall by <code class="text-emerald-400">12 ms to 45 ms</code>—more than enough for a trained drummer, guitarist, or violinist to perceive a stumbling groove. PluckBench implements Chris Wilson's two-clock <strong>Web Audio API Lookahead Scheduler</strong>: a lightweight lookahead loop wakes up every 25ms and schedules upcoming downbeat and subdivision oscillator envelopes directly onto <code class="text-emerald-400">AudioContext.currentTime</code>, which is driven by your soundcard's crystal hardware clock at 44,100 or 48,000 samples per second (<code class="text-emerald-400">±0.02 ms</code> sample accuracy). Need to convert your metronome BPM into exact delay pedal milliseconds or reverb pre-delay times? Use our <a href="/bpm-to-ms-delay-time-calculator" class="text-emerald-400 underline">BPM to Milliseconds (ms) Delay Time, Pre-Delay &amp; LFO Hz Calculator</a>.
            </p>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-400">
                    <th class="py-2 pr-3 font-semibold">Classical Tempo Marking</th>
                    <th class="py-2 pr-3 font-semibold">BPM Range</th>
                    <th class="py-2 pr-3 font-semibold">1/4 Note Beat (ms)</th>
                    <th class="py-2 pr-3 font-semibold">1/8 Subdivision (ms)</th>
                    <th class="py-2 pr-3 font-semibold">1/16 Subdivision (ms)</th>
                    <th class="py-2 font-semibold">Primary Practice Application</th>
                  </tr>
                </thead>
                <tbody class="font-mono">
                  <tr class="border-b border-slate-800/70"><td>Grave / Largo</td><td class="text-emerald-400">40 – 60 BPM</td><td>1500.0 – 1000.0 ms</td><td>750.0 – 500.0 ms</td><td>375.0 – 250.0 ms</td><td>Long-tone bow control &amp; slow finger transitions</td></tr>
                  <tr class="border-b border-slate-800/70"><td>Larghetto / Adagio</td><td class="text-emerald-400">60 – 76 BPM</td><td>1000.0 – 789.5 ms</td><td>500.0 – 394.7 ms</td><td>250.0 – 197.4 ms</td><td>Expressive ballads, vibrato pacing &amp; sight-reading</td></tr>
                  <tr class="border-b border-slate-800/70"><td>Andante / Moderato</td><td class="text-emerald-400">76 – 112 BPM</td><td>789.5 – 535.7 ms</td><td>394.7 – 267.9 ms</td><td>197.4 – 133.9 ms</td><td>Pop/folk strumming, boom-chick &amp; 16th-note funk</td></tr>
                  <tr class="border-b border-slate-800/70 bg-emerald-950/20"><td>Allegro (Studio Mid)</td><td class="text-emerald-400">112 – 152 BPM</td><td>535.7 – 394.7 ms</td><td>267.9 – 197.4 ms</td><td>133.9 – 98.7 ms</td><td>Rock/EDM tempo grid, classical sonatas &amp; arpeggios</td></tr>
                  <tr class="border-b border-slate-800/70"><td>Vivace / Presto</td><td class="text-emerald-400">152 – 200 BPM</td><td>394.7 – 300.0 ms</td><td>197.4 – 150.0 ms</td><td>98.7 – 75.0 ms</td><td>Fast alternate picking, bluegrass flatpicking &amp; jazz</td></tr>
                  <tr class="border-b border-slate-800/70"><td>Prestissimo</td><td class="text-emerald-400">200 – 260 BPM</td><td>300.0 – 230.8 ms</td><td>150.0 – 115.4 ms</td><td>75.0 – 57.7 ms</td><td>Bebop horn lines, blast beats &amp; virtuosic etudes</td></tr>
                </tbody>
              </table>
            </div>
            <h3 class="text-sm font-bold text-slate-100">
              Mastering Odd Time Signatures (5/4, 6/8, 7/8) &amp; The Backbeat Internalization Drill
            </h3>
            <p class="text-xs leading-relaxed text-slate-300">
              Practicing in simple duple (<code class="text-emerald-400">2/4</code>), triple (<code class="text-emerald-400">3/4</code>), or common time (<code class="text-emerald-400">4/4</code>) builds foundational pulse, while switching to compound meter (<code class="text-emerald-400">6/8</code>, felt as two dotted-quarter macro-beats subdivided into <code class="text-emerald-400">1-2-3, 4-5-6</code>) or asymmetric meters (<code class="text-emerald-400">5/4</code> grouped as <code class="text-emerald-400">3+2</code> or <code class="text-emerald-400">2+3</code>) sharpens downbeat awareness. To build rock-solid internal time on guitar, bass, or ukulele: (1) start at a comfortable tempo where you can play three consecutive loops with zero mistakes; (2) increase speed in <code class="text-emerald-400">+4 BPM</code> micro-steps using the progressive speed-up ladder; and (3) cut the BPM in half (for example, set <code class="text-emerald-400">55 BPM</code> instead of <code class="text-emerald-400">110 BPM</code>) and hear each click as <strong>Beats 2 and 4</strong> (the snare backbeat) rather than Beats 1 and 3. Combining backbeat metronome practice with our <a href="/guitar-chords" class="text-emerald-400 underline">Interactive Guitar &amp; Ukulele Chord Library</a> and <a href="/decibel-meter" class="text-emerald-400 underline">Acoustic Decibel Meter</a> ensures both your groove pocket and dynamic control stay studio-ready.
            </p>
            <h3 class="text-sm font-bold text-slate-100">
              Subdivision Hierarchy, Polyrhythm Counting (3:2 &amp; 4:3) &amp; Acoustic Click Timbre Selection
            </h3>
            <p class="text-xs leading-relaxed text-slate-300">
              When practicing slow ballads below <code class="text-emerald-400">65 BPM</code>, the temporal gap between quarter-note clicks exceeds <code class="text-emerald-400">923 milliseconds</code>, tempting musicians to rush the middle of each beat. Subdividing the pulse into eighth notes (<code class="text-emerald-400">1-&amp;-2-&amp;</code>), triplets (<code class="text-emerald-400">1-trip-let</code>), or sixteenth notes (<code class="text-emerald-400">1-e-&amp;-a</code>) fills the acoustic space with a micro-grid that locks right-hand strumming, alternate picking, and violin bow changes into place. For advanced rhythm training, use the accented downbeat click to practice <strong>3-against-2 (hemiola)</strong> and <strong>4-against-3 polyrhythms</strong>: find the lowest common multiple of the two rhythmic layers (6 sub-pulses for 3:2, where layer A lands on pulses 1, 3, 5 and layer B lands on pulses 1, 4; or 12 sub-pulses for 4:3, where the 4-beat hand lands on pulses 1, 4, 7, 10 and the 3-beat hand lands on pulses 1, 5, 9).
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              Click timbre also influences timing perception in live rooms. High-pitched electronic square-wave beeps can cause ear fatigue during long headphone sessions or get masked by bright cymbal and acoustic guitar transients. Switching this online metronome to the warm synthesized <strong>Woodblock</strong> or <strong>Rimshot Click</strong> concentrates acoustic energy between <code class="text-emerald-400">800 Hz and 2,400 Hz</code> with a crisp 8-millisecond transient decay that cuts cleanly through acoustic guitar, piano, bass, or bowed string practice without harshness.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              For silent visual tempo training or orchestral pit rehearsal where audible clicks would bleed into condenser microphones, combine the high-contrast LED beat pulse indicators at the top of the metronome panel with peripheral vision counting. Each beat cell illuminates in synchronization with the Web Audio hardware schedule, distinguishing the accented Measure Downbeat (Beat 1) from inner quarter-note pulses so you can verify tempo stability during unaccompanied drum fills, cadenza passages, or choir conducting prep.
            </p>
          </section>`,
  },
  {
    slug: 'guitar-chords',
    canonicalPath: '/guitar-chords',
    priority: '0.85',
    keyword: 'guitar chord library',
    title: 'Guitar Chord Library - Fingerings & Audio Strum | PluckBench', // 60 chars
    description:
      'Explore our interactive guitar chord library with SVG fretboard diagrams, finger numbers, and realistic acoustic strum playback for guitar and ukulele.', // 151 chars
    h1: 'Guitar Chord Library — Interactive Fretboard Diagrams, Fingerings & Acoustic Strum Preview',
    instrumentName: 'Guitar & Ukulele Chord Fingering Reference',
    tuningSummary: 'Major, Minor, 7th, Maj7, m7, Sus4 & Add9 Chords across C, D, E, F, G, A, B Roots',
    freqRange: 'Interactive 6-String Guitar & 4-String Ukulele Voicings',
    timbreDesc: 'Staggered 35ms arpeggiated Karplus-Strong acoustic chord strum engine',
    tuningRows: [
      ['Open Major Chords (C, A, G, E, D)', '1 – 3 – 5 Triad Voicings', 'Open Strings + Frets 1–3', 'Essential Beginner Shapes'],
      ['Open Minor Chords (Am, Dm, Em)', '1 – b3 – 5 Minor Triads', 'Open Position Fretboard', 'Expressive Songwriting'],
      ['Barre Chords (F, Bm, F#m)', 'Index Finger Full Barre', 'Movable E-Shape & A-Shape', 'Full Neck Versatility'],
      ['7th & Color Chords (G7, Cmaj7, Asus4)', '4-Note Extended Harmony', 'Jazz, Folk & Pop Voicings', 'Interactive Audio Strum'],
    ],
    faq: [
      {
        q: 'How do I read the fretboard diagrams in this guitar chord library?',
        a: 'Vertical lines represent strings from 6th (low E on the left) to 1st (high E on the right), and horizontal lines represent frets. Numbered dots show which finger (1=Index, 2=Middle, 3=Ring, 4=Pinky) presses each fret, while O means play open and X means mute.',
      },
      {
        q: 'Can I hear how each chord voicing sounds before playing it?',
        a: 'Yes. Click the Strum button on any card in the guitar chord library to hear a realistic staggered acoustic guitar or ukulele strum synthesized in real time.',
      },
      {
        q: 'Are 4-string ukulele chord diagrams also included?',
        a: 'Yes. Toggle between 6-string Guitar and 4-string Ukulele views to inspect GCEA ukulele fingerings with instant audio playback.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Fretboard Harmony Decoded: Chord Interval Formulas, CAGED Voicings &amp; Barre Chord Biomechanics
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Every voicing in our interactive guitar and ukulele chord dictionary is constructed from fixed scale intervals stacked above the root note (<code class="text-emerald-400">1</code>). Because a standard 6-string guitar is tuned in Perfect Fourths (<code class="text-emerald-400">E2–A2–D3–G3</code>) with a single Major Third between the 3rd and 2nd strings (<code class="text-emerald-400">G3–B3</code>) and another Perfect Fourth to the 1st string (<code class="text-emerald-400">B3–E4</code>), six-string chords naturally double root and fifth degrees across two octaves while placing the color-defining third or seventh in the upper-middle strings. Need to transpose an open chord progression to match your vocal range with a capo? Open our <a href="/capo-transposition-chord-chart-calculator" class="text-emerald-400 underline">Guitar &amp; Ukulele Capo Transposition Chart &amp; Key Calculator</a>.
            </p>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-400">
                    <th class="py-2 pr-3 font-semibold">Chord Quality &amp; Symbol</th>
                    <th class="py-2 pr-3 font-semibold">Interval Formula</th>
                    <th class="py-2 pr-3 font-semibold">Semitone Structure</th>
                    <th class="py-2 pr-3 font-semibold">Example Notes (C Root)</th>
                    <th class="py-2 font-semibold">Harmonic Function &amp; Genre Color</th>
                  </tr>
                </thead>
                <tbody class="font-mono">
                  <tr class="border-b border-slate-800/70"><td>Major Triad (C, G, D, A, E)</td><td class="text-emerald-400">1 – 3 – 5</td><td>0 – 4 – 7 ST</td><td>C – E – G</td><td>Bright, stable tonic (I), subdominant (IV) or dominant (V)</td></tr>
                  <tr class="border-b border-slate-800/70"><td>Minor Triad (Am, Dm, Em, Bm)</td><td class="text-emerald-400">1 – b3 – 5</td><td>0 – 3 – 7 ST</td><td>C – Eb – G</td><td>Melancholic, expressive minor tonic (i) or vi/ii chords</td></tr>
                  <tr class="border-b border-slate-800/70"><td>Dominant 7th (G7, C7, D7, E7)</td><td class="text-emerald-400">1 – 3 – 5 – b7</td><td>0 – 4 – 7 – 10 ST</td><td>C – E – G – Bb</td><td>Contains tritone between 3 and b7; pulls strongly to I</td></tr>
                  <tr class="border-b border-slate-800/70 bg-emerald-950/20"><td>Major 7th (Cmaj7, Fmaj7, Gmaj7)</td><td class="text-emerald-400">1 – 3 – 5 – 7</td><td>0 – 4 – 7 – 11 ST</td><td>C – E – G – B</td><td>Warm, dreamy jazz, neo-soul, bossa nova &amp; indie voicings</td></tr>
                  <tr class="border-b border-slate-800/70"><td>Minor 7th (Am7, Dm7, Em7)</td><td class="text-emerald-400">1 – b3 – 5 – b7</td><td>0 – 3 – 7 – 10 ST</td><td>C – Eb – G – Bb</td><td>Smooth, low-tension ii7 funk, R&amp;B &amp; acoustic groove chord</td></tr>
                  <tr class="border-b border-slate-800/70"><td>Suspended 4th (Dsus4, Asus4, Esus4)</td><td class="text-emerald-400">1 – 4 – 5</td><td>0 – 5 – 7 ST</td><td>C – F – G</td><td>Replaces 3rd with 4th for open folk/rock tension &amp; release</td></tr>
                  <tr class="border-b border-slate-800/70"><td>Added 9th (Cadd9, Gadd9, Dadd2)</td><td class="text-emerald-400">1 – 3 – 5 – 9</td><td>0 – 4 – 7 – 14 ST</td><td>C – E – G – D</td><td>Shimmering pop/country acoustic strumming without a 7th</td></tr>
                </tbody>
              </table>
            </div>
            <h3 class="text-sm font-bold text-slate-100">
              How to Play Clean Barre Chords (F Major &amp; B Minor) Without Left-Hand Thumb Fatigue
            </h3>
            <p class="text-xs leading-relaxed text-slate-300">
              Beginners often struggle with the 1st-fret <code class="text-emerald-400">F Major</code> (E-shape movable barre) and 2nd-fret <code class="text-emerald-400">B Minor</code> (A-shape movable barre) because they try to clamp all six strings using pure thumb-to-index pinching force. Instead, apply three classical luthier biomechanics tips: (1) <strong>Roll your index finger 20 degrees toward the nut</strong> so the bony outer lateral edge of your finger contacts the strings rather than the soft fleshy pad under the finger joints; (2) <strong>Place the barre 2 mm behind the metal fret wire</strong>, where required downward pressure is 40% lower than in the middle of the fret space; and (3) <strong>Use right-arm counterweight leverage</strong> by gently pulling the guitar body back against your ribs with your right forearm, allowing shoulder posture—not thumb squeezing—to fret the barre cleanly. Always verify that your open strings are tuned to exact concert pitch on our <a href="/guitar-tuner" class="text-emerald-400 underline">Online Guitar Tuner</a> or <a href="/ukulele-tuner" class="text-emerald-400 underline">Online Ukulele Tuner</a> before practicing new chord voicings.
            </p>
            <h3 class="text-sm font-bold text-slate-100">
              Voice Leading, Anchor Fingers &amp; High-G Ukulele Re-Entrant Chord Voicings
            </h3>
            <p class="text-xs leading-relaxed text-slate-300">
              Smooth chord transitions depend on identifying <strong>common-tone anchor fingers</strong>—fingers that remain on the exact same string and fret between two adjacent chords in a progression. When switching between <code class="text-emerald-400">C Major (x-3-2-0-1-0)</code> and <code class="text-emerald-400">A Minor (x-0-2-2-1-0)</code>, both your 1st finger (C4 on the 2nd string, Fret 1) and 2nd finger (E3 on the 4th string, Fret 2) stay planted; only your 3rd finger moves from the 5th string (Fret 3) to the 3rd string (Fret 2). Similarly, when moving between modern pop voicings of <code class="text-emerald-400">G Major (3-2-0-0-3-3)</code>, <code class="text-emerald-400">Cadd9 (x-3-2-0-3-3)</code>, <code class="text-emerald-400">Em7 (0-2-2-0-3-3)</code>, and <code class="text-emerald-400">Dsus4 (x-x-0-2-3-3)</code>, locking your 3rd and 4th fingers onto the 3rd fret of the B3 and E4 strings creates a seamless pedal-point shimmer across the entire four-chord loop.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              When you toggle this guitar chord library to <strong>4-String Ukulele mode (G4-C4-E4-A4)</strong>, notice how re-entrant High-G tuning places the 4th string (<code class="text-emerald-400">G4 = 392.00 Hz</code>) only a whole step below the 1st string (<code class="text-emerald-400">A4 = 440.00 Hz</code>). This close-voiced cluster layout allows four-note seventh chords—such as <code class="text-emerald-400">Cmaj7 (0-0-0-2)</code>, <code class="text-emerald-400">Am7 (0-0-0-0)</code>, and <code class="text-emerald-400">Fmaj7 (2-4-1-3)</code>—to ring with a harp-like close-interval warmth that is impossible on linearly tuned instruments. Click the Strum button on any diagram to audition the staggered 35-millisecond Karplus-Strong acoustic pluck envelope and train your ear to recognize each chord quality immediately.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              For songwriters and acoustic arrangers working in standard E2–E4 guitar tuning, pay close attention to <strong>low-interval limits</strong> on the wound 6th (E2 = 82.41 Hz) and 5th (A2 = 110.00 Hz) strings. Playing narrow major or minor thirds below D3 (146.83 Hz)—such as fretting both the 6th string and 5th string inside an open G Major shape—can sound muddy on dreadnought acoustic guitars with strong 100 Hz air-cavity resonance. Muting the 5th string in open G or voicing the third an octave higher on the G3 or B3 string keeps acoustic rhythm tracks articulate and balanced.
            </p>
          </section>`,
  },
  {
    slug: 'decibel-meter',
    canonicalPath: '/decibel-meter',
    priority: '0.8',
    keyword: 'online decibel meter',
    title: 'Online Decibel Meter - Real-Time Room Sound dB | PluckBench', // 59 chars
    description:
      'Measure room noise and practice volume with our free online decibel meter. Track real-time dB SPL, peak hold, and acoustic noise thresholds via microphone.', // 155 chars
    h1: 'Online Decibel Meter — Real-Time Acoustic dB SPL Monitor & Practice Room Noise Analyzer',
    instrumentName: 'Real-Time Acoustic Sound Level & Noise Floor Meter',
    tuningSummary: '20 dB (Silent Studio) – 110 dB (Loud Stage), Peak Hold, Average dB & Hearing Safety Zones',
    freqRange: '20 Hz – 20,000 Hz Full-Band RMS & Peak Acoustic Tracking',
    timbreDesc: 'Real-time microphone RMS-to-dB SPL conversion with visual spectrum level bar',
    tuningRows: [
      ['20 – 38 dB SPL', 'Recording Studio / Quiet Bedroom', 'Ideal for Unplugged Acoustic Tuning', 'Noise Shield Optional'],
      ['40 – 58 dB SPL', 'Normal Conversation / Living Room', 'Standard Home Practice Environment', 'Recommended Gate -45dB'],
      ['60 – 78 dB SPL', 'Busy Classroom / Group Rehearsal', 'High Ambient Interference', 'Enable Noise Shield + Manual Lock'],
      ['80 – 105+ dB SPL', 'Amplified Band / Loud Stage', 'Hearing Caution Over Long Sessions', 'Close-Mic Placement Needed'],
    ],
    faq: [
      {
        q: 'How does this online decibel meter help improve instrument tuning accuracy?',
        a: 'When ambient noise exceeds 55 dB SPL, background chatter and fan hum can distract standard tuners. Checking your room noise floor on our online decibel meter tells you when to activate PluckBench Noise Shield and Manual String Lock.',
      },
      {
        q: 'Is an acoustic sound level monitor useful for daily instrument practice?',
        a: 'Yes. Monitor average and peak dB levels during acoustic guitar, violin, brass, or drum practice to keep daily rehearsal volume within comfortable hearing thresholds.',
      },
      {
        q: 'Does PluckBench record or upload my microphone audio stream?',
        a: 'Never. All audio level calculations happen 100% locally inside your browser memory using the Web Audio API; zero audio data ever leaves your device.',
      },
    ],
  },
  {
    slug: 'erhu-tuner',
    canonicalPath: '/erhu-tuner',
    priority: '0.9',
    keyword: 'online erhu tuner',
    title: 'Online Erhu Tuner - D4 A4 Strings & Key Chart | PluckBench', // 58 chars
    description:
      'Need an accurate online erhu tuner? Calibrate D4 inner and A4 outer strings via mic with Pythagorean fifths and D/G/F/C/Bb key charts. Tune your erhu free!', // 155 chars
    h1: 'Online Erhu Tuner — Precision Inner D4 & Outer A4 Bowed Calibration & Key Charts',
    instrumentName: 'Chinese Erhu Two-Stringed Bowed Fiddle',
    tuningSummary: 'Standard Erhu (Inner D4 = 293.66 Hz · Outer A4 = 440.00 Hz) + D/G/F/C/Bb Jianpu Key Fingering',
    freqRange: '240 Hz – 1,400 Hz (D4 Inner String through High Harmonics)',
    timbreDesc: 'bowed snakeskin-resonator erhu reference tone synthesis',
    tuningRows: [
      ['Inner String (内弦 / Li Xian)', 'D4 (Jianpu 1 in D Key)', '293.66 Hz (12-TET) / 293.33 Hz (3:2 Fifth)', 'Pythagorean Pure Fifth Recommended'],
      ['Outer String (外弦 / Wai Xian)', 'A4 (Jianpu 5 in D Key)', '440.00 Hz (Concert Standard)', 'Fine Tuner Screw ±2 Cents'],
      ['Alt Low Erhu (Erquan Tuning)', 'G3 – D4 (Down a Fifth)', '196.00 Hz – 293.66 Hz', 'Erquan Yingyue Solo Repertoire'],
      ['Gaohu / Zhonghu Offset', 'G4 – D5 (Gaohu) / G3 – D4 (Zhonghu)', '392.00 – 587.33 Hz / 196.00 – 293.66 Hz', 'Ensemble Huqin Family Calibration'],
    ],
    faq: [
      {
        q: 'What notes are the two open strings of an erhu tuned to?',
        a: 'A standard Chinese erhu is tuned a perfect fifth apart: the thicker inner string (closest to the player) is D4 at 293.66 Hz (293.33 Hz in pure 3:2 Pythagorean tuning), and the thinner outer string is A4 at 440.00 Hz.',
      },
      {
        q: 'Should I tune my erhu to 12-Tone Equal Temperament or Pythagorean 3:2 fifths?',
        a: 'When playing solo erhu or traditional Chinese silk-and-bamboo ensembles, a pure 3:2 fifth (D4 at 293.33 Hz against A4 at 440.00 Hz, about 2 cents flatter on D4) eliminates acoustic beats between open strings. When performing with piano or Western orchestra, tune D4 to 293.66 Hz (12-TET).',
      },
      {
        q: 'Why does my erhu pitch jump sharply while I bow into an online erhu tuner?',
        a: 'Because the erhu has no fingerboard, excess left-hand tension or heavy bow pressure near the bridge raises the pitch by 10 to 25 cents. Draw a relaxed, steady middle-bow stroke at moderate speed without touching the string with your left hand so the sustain tracker locks cleanly.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-emerald-800/60 bg-slate-900/70 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Interactive Erhu Key-Shift (D / G / F / C / Bb) &amp; Pure Fifth Frequency Calculator
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Unlike Western instruments that retune strings for different songs, standard erhu players keep the open strings fixed at <strong>D4 &ndash; A4</strong> and shift their <em>Jianpu</em> numbered-notation scale degree (1 = Do) across seven common keys. Select your piece's key and A4 concert pitch below to see the exact open-string Jianpu syllables, pure 3:2 Pythagorean vs. 12-TET Hertz targets, and first-position half-step placement:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="erhuKeySelect" class="block text-xs font-bold text-slate-300 mb-1.5">Piece Key (调性 / 1 = Do)</label>
                <select id="erhuKeySelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="D" selected>D Major (1=D · Open Strings 1–5)</option>
                  <option value="G">G Major (1=G · Open Strings 5–2)</option>
                  <option value="F">F Major (1=F · Open Strings 6–3)</option>
                  <option value="C">C Major (1=C · Open Strings 2–6)</option>
                  <option value="Bb">Bb Major (1=Bb · Open Strings 3–7)</option>
                  <option value="A">A Major (1=A · Open Strings 4–1)</option>
                </select>
              </div>
              <div>
                <label for="erhuTempSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Temperament System</label>
                <select id="erhuTempSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="pyth" selected>Pythagorean Pure 3:2 Fifth (Traditional Solo)</option>
                  <option value="equal">12-Tone Equal Temperament (Piano / Band)</option>
                </select>
              </div>
              <div>
                <label for="erhuA4Input" class="block text-xs font-bold text-slate-300 mb-1.5">Concert Pitch A4 (Hz)</label>
                <input id="erhuA4Input" type="number" value="440" min="430" max="448" step="1" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100" />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button type="button" id="erhuCalcBtn" style="background:#047857 !important; color:#ffffff !important;" class="px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer">
                Calculate Erhu Frequencies &amp; Key Fingering &rarr;
              </button>
              <div class="flex flex-wrap gap-2">
                <a href="/guzheng-tuner" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">21-String Guzheng Tuner &rarr;</a>
                <a href="/pipa-tuner" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Online Pipa Tuner (A2-D3-E3-A3) &rarr;</a>
              </div>
            </div>
            <div id="erhuCalcResult" class="p-4 rounded-xl bg-slate-950 border border-emerald-700/60 text-xs text-slate-200 leading-relaxed font-mono">
              Key of D (1=D) | Open Strings: Inner D4 = 293.33 Hz (Jianpu 1 / Do) | Outer A4 = 440.00 Hz (Jianpu 5 / Sol) | Pure 3:2 Fifth (-1.96 cents vs 12-TET) | Close Finger Semitone: 3rd–4th finger on Inner (F#4–G4) &amp; 3rd–4th on Outer (C#5–D5).
            </div>
            <script>
            (function(){
              var KEYS = {
                D:  { jianpu: '1 (Do) – 5 (Sol)', semi: '3rd–4th finger close on Inner (F#4–G4) & 3rd–4th on Outer (C#5–D5)' },
                G:  { jianpu: '5 (Low Sol) – 2 (Re)', semi: '2nd–3rd finger close on Inner (B4–C5) & 3rd–4th on Outer (F#5–G5)' },
                F:  { jianpu: '6 (Low La) – 3 (Mi)', semi: '1st–2nd finger close on Outer (Bb4–C5 gap / A4–Bb4 close at nut)' },
                C:  { jianpu: '2 (Re) – 6 (La)', semi: '1st–2nd finger close on Inner (E4–F4) & 1st–2nd on Outer (B4–C5)' },
                Bb: { jianpu: '3 (Mi) – 7 (Si)', semi: 'Open–1st finger close on both strings (D4–Eb4 & A4–Bb4)' },
                A:  { jianpu: '4 (Fa) – 1 (Do)', semi: '3rd–4th finger close on Inner (G#4–A4) & 2nd–3rd on Outer (C#5–D5)' }
              };
              function initErhu(){
                var kEl = document.getElementById('erhuKeySelect');
                var tEl = document.getElementById('erhuTempSelect');
                var aEl = document.getElementById('erhuA4Input');
                var bEl = document.getElementById('erhuCalcBtn');
                var oEl = document.getElementById('erhuCalcResult');
                function calc(){
                  if(!kEl || !tEl || !aEl || !oEl) return;
                  var a4 = Math.max(415, Math.min(460, parseFloat(aEl.value) || 440));
                  var isPyth = tEl.value === 'pyth';
                  var d4 = isPyth ? (a4 * 2 / 3) : (a4 * Math.pow(2, -7 / 12));
                  var info = KEYS[kEl.value] || KEYS.D;
                  var modeNote = isPyth ? 'Pure 3:2 Fifth (-1.96 cents on D4 vs 12-TET)' : '12-TET Equal Temperament (Piano/Ensemble Lock)';
                  oEl.textContent = 'Key of ' + kEl.value + ' (1=' + kEl.value + ') | Open Strings: Inner D4 = ' + d4.toFixed(2) + ' Hz & Outer A4 = ' + a4.toFixed(2) + ' Hz | Jianpu Open Syllables: ' + info.jianpu + ' | ' + modeNote + ' | First-Position Semitones: ' + info.semi + '.';
                }
                if(bEl) bEl.addEventListener('click', calc);
                if(kEl) kEl.addEventListener('change', calc);
                if(tEl) tEl.addEventListener('change', calc);
                if(aEl) aEl.addEventListener('input', calc);
              }
              if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initErhu); else initErhu();
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              How to Tune an Erhu Without Slipping Wooden Pegs (Qianjin, Fine Tuners &amp; Bridge Placement)
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Tuning a traditional Chinese erhu with an <strong>online erhu tuner</strong> involves mechanical nuances that never arise on geared guitars. Traditional rosewood or ebony friction pegs rely on wood-to-wood wedge compression inside the neck stem. Always push the peg <em>gently inward</em> as you twist upward to pitch; if a peg slips backward overnight, apply a light coat of violin peg compound or dry chalk dust rather than forcing the shaft. For adjustments within &plusmn;30 cents, use metal fine tuners installed near the bottom of the strings just above the snakeskin resonator box.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Check Your Qianjin (千斤) and Sponge Damper First:</strong> Before chasing fine intonation on the tuner needle, verify that your <em>qianjin</em> (the silk or cotton string loop binding both strings to the neck) sits firmly at your standard hand height—typically 38 to 41 cm above the bridge—with a consistent 1.8 to 2.2 cm string-to-neck gap. If your inner D4 string sounds metallic or produces a wolf tone around F4–G4, reposition the felt or foam mute pad tucked under the strings below the maple bridge rather than over-tightening the peg.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Humidity &amp; Python-Skin Resonator Drift:</strong> Real snakeskin membranes expand in humid summer weather (causing open strings to drop 10–25 cents flat) and tighten in dry heated winter rooms (pushing pitch sharp and making the tone shrill). Keep your erhu inside a hard case with a 45%–55% two-way humidity pack, and retune both strings after 3 minutes of warm-up bowing. Performing traditional Chinese ensemble repertoire alongside plucked strings? Pair this page with our <a href="/guzheng-tuner" class="text-emerald-400 underline">21-String Guzheng Tuner</a> and <a href="/pipa-tuner" class="text-emerald-400 underline">Online Pipa Tuner (A2–D3–E3–A3)</a>.
            </p>
            <h3 class="text-sm font-bold text-slate-100 pt-2">Complete Erhu Key-Shift &amp; Open-String Reference Chart (D4 &ndash; A4)</h3>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-300">
                    <th class="py-2 pr-3">Key (调性)</th>
                    <th class="py-2 pr-3">Open Strings (Jianpu)</th>
                    <th class="py-2 pr-3">1st-Position Inner Notes</th>
                    <th class="py-2">Classic Repertoire Examples</th>
                  </tr>
                </thead>
                <tbody class="text-slate-300">
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">D Major (1=D)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">1 – 5 (Do – Sol)</td><td class="py-1.5 pr-3">D4, E4, F#4, G4, A4</td><td class="py-1.5">Horse Racing (赛马), Liang Zhu, beginner etudes</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">G Major (1=G)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">5 – 2 (Sol – Re)</td><td class="py-1.5 pr-3">D4, E4, F#4, G4 (tonic), A4</td><td class="py-1.5">Erquan Yingyue (standard), Jiangnan silk-and-bamboo</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">F Major (1=F)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">6 – 3 (La – Mi)</td><td class="py-1.5 pr-3">D4, E4, F4, G4, A4</td><td class="py-1.5">Lyrical northern folk ballads and opera arias</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">C Major (1=C)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">2 – 6 (Re – La)</td><td class="py-1.5 pr-3">D4, E4, F4, G4, A4</td><td class="py-1.5">Modern pop arrangements and conservatory concertos</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">Bb Major (1=Bb)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">3 – 7 (Mi – Si)</td><td class="py-1.5 pr-3">D4, Eb4, F4, G4, A4</td><td class="py-1.5">Wind-band transcriptions and ensemble accompaniment</td></tr>
                </tbody>
              </table>
            </div>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Rosin &amp; Bow Hair Consistency:</strong> Uneven rosin buildup makes the bow grab unpredictably, causing momentary pitch dips on a sensitive microphone tuner. Apply 3 to 5 light strokes of violin or erhu rosin evenly across both inner and outer bow-hair surfaces once every two practice sessions, and wipe excess white dust off the soundbox skin with a dry microfiber cloth after playing so the membrane vibrates freely.
            </p>
          </section>`,
  },
  {
    slug: 'kalimba-tuner',
    canonicalPath: '/kalimba-tuner',
    priority: '0.9',
    keyword: 'online kalimba tuner',
    title: 'Online Kalimba Tuner - 17-Key C & G Tine Map | PluckBench', // 57 chars
    description:
      'Looking for a 17-key online kalimba tuner? Match alternating left-right tines in C, G, or B major with tuning hammer guides and mic lock. Tune free today!', // 154 chars
    h1: 'Online 17-Key Kalimba Tuner — C & G Major Alternating Tine Map & Tuning Hammer Guide',
    instrumentName: '17-Key & 21-Key Thumb Piano (Kalimba / Mbira)',
    tuningSummary: '17-Key C Major Alternating Tines (L8 D6 – L1 D4 – Mid C4 – R1 E4 – R8 E6) + G Major & B Major',
    freqRange: '261.63 Hz (C4 Center Tine) – 1,318.51 Hz (E6 Outer Right Tine)',
    timbreDesc: 'clear bell-like metallic tine fundamental reference tones',
    tuningRows: [
      ['Center Tine (Middle 1)', 'C4 (1)', '261.63 Hz', 'Longest Central Steel Tine'],
      ['Left Side Tines (L1 → L8)', 'D4, F4, A4, C5, E5, G5, B5, D6', '293.66 Hz → 1,174.66 Hz', 'Left Thumb Alternating Scale'],
      ['Right Side Tines (R1 → R8)', 'E4, G4, B4, D5, F5, A5, C6, E6', '329.63 Hz → 1,318.51 Hz', 'Right Thumb Alternating Scale'],
      ['17-Key G Major Alternative', 'G4 Center → A6 (L8) / B6 (R8)', '392.00 Hz → 1,975.53 Hz', 'F# Accidentals on 7th Degree'],
    ],
    faq: [
      {
        q: 'Which way do I tap a kalimba tine with a tuning hammer to raise or lower the pitch?',
        a: 'To raise the pitch (make a flat tine sharper), gently tap the bottom tip of the tine UPWARD toward the bridge to shorten its vibrating length. To lower the pitch (make a sharp tine flatter), gently tap the top end of the tine DOWNWARD away from the bridge to lengthen it.',
      },
      {
        q: 'Why are 17-key kalimba notes arranged alternating left and right instead of left-to-right?',
        a: 'Alternating scale degrees left and right (C4 center, D4 left, E4 right, F4 left, G4 right) allows both thumbs to play ascending scales and adjacent thirds effortlessly. Standard chromatic tuners confuse beginners because they do not display which left or right tine corresponds to each note.',
      },
      {
        q: 'Why do the highest outer tines (D6 and E6) on my kalimba sound stiff or decay quickly?',
        a: 'Short high-pitched steel tines above 1,000 Hz have less vibrating mass and can develop metallic buzz if dirt sits under the saddle bar. Pluck firmly near the tip and hold your kalimba 15–25 cm from the microphone while using our online kalimba tuner.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-emerald-800/60 bg-slate-900/70 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Interactive 17-Key Kalimba Alternating Tine Map &amp; Tuning Hammer Direction Helper
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Standard chromatic tuners never tell beginners which physical steel tine to tap or which direction to strike. Choose your kalimba's key (<strong>C Major</strong>, <strong>G Major</strong>, or <strong>B Major</strong>) and enter your current cents deviation from the microphone meter above to get the exact 17-tine left-to-right layout and hammer tap instruction:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="kalKeySelect" class="block text-xs font-bold text-slate-300 mb-1.5">Kalimba Key Layout</label>
                <select id="kalKeySelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="C" selected>17-Key C Major Standard (C4 – E6)</option>
                  <option value="G">17-Key G Major (G4 – B6, F#)</option>
                  <option value="B">17-Key B Major (B3 – D#6, 5 Sharps)</option>
                </select>
              </div>
              <div>
                <label for="kalTineSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Tine You Are Tuning</label>
                <select id="kalTineSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="0">L8 (Far Left — Shortest Left)</option>
                  <option value="4">L4 (Left Middle Octave)</option>
                  <option value="8" selected>Center Tine (Longest Middle Tine)</option>
                  <option value="12">R4 (Right Middle Octave)</option>
                  <option value="16">R8 (Far Right — Highest Tine)</option>
                </select>
              </div>
              <div>
                <label for="kalCentsInput" class="block text-xs font-bold text-slate-300 mb-1.5">Meter Reading (Cents: &minus; Flat / + Sharp)</label>
                <input id="kalCentsInput" type="number" value="-18" min="-100" max="100" step="1" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100" />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button type="button" id="kalCalcBtn" style="background:#047857 !important; color:#ffffff !important;" class="px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer">
                Update 17-Key Tine Map &amp; Hammer Guide &rarr;
              </button>
              <div class="flex flex-wrap gap-2">
                <a href="/432hz-vs-440hz-vs-442hz-pitch-frequency-calculator" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">432 Hz vs 440 Hz Reference Pitch Calc &rarr;</a>
                <a href="/online-metronome" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Practice with Free Online Metronome &rarr;</a>
              </div>
            </div>
            <div id="kalCalcResult" class="p-4 rounded-xl bg-slate-950 border border-emerald-700/60 text-xs text-slate-200 leading-relaxed font-mono">
              17-Key C Major Layout (Left → Right): D6 | B5 | G5 | E5 | C5 | A4 | F4 | D4 | [C4 Center] | E4 | G4 | B4 | D5 | F5 | A5 | C6 | E6 — Selected Tine: Center C4 (261.63 Hz). Reading -18 cents (FLAT): Tap BOTTOM tip gently UPWARD ~0.4 mm to shorten tine and raise pitch.
            </div>
            <script>
            (function(){
              var MAPS = {
                C: ['D6','B5','G5','E5','C5','A4','F4','D4','C4','E4','G4','B4','D5','F5','A5','C6','E6'],
                G: ['A6','F#6','D6','B5','G5','E5','C5','A4','G4','B4','D5','F#5','A5','C6','E6','G6','B6'],
                B: ['C#6','A#5','F#5','D#5','B4','G#4','E4','C#4','B3','D#4','F#4','A#4','C#5','E5','G#5','B5','D#6']
              };
              var MIDIS = {
                C: [86,83,79,76,72,69,65,62,60,64,67,71,74,77,81,84,88],
                G: [93,90,86,83,79,76,72,69,67,71,74,78,81,84,88,91,95],
                B: [85,82,78,75,71,68,64,61,59,63,66,70,73,76,80,83,87]
              };
              function initKal(){
                var kEl = document.getElementById('kalKeySelect');
                var tEl = document.getElementById('kalTineSelect');
                var cEl = document.getElementById('kalCentsInput');
                var bEl = document.getElementById('kalCalcBtn');
                var oEl = document.getElementById('kalCalcResult');
                function calc(){
                  if(!kEl || !tEl || !cEl || !oEl) return;
                  var key = kEl.value || 'C';
                  var idx = parseInt(tEl.value, 10);
                  if(isNaN(idx)) idx = 8;
                  var cents = parseFloat(cEl.value) || 0;
                  var notes = MAPS[key] || MAPS.C;
                  var midi = (MIDIS[key] || MIDIS.C)[idx];
                  var hz = 440 * Math.pow(2, (midi - 69) / 12);
                  var action = 'IN TUNE (within ±3 cents) — No hammer tap needed.';
                  if(cents < -3){
                    action = 'Reading ' + cents + ' cents (FLAT): Tap BOTTOM tip gently UPWARD (shorten tine) in tiny micro-taps to raise pitch.';
                  } else if(cents > 3){
                    action = 'Reading +' + cents + ' cents (SHARP): Tap TOP end gently DOWNWARD (lengthen tine) in tiny micro-taps to lower pitch.';
                  }
                  var strip = notes.map(function(n, i){ return i === idx ? '[' + n + '*]' : n; }).join(' | ');
                  oEl.textContent = '17-Key ' + key + ' Major (L→R): ' + strip + ' — Target ' + notes[idx] + ' = ' + hz.toFixed(2) + ' Hz. ' + action;
                }
                if(bEl) bEl.addEventListener('click', calc);
                if(kEl) kEl.addEventListener('change', calc);
                if(tEl) tEl.addEventListener('change', calc);
                if(cEl) cEl.addEventListener('input', calc);
              }
              if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initKal); else initKal();
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Step-by-Step 17-Key Kalimba Tuning Technique &amp; Dead-Tine Troubleshooting
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>1. Start From the Longest Center Tine (C4):</strong> Always calibrate your 17-key kalimba from the center outward (C4 &rarr; D4 &rarr; E4 &rarr; F4 &rarr; G4...). Neighboring tines share vibration across the wooden soundboard; locking the lower register first stabilizes resonance for the upper octave.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>2. Use Micro-Taps, Never Heavy Strikes:</strong> Moving a steel tine by just <strong>0.5 millimeters</strong> shifts pitch by roughly 15 to 30 cents depending on tine length. Rest the kalimba flat on a soft towel, brace the bridge with your non-dominant hand, and tap lightly with the flat face of your tuning hammer, checking the live needle on this <strong>online kalimba tuner</strong> after every single tap.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>3. Fixing Metallic Buzzing or Muted High Tines:</strong> If an outer tine (such as C6, D6, or E6) buzzes against the saddle rod, wiggle the tine microscopically left-to-right to re-seat it on the bridge or slip a thin strip of paper underneath to check for uneven contact. Remember that when you retune a C-Major kalimba to play a song in G Major, you only need to raise the three <strong>F</strong> tines (F4, F5) up by one semitone to <strong>F#4</strong> and <strong>F#5</strong>—no need to move all 17 keys!
            </p>
            <h3 class="text-sm font-bold text-slate-100 pt-2">Full 17-Key C Major Kalimba Frequency &amp; Numbered Notation Table (Left to Right)</h3>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-300">
                    <th class="py-2 pr-3">Position</th>
                    <th class="py-2 pr-3">Note &amp; Jianpu</th>
                    <th class="py-2 pr-3">Target Hz (A4=440)</th>
                    <th class="py-2 pr-3">Position</th>
                    <th class="py-2 pr-3">Note &amp; Jianpu</th>
                    <th class="py-2">Target Hz (A4=440)</th>
                  </tr>
                </thead>
                <tbody class="text-slate-300 font-mono">
                  <tr class="border-b border-slate-800/70"><td class="py-1 pr-3">L8 (Far Left)</td><td class="py-1 pr-3 text-emerald-400">D6 (2&middot;&middot;)</td><td class="py-1 pr-3">1,174.66 Hz</td><td class="py-1 pr-3">R1</td><td class="py-1 pr-3 text-emerald-400">E4 (3)</td><td class="py-1">329.63 Hz</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1 pr-3">L7</td><td class="py-1 pr-3 text-emerald-400">B5 (7&middot;)</td><td class="py-1 pr-3">987.77 Hz</td><td class="py-1 pr-3">R2</td><td class="py-1 pr-3 text-emerald-400">G4 (5)</td><td class="py-1">392.00 Hz</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1 pr-3">L6</td><td class="py-1 pr-3 text-emerald-400">G5 (5&middot;)</td><td class="py-1 pr-3">783.99 Hz</td><td class="py-1 pr-3">R3</td><td class="py-1 pr-3 text-emerald-400">B4 (7)</td><td class="py-1">493.88 Hz</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1 pr-3">L5</td><td class="py-1 pr-3 text-emerald-400">E5 (3&middot;)</td><td class="py-1 pr-3">659.25 Hz</td><td class="py-1 pr-3">R4</td><td class="py-1 pr-3 text-emerald-400">D5 (2&middot;)</td><td class="py-1">587.33 Hz</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1 pr-3">L4</td><td class="py-1 pr-3 text-emerald-400">C5 (1&middot;)</td><td class="py-1 pr-3">523.25 Hz</td><td class="py-1 pr-3">R5</td><td class="py-1 pr-3 text-emerald-400">F5 (4&middot;)</td><td class="py-1">698.46 Hz</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1 pr-3">L3</td><td class="py-1 pr-3 text-emerald-400">A4 (6)</td><td class="py-1 pr-3">440.00 Hz</td><td class="py-1 pr-3">R6</td><td class="py-1 pr-3 text-emerald-400">A5 (6&middot;)</td><td class="py-1">880.00 Hz</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1 pr-3">L2</td><td class="py-1 pr-3 text-emerald-400">F4 (4)</td><td class="py-1 pr-3">349.23 Hz</td><td class="py-1 pr-3">R7</td><td class="py-1 pr-3 text-emerald-400">C6 (1&middot;&middot;)</td><td class="py-1">1,046.50 Hz</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1 pr-3">L1</td><td class="py-1 pr-3 text-emerald-400">D4 (2)</td><td class="py-1 pr-3">293.66 Hz</td><td class="py-1 pr-3">R8 (Far Right)</td><td class="py-1 pr-3 text-emerald-400">E6 (3&middot;&middot;)</td><td class="py-1">1,318.51 Hz</td></tr>
                  <tr><td class="py-1 pr-3 font-bold">Center</td><td class="py-1 pr-3 text-emerald-400 font-bold">C4 (1)</td><td class="py-1 pr-3 font-bold">261.63 Hz</td><td class="py-1 pr-3">21-Key Extra Low</td><td class="py-1 pr-3">F3, G3, A3, B3</td><td class="py-1">174.61–246.94 Hz</td></tr>
                </tbody>
              </table>
            </div>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Hollow Box vs. Flatboard Kalimba Microphone Placement:</strong> Hollow mahogany or koa soundbox kalimbas project strongly out of the front soundhole and rear vibrato ports; keep them 20–30 cm from your laptop mic so low C4 overtones do not clip. Flatboard (solid-body) acrylic or walnut kalimbas are quieter and benefit from placing the instrument 10–15 cm directly in front of your phone microphone with Noise Shield enabled.
            </p>
          </section>`,
  },
  {
    slug: 'pipa-tuner',
    canonicalPath: '/pipa-tuner',
    priority: '0.88',
    keyword: 'online pipa tuner',
    title: 'Online Pipa Tuner - A2 D3 E3 A3 Lute Tuning | PluckBench', // 56 chars
    description:
      'Need a fast online pipa tuner? Tune standard A2-D3-E3-A3 Chinese lute strings via microphone with crisp pipa tones and modal charts. Start tuning free now!', // 155 chars
    h1: 'Online Pipa Tuner — Standard A2-D3-E3-A3 Chinese Lute Strings & Modal Reference',
    instrumentName: '4-String Chinese Pipa Lute',
    tuningSummary: 'Standard Pipa (4th A2 = 110.00 Hz · 3rd D3 = 146.83 Hz · 2nd E3 = 164.81 Hz · 1st A3 = 220.00 Hz)',
    freqRange: '98 Hz (G2 Low Alternate) – 880 Hz (Upper Frets & Harmonics)',
    timbreDesc: 'crisp plucked pipa lute soundboard attack synthesis',
    tuningRows: [
      ['4th String (缠弦 / Chan Xian — Thickest)', 'A2 (Low 5 in D Key)', '110.00 Hz', 'Wound Bass Fundamental Lock'],
      ['3rd String (老弦 / Lao Xian)', 'D3 (1 in D Key)', '146.83 Hz (12-TET) / 146.67 Hz (Just)', 'Fourth Above 4th String'],
      ['2nd String (中弦 / Zhong Xian)', 'E3 (2 in D Key)', '164.81 Hz (12-TET) / 165.00 Hz (Pyth)', 'Fifth Above 4th String'],
      ['1st String (子弦 / Zi Xian — Thinnest)', 'A3 (5 in D Key)', '220.00 Hz', 'Exact Octave Above 4th String'],
    ],
    faq: [
      {
        q: 'What are the standard tuning notes for a 4-string Chinese pipa?',
        a: 'From the thickest bass string (4th string) to the thinnest treble string (1st string), standard modern pipa tuning is A2 (110.00 Hz), D3 (146.83 Hz), E3 (164.81 Hz), and A3 (220.00 Hz)—forming an octave frame with a fourth and fifth inside.',
      },
      {
        q: 'Do traditional pipa solo pieces ever use alternate tunings?',
        a: 'Yes. While modern conservatory repertoire overwhelmingly uses A2–D3–E3–A3, certain classical pieces (such as specific regional Pingtan or folk works) retune the 4th string down to G2 (98.00 Hz) or adjust to G2–D3–E3–A3 or A2–D3–F#3–A3 for open-string drone resonance.',
      },
      {
        q: 'Why does the 4th bass string (A2) read sharp right when plucked with a pipa nail?',
        a: 'Acrylic or tortoiseshell pipa picks (yijia) strike with high transient velocity, stretching the wound steel-nylon 4th string briefly by 15–30 cents. PluckBench ignores the first 90ms pluck spike and locks onto the steady decay tone.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-emerald-800/60 bg-slate-900/70 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Interactive Pipa Standard &amp; Alternate Modal Frequency Calculator
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Select standard <strong>A2&ndash;D3&ndash;E3&ndash;A3</strong> tuning or classical alternate pipa tunings alongside your ensemble's A4 reference pitch (440 Hz or 442 Hz for modern Chinese orchestras) to compute exact open-string frequencies and octave verification checks:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="pipaModeSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Pipa Tuning Preset</label>
                <select id="pipaModeSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="std" selected>Standard Modern Pipa (A2 – D3 – E3 – A3)</option>
                  <option value="lowg">Low-G Folk / Pingtan Variant (G2 – D3 – E3 – A3)</option>
                  <option value="dmaj">Open D Major Drone (A2 – D3 – F#3 – A3)</option>
                  <option value="gmin">Minor Modal Variant (G2 – C3 – D3 – G3)</option>
                </select>
              </div>
              <div>
                <label for="pipaA4Input" class="block text-xs font-bold text-slate-300 mb-1.5">Ensemble Concert Pitch A4 (Hz)</label>
                <input id="pipaA4Input" type="number" value="440" min="430" max="448" step="1" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100" />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button type="button" id="pipaCalcBtn" style="background:#047857 !important; color:#ffffff !important;" class="px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer">
                Calculate Pipa String Frequencies &rarr;
              </button>
              <div class="flex flex-wrap gap-2">
                <a href="/erhu-tuner" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Online Erhu Tuner (D4-A4) &rarr;</a>
                <a href="/guzheng-tuner" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">21-String Guzheng Tuner &rarr;</a>
              </div>
            </div>
            <div id="pipaCalcResult" class="p-4 rounded-xl bg-slate-950 border border-emerald-700/60 text-xs text-slate-200 leading-relaxed font-mono">
              Standard Modern Pipa @ A4=440 Hz: 4th String A2 = 110.00 Hz | 3rd String D3 = 146.83 Hz | 2nd String E3 = 164.81 Hz | 1st String A3 = 220.00 Hz | Outer Octave Check: 1st String / 4th String = exact 2.000:1 ratio.
            </div>
            <script>
            (function(){
              var PRESETS = {
                std:  { name: 'Standard Modern Pipa', labels: ['4th A2','3rd D3','2nd E3','1st A3'], midis: [45,50,52,57] },
                lowg: { name: 'Low-G Folk Variant',   labels: ['4th G2','3rd D3','2nd E3','1st A3'], midis: [43,50,52,57] },
                dmaj: { name: 'Open D Major Drone',   labels: ['4th A2','3rd D3','2nd F#3','1st A3'], midis: [45,50,54,57] },
                gmin: { name: 'Minor Modal Variant',  labels: ['4th G2','3rd C3','2nd D3','1st G3'], midis: [43,48,50,55] }
              };
              function initPipa(){
                var mEl = document.getElementById('pipaModeSelect');
                var aEl = document.getElementById('pipaA4Input');
                var bEl = document.getElementById('pipaCalcBtn');
                var oEl = document.getElementById('pipaCalcResult');
                function calc(){
                  if(!mEl || !aEl || !oEl) return;
                  var a4 = Math.max(415, Math.min(460, parseFloat(aEl.value) || 440));
                  var p = PRESETS[mEl.value] || PRESETS.std;
                  var out = p.midis.map(function(m, i){
                    var f = a4 * Math.pow(2, (m - 69) / 12);
                    return p.labels[i] + ' = ' + f.toFixed(2) + ' Hz';
                  });
                  oEl.textContent = p.name + ' @ A4=' + a4 + ' Hz: ' + out.join(' | ');
                }
                if(bEl) bEl.addEventListener('click', calc);
                if(mEl) mEl.addEventListener('change', calc);
                if(aEl) aEl.addEventListener('input', calc);
              }
              if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPipa); else initPipa();
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Pipa Peg Stability, Fret Intonation &amp; Chinese Orchestra Calibration Guide
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Modern concert pipas feature 6 upper convex ledges (<em>xiang</em>) and 24 bamboo or bone body frets (<em>pin</em>) laid out in 12-tone equal temperament so players can perform chromatic passages and modulate freely across all 12 keys. Because the high-action frets allow deep left-hand bending (<em>tui</em> and <em>la</em>), always check your open strings with your left hand completely off the neck while using this <strong>online pipa tuner</strong>.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Order of Tuning (Protect Your Soundboard):</strong> Tune the outer octave pair first—<strong>1st string A3 (220.00 Hz)</strong> and <strong>4th string A2 (110.00 Hz)</strong>—then bring in the <strong>3rd string D3 (146.83 Hz)</strong> and <strong>2nd string E3 (164.81 Hz)</strong>. Because the Paulownia (<em>wutong</em>) top plate flexes slightly under string tension, always do a quick second pass on all four strings after restringing. Playing in a traditional Chinese chamber ensemble? Switch seamlessly between our <a href="/guzheng-tuner" class="text-emerald-400 underline">21-String Guzheng Tuner</a> and <a href="/erhu-tuner" class="text-emerald-400 underline">Online Erhu Tuner (D4–A4)</a>.
            </p>
            <h3 class="text-sm font-bold text-slate-100 pt-2">Pipa String Material Comparison, Break-In &amp; First-Position Scale Verification</h3>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-300">
                    <th class="py-2 pr-3">String Position</th>
                    <th class="py-2 pr-3">Open Pitch (A4=440 / 442)</th>
                    <th class="py-2 pr-3">Typical String Construction</th>
                    <th class="py-2">Common Tuning &amp; Intonation Note</th>
                  </tr>
                </thead>
                <tbody class="text-slate-300">
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">4th String (缠弦)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">A2 (110.00 / 110.50 Hz)</td><td class="py-1.5 pr-3">Nylon-wrapped steel core (thickest)</td><td class="py-1.5">High attack transient—wait 100ms for sustain lock on tuner</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">3rd String (老弦)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">D3 (146.83 / 147.50 Hz)</td><td class="py-1.5 pr-3">Medium wound steel-nylon</td><td class="py-1.5">Verify pure 4th against 4th string A2 and 5th against 1st string A3</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">2nd String (中弦)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">E3 (164.81 / 165.56 Hz)</td><td class="py-1.5 pr-3">Fine wound steel-nylon</td><td class="py-1.5">Forms whole-step dissonance (D3–E3) with 3rd string; check carefully</td></tr>
                  <tr><td class="py-1.5 pr-3 font-semibold">1st String (子弦)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">A3 (220.00 / 221.00 Hz)</td><td class="py-1.5 pr-3">Plain steel or fine nylon-coated steel</td><td class="py-1.5">Carries primary melody &amp; lunzhi tremolo; stretches fastest when new</td></tr>
                </tbody>
              </table>
            </div>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Nylon-Wrapped Steel vs. Traditional Silk Strings:</strong> Nearly all conservatory and modern concert pipas use nylon-wound steel strings, which settle within 10–15 minutes of gentle upward stretching and hold pitch accurately at A4 = 440 Hz or 442 Hz. Traditional silk strings used in historical Jiangnan or Nanyin repertoire stretch significantly for the first 48 hours and are often tuned one whole step lower (G2–C3–D3–G3) to prevent breakage under dry humidity.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Preventing Buzzing at the Bridge (Fushou) &amp; Upper Xiang Ledges:</strong> If a newly tuned string rattles during fast <em>lunzhi</em> (five-finger tremolo) rolls, check that the string sits centered in its bridge notch and that your wooden friction pegs are seated firmly inward. Never oil wooden pipa pegs—apply dry chalk or luthier peg compound instead—and always tune upward into your final target pitch on this <strong>online pipa tuner</strong> so peg tension locks securely.
            </p>
          </section>`,
  },
  {
    slug: 'facgce-tuner',
    canonicalPath: '/facgce-tuner',
    priority: '0.88',
    keyword: 'facgce guitar tuner',
    title: 'FACGCE Guitar Tuner - Midwest Emo Open Tuning | PluckBench', // 58 chars
    description:
      'Tune your guitar to FACGCE fast with our free FACGCE guitar tuner. Lock F2-A2-C3-G3-C4-E4 via microphone with Midwest Emo chord charts and tension tips!', // 152 chars
    h1: 'FACGCE Guitar Tuner — Midwest Emo Open C9 Tuning (F2-A2-C3-G3-C4-E4) via Microphone',
    instrumentName: '6-String Acoustic & Electric Guitar (FACGCE Open Tuning)',
    tuningSummary: 'FACGCE Open Cmaj9 / Fmaj9 (6th F2 · 5th A2 · 4th C3 · 3rd G3 · 2nd C4 · 1st E4)',
    freqRange: '87.31 Hz (F2 Low 6th) – 329.63 Hz (E4 High 1st)',
    timbreDesc: 'bright acoustic steel-string and clean Telecaster-style reference tones',
    tuningRows: [
      ['6th String (Low E → F)', 'F2 (+1 Semitone UP from E2)', '87.31 Hz', 'Tighter Tension (+12%) — Watch Gauge'],
      ['5th String (A → A)', 'A2 (Unchanged)', '110.00 Hz', 'Standard Root / 3rd of Fmaj9'],
      ['4th String (D → C)', 'C3 (&minus;2 Semitones DOWN from D3)', '130.81 Hz', 'Looser Tension — Tune UP Into Pitch'],
      ['3rd String (G → G)', 'G3 (Unchanged)', '196.00 Hz', 'Open 9th Sparkle Interval'],
      ['2nd String (B → C)', 'C4 (+1 Semitone UP from B3)', '261.63 Hz', 'Tighter Tension (+12%) — Go Slowly'],
      ['1st String (High E → E)', 'E4 (Unchanged)', '329.63 Hz', 'Major 7th of F / 3rd of C'],
    ],
    faq: [
      {
        q: 'Which strings change when moving from Standard E to FACGCE tuning?',
        a: 'Only three strings move: raise the 6th string UP one half-step from E2 to F2 (87.31 Hz), lower the 4th string DOWN one whole step from D3 to C3 (130.81 Hz), and raise the 2nd string UP one half-step from B3 to C4 (261.63 Hz). The 5th (A2), 3rd (G3), and 1st (E4) strings stay unchanged.',
      },
      {
        q: 'Is it safe to tune a guitar up to FACGCE on standard .010–.046 strings?',
        a: 'Yes. Raising the 6th string by 1 semitone (+12.2% tension) and the 2nd string by 1 semitone (+12.2%) is almost completely offset by dropping the 4th string down 2 semitones (-20.6% tension), leaving total neck load nearly identical to Standard E on .009 or .010 electric sets and .011 or .012 acoustic sets.',
      },
      {
        q: 'What capo positions are most popular for Midwest Emo in FACGCE?',
        a: 'Capo 2 shifts FACGCE into G-B-D-A-D-F# (key of G/D), Capo 4 shifts into A-C#-E-B-E-G# (key of A/E), and Capo 5 shifts into Bb-D-F-C-F-A—all retaining effortless one-finger maj9 and twinkling hammer-on voicings.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-emerald-800/60 bg-slate-900/70 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Interactive FACGCE Capo Key Shifter &amp; String Tension Delta Calculator
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Made iconic by <em>American Football</em>, <em>TTNG</em>, <em>Tiny Moving Parts</em>, and modern Midwest Emo &amp; math-rock fingerstyle players, <strong>FACGCE</strong> turns your open strings into an instant lush <strong>Fmaj9 / Cmaj9</strong> chord. Select your capo fret and string gauge below to see the transposed open-string pitches, exact frequencies, and how FACGCE changes individual string tension compared to Standard E:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="facCapoSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Capo Fret Position</label>
                <select id="facCapoSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="0" selected>No Capo (Open FACGCE — Key of C / F)</option>
                  <option value="2">Capo 2 (GBDADF# — Key of D / G)</option>
                  <option value="3">Capo 3 (G# C D# A# D# G — Key of Eb / Ab)</option>
                  <option value="4">Capo 4 (AC#EBEG# — Key of E / A)</option>
                  <option value="5">Capo 5 (BbDFCFA — Key of F / Bb)</option>
                  <option value="7">Capo 7 (CEGDGB — Key of G / C)</option>
                </select>
              </div>
              <div>
                <label for="facGaugeSelect" class="block text-xs font-bold text-slate-300 mb-1.5">String Gauge Set</label>
                <select id="facGaugeSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="elec10" selected>Electric .010–.046 Regular Light</option>
                  <option value="elec11">Electric .011–.049 Medium (Tele/Jazzmaster)</option>
                  <option value="ac12">Acoustic .012–.053 Phosphor Bronze</option>
                </select>
              </div>
              <div>
                <label for="facA4Input" class="block text-xs font-bold text-slate-300 mb-1.5">Reference Pitch A4 (Hz)</label>
                <input id="facA4Input" type="number" value="440" min="430" max="448" step="1" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100" />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button type="button" id="facCalcBtn" style="background:#047857 !important; color:#ffffff !important;" class="px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer">
                Calculate FACGCE Capo Notes &amp; Tension &rarr;
              </button>
              <div class="flex flex-wrap gap-2">
                <a href="https://bbux.me/b9xCEBDSZ" target="_blank" rel="sponsored noopener" style="display:inline-block; background:#047857 !important; color:#ffffff !important; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Explore Guitar Alternate Tuning &amp; Chord eBooks &rarr;</a>
                <a href="/guitar-string-gauge-tension-calculator" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">String Gauge Tension Calculator &rarr;</a>
              </div>
            </div>
            <div id="facCalcResult" class="p-4 rounded-xl bg-slate-950 border border-emerald-700/60 text-xs text-slate-200 leading-relaxed font-mono">
              Open FACGCE (No Capo @ A4=440 Hz): F2 (87.31 Hz) | A2 (110.00 Hz) | C3 (130.81 Hz) | G3 (196.00 Hz) | C4 (261.63 Hz) | E4 (329.63 Hz) — Electric .010–.046 Est. Total Neck Load: 103.8 lbs (+0.6% vs Standard E; 6th +12.2%, 4th -20.6%, 2nd +12.2%).
            </div>
            <script>
            (function(){
              var NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
              var BASE = [41, 45, 48, 55, 60, 64]; // F2 A2 C3 G3 C4 E4
              var SETS = {
                elec10: { label: 'Electric .010–.046', lbs: 103.8, note: 'Safe standard load (+0.6% vs E Standard)' },
                elec11: { label: 'Electric .011–.049', lbs: 121.4, note: 'Tight feel; ideal for twinkly tapping & 4th string C3 clarity' },
                ac12:   { label: 'Acoustic .012–.053', lbs: 162.8, note: 'Avoid tuning 2nd string past C4; consider .011 set for lighter bend feel' }
              };
              function initFac(){
                var cEl = document.getElementById('facCapoSelect');
                var gEl = document.getElementById('facGaugeSelect');
                var aEl = document.getElementById('facA4Input');
                var bEl = document.getElementById('facCalcBtn');
                var oEl = document.getElementById('facCalcResult');
                function calc(){
                  if(!cEl || !gEl || !aEl || !oEl) return;
                  var capo = parseInt(cEl.value, 10) || 0;
                  var a4 = Math.max(415, Math.min(460, parseFloat(aEl.value) || 440));
                  var gs = SETS[gEl.value] || SETS.elec10;
                  var parts = BASE.map(function(m){
                    var nm = m + capo;
                    var name = NAMES[nm % 12] + (Math.floor(nm / 12) - 1);
                    var hz = a4 * Math.pow(2, (nm - 69) / 12);
                    return name + ' (' + hz.toFixed(2) + ' Hz)';
                  });
                  oEl.textContent = (capo === 0 ? 'Open FACGCE' : 'FACGCE + Capo ' + capo) + ' @ A4=' + a4 + ' Hz: ' + parts.join(' | ') + ' — ' + gs.label + ' Est. Neck Tension: ' + gs.lbs + ' lbs (' + gs.note + ').';
                }
                if(bEl) bEl.addEventListener('click', calc);
                if(cEl) cEl.addEventListener('change', calc);
                if(gEl) gEl.addEventListener('change', calc);
                if(aEl) aEl.addEventListener('input', calc);
              }
              if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initFac); else initFac();
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Essential FACGCE Chord Shapes &amp; Two-Pass Tuning Tip for Floating Bridges
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Why has this <strong>FACGCE guitar tuner</strong> become a staple for indie, emo, and fingerstyle writers? Because moving just three strings transforms ordinary two-finger grips into shimmering extended harmonies: strum all six strings open (<code>0-0-0-0-0-0</code>) for <strong>Fmaj9</strong>, place a single finger on the 4th fret of the 6th string (<code>4-0-0-0-0-0</code>) for an airy <strong>Am7add11</strong>, fret <code>7-0-0-0-0-0</code> for <strong>Cmaj7</strong>, or tap harmonics effortlessly across frets 5, 7, and 12.
            </p>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Prevent String Drift on Strat / Jazzmaster Bridges:</strong> Whenever you raise the 6th and 2nd strings up a semitone while dropping the 4th string a full step, bridge spring tension shifts slightly. Always tune the 4th string (D3 &rarr; C3) <em>slightly flat first and pull UP into C3</em> so the tuning gear teeth engage cleanly, then run a second pass across all six strings. Want exact per-string tension math by scale length? Pair this page with our <a href="/guitar-string-gauge-tension-calculator" class="text-emerald-400 underline">Guitar String Gauge &amp; Tension Calculator</a> and <a href="/drop-d-alternate-guitar-tuning-chart" class="text-emerald-400 underline">Alternate Guitar Tuning Chart</a>.
            </p>
            <h3 class="text-sm font-bold text-slate-100 pt-2">6 Essential Midwest Emo FACGCE Chord Voicings (6th String &rarr; 1st String)</h3>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-300">
                    <th class="py-2 pr-3">Chord Name</th>
                    <th class="py-2 pr-3">Fret Tab (F-A-C-G-C-E)</th>
                    <th class="py-2 pr-3">Harmonic Role (Key of C / F)</th>
                    <th class="py-2">Signature Playing Technique</th>
                  </tr>
                </thead>
                <tbody class="text-slate-300">
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">Fmaj9 (Open)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">0-0-0-0-0-0</td><td class="py-1.5 pr-3">IVmaj9 in C / Imaj9 in F</td><td class="py-1.5">Let all six open strings ring; tap 12th-fret natural harmonics</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">Am7add11</td><td class="py-1.5 pr-3 font-mono text-emerald-400">4-0-0-0-0-0</td><td class="py-1.5 pr-3">vi7 in C (bittersweet lift)</td><td class="py-1.5">Hammer-on 2nd &amp; 4th fret on G3/C4 strings for twinkling arpeggios</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">Cmaj7 / Cmaj9</td><td class="py-1.5 pr-3 font-mono text-emerald-400">7-0-0-0-0-0</td><td class="py-1.5 pr-3">Imaj7 Tonic in C</td><td class="py-1.5">Slide smoothly from fret 4 to fret 7 while keeping treble strings open</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">Dm9 / Dm11</td><td class="py-1.5 pr-3 font-mono text-emerald-400">9-0-0-0-0-0</td><td class="py-1.5 pr-3">ii9 Passing Chord</td><td class="py-1.5">Pair with fret 9 on 3rd string or open E4 for nostalgic resolution</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">G6/9 (No 3rd)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">2-0-0-0-0-0</td><td class="py-1.5 pr-3">V6/9 Dominant Pedal</td><td class="py-1.5">Use thumb or index on 2nd fret F#→G; alternate with open 0-0-0-0-0-0</td></tr>
                  <tr><td class="py-1.5 pr-3 font-semibold">Cadd9 High Voicing</td><td class="py-1.5 pr-3 font-mono text-emerald-400">0-3-0-2-0-0</td><td class="py-1.5 pr-3">Clean Bridge / Chorus</td><td class="py-1.5">Classic clean Telecaster neck-pickup strum with light compression</td></tr>
                </tbody>
              </table>
            </div>
            <p class="text-xs leading-relaxed text-slate-300">
              <strong>Acoustic vs. Electric Setup Note for FACGCE:</strong> On 25.5-inch Fender-scale electrics (Telecaster, Stratocaster, Jazzmaster), a <code>.010–.046</code> or <code>.011–.049</code> set gives crisp pitch separation on the dropped 4th string (C3) without making the raised 2nd string (C4) feel stiff during tapping passages. On 24.75-inch Gibson-scale guitars, bump up one gauge to <code>.011–.049</code> so the C3 string never buzzes against the frets.
            </p>
          </section>`,
  },
  {
    slug: 'oud-tuner',
    canonicalPath: '/oud-tuner',
    priority: '0.88',
    keyword: 'online oud tuner',
    title: 'Online Oud Tuner - Arabic & Turkish Tuning | PluckBench',
    description:
      'Tune your Arabic, Turkish, or Iraqi oud free online via microphone. Lock C-F-A-D-G-C or D-A-B-E-A-D courses accurately with maqam charts and peg tips!',
    h1: 'Online Oud Tuner — Arabic (C-F-A-D-G-C), Turkish (D-A-B-E-A-D) & Iraqi Maqam Tuning',
    instrumentName: 'Arabic, Turkish & Iraqi Oud (5-Course & 6-Course)',
    tuningSummary: 'Arabic Standard (C2-F2-A2-D3-G3-C4) · Turkish Standard (D2-A2-B2-E3-A3-D4)',
    freqRange: '65.41 Hz (Arabic Low C2) – 349.23 Hz (Iraqi High F4)',
    timbreDesc: 'warm nylon-and-silver-wound short-neck lute reference tones modeled for fretless bowls',
    tuningRows: [
      ['6th Course (Lowest Bass)', 'Arabic C2 / Turkish D2 / Iraqi F2', '65.41 / 73.42 / 87.31 Hz', 'Usually Single String (Bamm / Qarar)'],
      ['5th Course (Low-Mid)', 'Arabic F2 / Turkish A2 / Iraqi C3', '87.31 / 110.00 / 130.81 Hz', 'Doubled Wound Course — Tune Unison'],
      ['4th Course (Middle Bass)', 'Arabic A2 / Turkish B2 / Iraqi D3', '110.00 / 123.47 / 146.83 Hz', 'Key Reference Anchor (Yegah / Ashiran)'],
      ['3rd Course (Middle)', 'Arabic D3 / Turkish E3 / Iraqi G3', '146.83 / 164.81 / 196.00 Hz', 'Core Maqam Center (Dukah / Neva)'],
      ['2nd Course (Treble)', 'Arabic G3 / Turkish A3 / Iraqi C4', '196.00 / 220.00 / 261.63 Hz', 'Clear Nylon / PVDF — Check Both Strings'],
      ['1st Course (Highest)', 'Arabic C4 / Turkish D4 / Iraqi F4', '261.63 / 293.66 / 349.23 Hz', 'Highest Tension — Turn Peg Slowly'],
    ],
    faq: [
      {
        q: 'What is the difference between Arabic oud tuning and Turkish oud tuning?',
        a: 'Standard 6-course Arabic oud tuning is C2-F2-A2-D3-G3-C4 (often called C-to-C tuning), which suits longer ~60–62 cm Arabic scales and produces a deep, warm resonance. Standard Turkish oud tuning sits one whole step higher at D2-A2-B2-E3-A3-D4 (or C#2-F#2-B2-E3-A3-D4) for shorter ~58.5 cm Turkish scales and brighter tonal projection.',
      },
      {
        q: 'Should I tune both strings of a doubled oud course at the same time?',
        a: 'No. Mute one string of the pair lightly with your fretting-hand finger while plucking the other string cleanly with your risha (plectrum). Once the first string locks within ±2 cents, tune the second string to the exact same frequency and verify zero acoustic beating when plucked together.',
      },
      {
        q: 'How do I stop wooden oud friction pegs from slipping out of tune?',
        a: 'Push the ebony or rosewood peg gently inward into the pegbox while turning up to pitch. If a peg repeatedly slips during seasonal humidity changes, pull it out slightly and apply a light dusting of peg chalk or Hill peg compound rather than forcing it deeper.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-emerald-800/60 bg-slate-900/70 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Interactive Oud Regional Tuning &amp; Course Frequency Calculator (Arabic / Turkish / Iraqi)
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Because the oud is played across Egypt, Syria, Lebanon, Iraq, Turkey, and Greece with different bowl sizes and string scale lengths (58.5 cm to 62 cm), there is no single universal tuning. Select your regional school, 5-course or 6-course layout, and reference A4 pitch below to compute every course target frequency instantly:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="oudSystemSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Regional Oud Tuning School</label>
                <select id="oudSystemSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="arabic_c" selected>Arabic Standard (C2-F2-A2-D3-G3-C4)</option>
                  <option value="arabic_f">Arabic High-F / Syrian (F2-A2-D3-G3-C4-F4)</option>
                  <option value="turkish_d">Turkish Standard (D2-A2-B2-E3-A3-D4)</option>
                  <option value="turkish_cs">Turkish Bolahenk (C#2-F#2-B2-E3-A3-D4)</option>
                  <option value="iraqi_f">Iraqi / Munir Bashir (F2-C3-D3-G3-C4-F4)</option>
                </select>
              </div>
              <div>
                <label for="oudCourseSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Course Configuration</label>
                <select id="oudCourseSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="6" selected>6-Course Oud (11 Strings: 5 Doubled + 1 Bass)</option>
                  <option value="5">5-Course Traditional Oud (10 Strings)</option>
                </select>
              </div>
              <div>
                <label for="oudA4Input" class="block text-xs font-bold text-slate-300 mb-1.5">Reference Pitch A4 (Hz)</label>
                <input id="oudA4Input" type="number" value="440" min="415" max="452" step="1" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100" />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button type="button" id="oudCalcBtn" style="background:#047857 !important; color:#ffffff !important;" class="px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer">
                Calculate Oud Course Frequencies &rarr;
              </button>
              <div class="flex flex-wrap gap-2">
                <a href="/interval-ear-trainer-frequency-ratio-calculator" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Interval Ratio &amp; Beat Frequency Tool &rarr;</a>
                <a href="/shamisen-tuner" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Online Shamisen Tuner &rarr;</a>
              </div>
            </div>
            <div id="oudCalcResult" class="p-4 rounded-xl bg-slate-950 border border-emerald-700/60 text-xs text-slate-200 leading-relaxed font-mono">
              Arabic Standard (6-Course @ A4=440 Hz): 6th C2 (65.41 Hz) | 5th F2 (87.31 Hz) | 4th A2 (110.00 Hz) | 3rd D3 (146.83 Hz) | 2nd G3 (196.00 Hz) | 1st C4 (261.63 Hz) — Ideal Scale: 60–62 cm Arabic Oud.
            </div>
            <script>
            (function(){
              var NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
              var SYSTEMS = {
                arabic_c:  { name: 'Arabic Standard', midis: [36, 41, 45, 50, 55, 60], scale: '60–62 cm Arabic Oud (C-to-C)' },
                arabic_f:  { name: 'Arabic High-F / Syrian', midis: [41, 45, 50, 55, 60, 65], scale: '59–61 cm Syrian/Egyptian Oud (High F4 treble)' },
                turkish_d: { name: 'Turkish Standard', midis: [38, 45, 47, 52, 57, 62], scale: '58.5 cm Turkish Oud (Bolahenk D-to-D)' },
                turkish_cs:{ name: 'Turkish C# Bolahenk', midis: [37, 42, 47, 52, 57, 62], scale: '58.5 cm Turkish Classical Ensemble' },
                iraqi_f:   { name: 'Iraqi / Munir Bashir', midis: [41, 48, 50, 55, 60, 65], scale: '61–62 cm Iraqi Floating-Bridge Oud' }
              };
              function initOud(){
                var sEl = document.getElementById('oudSystemSelect');
                var cEl = document.getElementById('oudCourseSelect');
                var aEl = document.getElementById('oudA4Input');
                var bEl = document.getElementById('oudCalcBtn');
                var oEl = document.getElementById('oudCalcResult');
                function calc(){
                  if(!sEl || !cEl || !aEl || !oEl) return;
                  var sys = SYSTEMS[sEl.value] || SYSTEMS.arabic_c;
                  var courses = parseInt(cEl.value, 10) || 6;
                  var a4 = Math.max(415, Math.min(460, parseFloat(aEl.value) || 440));
                  var slice = courses === 5 ? sys.midis.slice(1) : sys.midis;
                  var total = slice.length;
                  var parts = slice.map(function(m, idx){
                    var num = total - idx;
                    var ord = num === 1 ? '1st' : num === 2 ? '2nd' : num === 3 ? '3rd' : num + 'th';
                    var note = NAMES[m % 12] + (Math.floor(m / 12) - 1);
                    var hz = a4 * Math.pow(2, (m - 69) / 12);
                    return ord + ' ' + note + ' (' + hz.toFixed(2) + ' Hz)';
                  });
                  oEl.textContent = sys.name + ' (' + courses + '-Course @ A4=' + a4 + ' Hz): ' + parts.join(' | ') + ' — Ideal Scale: ' + sys.scale + '.';
                }
                if(bEl) bEl.addEventListener('click', calc);
                if(sEl) sEl.addEventListener('change', calc);
                if(cEl) cEl.addEventListener('change', calc);
                if(aEl) aEl.addEventListener('input', calc);
              }
              if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initOud); else initOud();
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Oud Tuning Workflow: Double-Course Unison, Friction Pegs &amp; Maqam Intonation
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Tuning a fretless 11-string oud demands a gentler technique than a steel-string guitar with geared machine heads. Because traditional ouds rely on tapered hardwood friction pegs and lightweight spruce soundboards without heavy internal bracing, sudden tension spikes can either slip the peg or stress the bridge. Follow this five-step sequence with our <strong>online oud tuner</strong>:
            </p>
            <ol class="list-decimal pl-5 space-y-2 text-xs text-slate-300 leading-relaxed">
              <li><strong>Verify String Set Tension Matches Your Scale Length:</strong> Never tune an Arabic 61.5 cm oud set up to Turkish D4 pitch unless the strings are specifically rated for Turkish tension—over-tensioning an Arabic soundboard can warp the belly near the bridge.</li>
              <li><strong>Lock the Center Anchor Course First (3rd &amp; 4th Courses):</strong> Start with the middle wound courses (Arabic D3 &amp; A2, or Turkish E3 &amp; B2) so the bridge settles evenly across the soundboard before pulling up the treble C4/D4 courses.</li>
              <li><strong>Tune One String of Each Pair at a Time:</strong> Rest a fingertip gently on the twin string while striking a single string with your risha near the main rosette. Lock within ±2 cents, then release and match the second string until the slow acoustic wave ("beating") disappears completely.</li>
              <li><strong>Seat Friction Pegs With Inward Pressure:</strong> Always approach the target pitch from slightly flat, rotating upward while pressing the peg smoothly into the pegbox cheek. This seats the wood taper firmly without needing excessive torque.</li>
              <li><strong>Use Open Courses to Anchor Maqam Quarter-Tones:</strong> While open oud strings themselves are tuned to pure fourths and fifths (or standard 12-TET in ensembles), your open courses act as constant drone references when stopping neutral thirds and half-flat notes in Maqam Rast, Bayati, Saba, and Hijaz.</li>
            </ol>
            <h3 class="text-sm font-bold text-slate-100 pt-2">Arabic vs. Turkish vs. Iraqi Oud Quick Comparison</h3>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-300">
                    <th class="py-2 pr-3">Tradition</th>
                    <th class="py-2 pr-3">Typical Scale Length</th>
                    <th class="py-2 pr-3">Standard 6-Course Notes</th>
                    <th class="py-2">Acoustic Character</th>
                  </tr>
                </thead>
                <tbody class="text-slate-300">
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">Arabic (Egyptian / Syrian)</td><td class="py-1.5 pr-3 font-mono">60.0 – 62.0 cm</td><td class="py-1.5 pr-3 font-mono text-emerald-400">C2-F2-A2-D3-G3-C4</td><td class="py-1.5">Deep, resonant bass sustain; warm romantic phrasing</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">Turkish (Bolahenk)</td><td class="py-1.5 pr-3 font-mono">58.5 cm</td><td class="py-1.5 pr-3 font-mono text-emerald-400">D2-A2-B2-E3-A3-D4</td><td class="py-1.5">Bright, crisp articulation for rapid Ottoman repertoire</td></tr>
                  <tr><td class="py-1.5 pr-3 font-semibold">Iraqi (Floating Bridge)</td><td class="py-1.5 pr-3 font-mono">61.0 – 62.0 cm</td><td class="py-1.5 pr-3 font-mono text-emerald-400">F2-C3-D3-G3-C4-F4</td><td class="py-1.5">Guitar-like clarity with wide melodic range on treble F4</td></tr>
                </tbody>
              </table>
            </div>
            <p class="text-xs leading-relaxed text-slate-300">
              Playing in a historical ensemble or testing pure fifth resonance? Compare 12-TET vs. Pythagorean intervals in our <a href="/432hz-vs-440hz-vs-442hz-pitch-frequency-calculator" class="text-emerald-400 underline">Pitch Frequency &amp; Temperament Calculator</a> or explore acoustic beating ratios in our <a href="/interval-ear-trainer-frequency-ratio-calculator" class="text-emerald-400 underline">Interval Ratio &amp; Beat Frequency Tool</a>.
            </p>
          </section>`,
  },
  {
    slug: 'shamisen-tuner',
    canonicalPath: '/shamisen-tuner',
    priority: '0.88',
    keyword: 'online shamisen tuner',
    title: 'Online Shamisen Tuner - Honchoshi & Niagari | PluckBench',
    description:
      'Tune your shamisen to Honchoshi, Niagari, or Sansagari via microphone. Calculate exact Hz by traditional hon base pitch with Tsugaru & Nagauta guides!',
    h1: 'Online Shamisen Tuner — Honchōshi, Niagari & Sansagari Calibration by Hon Base Pitch',
    instrumentName: 'Japanese Shamisen (Tsugaru, Nagauta, Jiuta & Sanshin)',
    tuningSummary: 'Honchōshi (P4 + P5) · Niagari (P5 + P4) · Sansagari (P4 + P4) — Relative to Hon Pitch',
    freqRange: '123.47 Hz (1-Hon B2) – 415.30 Hz (10-Hon G#4)',
    timbreDesc: 'crisp percussive bachi-plucked shamisen and lute reference tones for clean interval locking',
    tuningRows: [
      ['1st String (Ichi-no-ito · 一の糸)', 'Base Pitch (4-Hon = D3)', '146.83 Hz (at 4-Hon)', 'Thickest String — Passes Over Sawari Groove'],
      ['2nd String (Ni-no-ito · 二の糸)', 'Honchōshi G3 / Niagari A3', '196.00 Hz / 220.00 Hz', 'Middle String — Raises 1 Whole Step for Niagari'],
      ['3rd String (San-no-ito · 三の糸)', 'Honchōshi D4 / Sansagari C4', '293.66 Hz / 261.63 Hz', 'Thinnest Melody String — Drops 1 Step for Sansagari'],
    ],
    faq: [
      {
        q: 'What are the three main shamisen tunings (Honchoshi, Niagari, Sansagari)?',
        a: 'Shamisen tunings are defined by relative intervals rather than fixed absolute notes: Honchōshi tunes 1st-to-2nd a perfect fourth and 2nd-to-3rd a perfect fifth (e.g., D3-G3-D4). Niagari raises the 2nd string up a whole step (D3-A3-D4, popular in Tsugaru shamisen). Sansagari lowers the 3rd string down a whole step (D3-G3-C4) for lyrical, melancholic pieces.',
      },
      {
        q: 'What does 4-hon (四本) mean on a shamisen tuner?',
        a: 'In traditional Japanese pitch numbering (hon / 本), each hon step rises by one semitone to match a vocalist’s comfortable range. On standard modern shamisen pitch pipes (chōshibue), 1-hon is B2, 2-hon is C3, 3-hon is C#3, 4-hon is D3 (146.83 Hz), 5-hon is D#3, and 6-hon is E3. Most Tsugaru and Nagauta beginners start at 4-hon (D3) or 3-hon (C#3).',
      },
      {
        q: 'Why does the sawari buzz affect my shamisen tuner reading on the 1st string?',
        a: 'The azuma-sawari (buzz adjuster) adds rich overtone harmonics that give the shamisen its signature voice, but heavy buzz can confuse basic tuners into reading an octave high. Turn the sawari screw back slightly while locking the fundamental pitch on Ichi-no-ito, then dial your preferred sawari shimmer back in afterward.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-emerald-800/60 bg-slate-900/70 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Interactive Shamisen Hon (本) Base-Pitch &amp; Tuning Mode Calculator
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Unlike Western guitars locked to one standard key, shamisen players transpose their entire instrument up or down by <strong>hon (本)</strong> steps to fit the singer, the ensemble, or the seasonal tension of silk and Tetron strings. Pick your <em>hon</em> base pitch and tuning mode below to get exact note names and target Hz for all three strings:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="shamiModeSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Shamisen Tuning Mode (調子)</label>
                <select id="shamiModeSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="honchoshi" selected>Honchōshi (本調子 — 4th + 5th, Standard)</option>
                  <option value="niagari">Niagari (二上り — 5th + 4th, Tsugaru / Bright)</option>
                  <option value="sansagari">Sansagari (三下り — 4th + 4th, Lyrical)</option>
                </select>
              </div>
              <div>
                <label for="shamiHonSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Base Pitch (1st String · Hon 本)</label>
                <select id="shamiHonSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="47">1-Hon (一本 · B2 — Low / Jiuta)</option>
                  <option value="48">2-Hon (二本 · C3 — Common Tsugaru)</option>
                  <option value="49">3-Hon (三本 · C#3 — Tsugaru / Folk)</option>
                  <option value="50" selected>4-Hon (四本 · D3 — Standard Reference)</option>
                  <option value="51">5-Hon (五本 · D#3 — Medium Bright)</option>
                  <option value="52">6-Hon (六本 · E3 — Classic Nagauta)</option>
                  <option value="53">7-Hon (七本 · F3 — High Vocal)</option>
                  <option value="54">8-Hon (八本 · F#3 — High Nagauta)</option>
                  <option value="55">9-Hon (九本 · G3 — Very High)</option>
                </select>
              </div>
              <div>
                <label for="shamiA4Input" class="block text-xs font-bold text-slate-300 mb-1.5">Reference Pitch A4 (Hz)</label>
                <input id="shamiA4Input" type="number" value="440" min="430" max="448" step="1" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100" />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button type="button" id="shamiCalcBtn" style="background:#047857 !important; color:#ffffff !important;" class="px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer">
                Calculate Shamisen 3-String Hz &rarr;
              </button>
              <div class="flex flex-wrap gap-2">
                <a href="/pipa-tuner" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Online Pipa Tuner &rarr;</a>
                <a href="/oud-tuner" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Online Oud Tuner &rarr;</a>
              </div>
            </div>
            <div id="shamiCalcResult" class="p-4 rounded-xl bg-slate-950 border border-emerald-700/60 text-xs text-slate-200 leading-relaxed font-mono">
              Honchōshi @ 4-Hon (A4=440 Hz): 1st Ichi-no-ito D3 (146.83 Hz) | 2nd Ni-no-ito G3 (196.00 Hz) | 3rd San-no-ito D4 (293.66 Hz) — Interval Ratio: Perfect 4th + Perfect 5th (1st &amp; 3rd form a pure octave).
            </div>
            <script>
            (function(){
              var NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
              var MODES = {
                honchoshi: { label: 'Honchōshi (本調子)', offsets: [0, 5, 12], desc: 'Perfect 4th + Perfect 5th (1st & 3rd form a pure octave)' },
                niagari:   { label: 'Niagari (二上り)',   offsets: [0, 7, 12], desc: 'Perfect 5th + Perfect 4th (classic Tsugaru driving drone)' },
                sansagari: { label: 'Sansagari (三下り)', offsets: [0, 5, 10], desc: 'Perfect 4th + Perfect 4th (lyrical, expressive minor feel)' }
              };
              function initShami(){
                var mEl = document.getElementById('shamiModeSelect');
                var hEl = document.getElementById('shamiHonSelect');
                var aEl = document.getElementById('shamiA4Input');
                var bEl = document.getElementById('shamiCalcBtn');
                var oEl = document.getElementById('shamiCalcResult');
                function calc(){
                  if(!mEl || !hEl || !aEl || !oEl) return;
                  var mode = MODES[mEl.value] || MODES.honchoshi;
                  var base = parseInt(hEl.value, 10) || 50;
                  var honNum = base - 46;
                  var a4 = Math.max(415, Math.min(460, parseFloat(aEl.value) || 440));
                  var labels = ['1st Ichi-no-ito', '2nd Ni-no-ito', '3rd San-no-ito'];
                  var parts = mode.offsets.map(function(off, i){
                    var m = base + off;
                    var n = NAMES[m % 12] + (Math.floor(m / 12) - 1);
                    var hz = a4 * Math.pow(2, (m - 69) / 12);
                    return labels[i] + ' ' + n + ' (' + hz.toFixed(2) + ' Hz)';
                  });
                  oEl.textContent = mode.label + ' @ ' + honNum + '-Hon (A4=' + a4 + ' Hz): ' + parts.join(' | ') + ' — ' + mode.desc + '.';
                }
                if(bEl) bEl.addEventListener('click', calc);
                if(mEl) mEl.addEventListener('change', calc);
                if(hEl) hEl.addEventListener('change', calc);
                if(aEl) aEl.addEventListener('input', calc);
              }
              if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initShami); else initShami();
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Practical Shamisen Tuning Guide: Koma Placement, Itomaki Pegs &amp; Sawari Control
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Even a perfectly calibrated <strong>online shamisen tuner</strong> cannot compensate for a misplaced <em>koma</em> (bridge) or slipping <em>itomaki</em> (wooden pegs). Because the shamisen’s bridge is held in place purely by string tension over a stretched drum head (<em>kawa</em>), follow these habits every time you tune:
            </p>
            <ol class="list-decimal pl-5 space-y-2 text-xs text-slate-300 leading-relaxed">
              <li><strong>Position the Koma Before Tightening:</strong> Place the bridge roughly two to three finger-widths up from the bottom edge of the body (closer to the tailpiece for brighter Nagauta tone, slightly higher for deeper Tsugaru punch). Always remove the koma after practice so skin tension does not weaken the drum head overnight.</li>
              <li><strong>Pre-Stretch Silk &amp; Tetron Strings:</strong> Traditional braided silk (<em>kinu</em>) and synthetic Tetron strings stretch noticeably during the first 10 minutes of playing. Tune up, play several vigorous open strikes with your <em>bachi</em>, and re-check all three strings.</li>
              <li><strong>Turn Itomaki Pegs With Gentle Inward Pressure:</strong> Just like an oud or violin, press the peg firmly into the wooden pegbox while twisting up to pitch. If you hear a sharp crack or feel slipping, stop and seat the peg evenly instead of wrenching it.</li>
              <li><strong>Dial In Azuma-Sawari Last:</strong> Back off the sawari screw before tuning Ichi-no-ito so the microphone tracks the clean fundamental frequency. Once all three strings lock within ±3 cents, slowly tighten the sawari until the characteristic sympathetic buzz rings evenly across open-string and 2nd-string octaves.</li>
            </ol>
            <h3 class="text-sm font-bold text-slate-100 pt-2">Traditional Shamisen Genres &amp; Common Tuning Choices</h3>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-300">
                    <th class="py-2 pr-3">Shamisen Style</th>
                    <th class="py-2 pr-3">Neck Width</th>
                    <th class="py-2 pr-3">Most Common Mode</th>
                    <th class="py-2">Typical Hon Range</th>
                  </tr>
                </thead>
                <tbody class="text-slate-300">
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">Tsugaru Shamisen (津軽)</td><td class="py-1.5 pr-3">Futozao (Thick)</td><td class="py-1.5 pr-3 text-emerald-400">Niagari (C3-G3-C4 / D3-A3-D4)</td><td class="py-1.5">2-Hon to 4-Hon (heavy percussive bachi)</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">Nagauta (長唄 · Kabuki)</td><td class="py-1.5 pr-3">Hosozao (Thin)</td><td class="py-1.5 pr-3 text-emerald-400">Honchōshi &amp; Niagari</td><td class="py-1.5">4-Hon to 7-Hon (crisp theater projection)</td></tr>
                  <tr><td class="py-1.5 pr-3 font-semibold">Jiuta / Folk (地唄・民謡)</td><td class="py-1.5 pr-3">Chūzao (Medium)</td><td class="py-1.5 pr-3 text-emerald-400">Honchōshi &amp; Sansagari</td><td class="py-1.5">1-Hon to 5-Hon (warm vocal accompaniment)</td></tr>
                </tbody>
              </table>
            </div>
            <p class="text-xs leading-relaxed text-slate-300">
              Exploring other Asian plucked string instruments? Try our dedicated <a href="/pipa-tuner" class="text-emerald-400 underline">Online Pipa Tuner</a>, <a href="/guzheng-tuner" class="text-emerald-400 underline">21-String Guzheng Tuner</a>, and <a href="/erhu-tuner" class="text-emerald-400 underline">Online Erhu Tuner</a>.
            </p>
          </section>`,
  },
  {
    slug: 'dadgad-tuner',
    canonicalPath: '/dadgad-tuner',
    priority: '0.88',
    keyword: 'dadgad guitar tuner',
    title: 'DADGAD Guitar Tuner - Celtic Open Dsus4 | PluckBench Pro',
    description:
      'Tune your guitar to DADGAD (D2-A2-D3-G3-A3-D4) free online via microphone. Includes an interactive DADGAD capo shifter, Celtic chord shapes & gauge tips!',
    h1: 'DADGAD Guitar Tuner — Celtic & Fingerstyle Dsus4 Open Tuning (D2-A2-D3-G3-A3-D4)',
    instrumentName: '6-String Acoustic & Electric Guitar (DADGAD Open Tuning)',
    tuningSummary: 'DADGAD Modal Dsus4 (6th D2 · 5th A2 · 4th D3 · 3rd G3 · 2nd A3 · 1st D4)',
    freqRange: '73.42 Hz (D2 Low 6th) – 293.66 Hz (D4 High 1st)',
    timbreDesc: 'warm spruce-top acoustic dreadnought and OM fingerstyle steel-string reference tones',
    tuningRows: [
      ['6th String (Low E → D)', 'D2 (&minus;2 Semitones DOWN from E2)', '73.42 Hz', 'Deep Celtic Bass Drone (&minus;20.6% Tension)'],
      ['5th String (A → A)', 'A2 (Unchanged)', '110.00 Hz', 'Open Fifth Anchor'],
      ['4th String (D → D)', 'D3 (Unchanged)', '146.83 Hz', 'Octave Root Reinforcer'],
      ['3rd String (G → G)', 'G3 (Unchanged)', '196.00 Hz', 'Suspended 4th Color Tone'],
      ['2nd String (B → A)', 'A3 (&minus;2 Semitones DOWN from B3)', '220.00 Hz', 'Upper Fifth Drone (&minus;20.6% Tension)'],
      ['1st String (High E → D)', 'D4 (&minus;2 Semitones DOWN from E4)', '293.66 Hz', 'Double-Octave Root (&minus;20.6% Tension)'],
    ],
    faq: [
      {
        q: 'Which three strings do you tune down to get DADGAD from Standard E?',
        a: 'Drop only three strings each by one whole step (2 semitones): tune the 6th string down from E2 to D2 (73.42 Hz), the 2nd string down from B3 to A3 (220.00 Hz), and the 1st string down from E4 to D4 (293.66 Hz). Leave the 5th (A2), 4th (D3), and 3rd (G3) strings completely untouched.',
      },
      {
        q: 'Why is DADGAD called a modal tuning instead of major or minor?',
        a: 'Strumming all six open strings produces D-A-D-G-A-D (a Dsus4 chord) with no F# (major third) or F natural (minor third). Because the third is omitted, DADGAD works seamlessly in D major, D minor, D Dorian, and D Mixolydian Celtic reels and folk airs.',
      },
      {
        q: 'What acoustic string gauge sounds best in DADGAD tuning?',
        a: 'Because three strings are detuned a whole step, light .011 sets can feel loose on the 1st and 6th strings. Most Celtic fingerstyle players prefer .012–.053 Phosphor Bronze light sets or .013–.056 medium sets (or hybrid Bluegrass .012–.056) for crisp chime and zero fret buzz.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-emerald-800/60 bg-slate-900/70 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Interactive DADGAD Capo Key Transposer &amp; Acoustic Tension Calculator
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Pioneered by Davey Graham, Pierre Bensusan, and Jimmy Page (<em>Kashmir</em>, <em>Black Mountain Side</em>), <strong>DADGAD</strong> turns any acoustic guitar into a harp-like Celtic &amp; fingerstyle machine. Choose your capo fret and string gauge below to see the exact transposed open pitches, frequencies, and neck-tension change versus Standard E:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="dadCapoSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Capo Fret Position</label>
                <select id="dadCapoSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="0" selected>No Capo (Open DADGAD — Key of D)</option>
                  <option value="2">Capo 2 (EBEABE — Key of E)</option>
                  <option value="3">Capo 3 (FCFBBbF — Key of F)</option>
                  <option value="5">Capo 5 (GDGCDG — Key of G)</option>
                  <option value="7">Capo 7 (AEADEA — Key of A)</option>
                </select>
              </div>
              <div>
                <label for="dadGaugeSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Guitar String Gauge</label>
                <select id="dadGaugeSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="ac12" selected>Acoustic .012–.053 Light Phosphor Bronze</option>
                  <option value="ac13">Acoustic .013–.056 Medium (Celtic Stage Favorite)</option>
                  <option value="elec10">Electric .010–.046 Regular Light</option>
                </select>
              </div>
              <div>
                <label for="dadA4Input" class="block text-xs font-bold text-slate-300 mb-1.5">Reference Pitch A4 (Hz)</label>
                <input id="dadA4Input" type="number" value="440" min="430" max="448" step="1" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100" />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button type="button" id="dadCalcBtn" style="background:#047857 !important; color:#ffffff !important;" class="px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer">
                Calculate DADGAD Capo Notes &amp; Tension &rarr;
              </button>
              <div class="flex flex-wrap gap-2">
                <a href="https://bbux.me/b9xCEBDSZ" target="_blank" rel="sponsored noopener" style="display:inline-block; background:#047857 !important; color:#ffffff !important; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Browse Guitar Alternate Tuning &amp; Chord eBooks &rarr;</a>
                <a href="/drop-d-alternate-guitar-tuning-chart" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Alternate Guitar Tuning Chart &rarr;</a>
              </div>
            </div>
            <div id="dadCalcResult" class="p-4 rounded-xl bg-slate-950 border border-emerald-700/60 text-xs text-slate-200 leading-relaxed font-mono">
              Open DADGAD (No Capo @ A4=440 Hz): D2 (73.42 Hz) | A2 (110.00 Hz) | D3 (146.83 Hz) | G3 (196.00 Hz) | A3 (220.00 Hz) | D4 (293.66 Hz) — Acoustic .012–.053 Est. Neck Load: 145.6 lbs (&minus;10.1% vs Standard E; smooth fingerstyle tension).
            </div>
            <script>
            (function(){
              var NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
              var BASE = [38, 45, 50, 55, 57, 62]; // D2 A2 D3 G3 A3 D4
              var SETS = {
                ac12:   { label: 'Acoustic .012–.053', lbs: 145.6, note: '-10.1% vs Standard E; smooth fingerstyle tension' },
                ac13:   { label: 'Acoustic .013–.056', lbs: 168.4, note: 'Strong projection & zero rattle on dropped D2/D4 strings' },
                elec10: { label: 'Electric .010–.046', lbs: 93.2,  note: 'Very slinky; consider .011–.049 if staying in DADGAD' }
              };
              function initDad(){
                var cEl = document.getElementById('dadCapoSelect');
                var gEl = document.getElementById('dadGaugeSelect');
                var aEl = document.getElementById('dadA4Input');
                var bEl = document.getElementById('dadCalcBtn');
                var oEl = document.getElementById('dadCalcResult');
                function calc(){
                  if(!cEl || !gEl || !aEl || !oEl) return;
                  var capo = parseInt(cEl.value, 10) || 0;
                  var a4 = Math.max(415, Math.min(460, parseFloat(aEl.value) || 440));
                  var gs = SETS[gEl.value] || SETS.ac12;
                  var parts = BASE.map(function(m){
                    var nm = m + capo;
                    var name = NAMES[nm % 12] + (Math.floor(nm / 12) - 1);
                    var hz = a4 * Math.pow(2, (nm - 69) / 12);
                    return name + ' (' + hz.toFixed(2) + ' Hz)';
                  });
                  oEl.textContent = (capo === 0 ? 'Open DADGAD' : 'DADGAD + Capo ' + capo) + ' @ A4=' + a4 + ' Hz: ' + parts.join(' | ') + ' — ' + gs.label + ' Est. Neck Load: ' + gs.lbs + ' lbs (' + gs.note + ').';
                }
                if(bEl) bEl.addEventListener('click', calc);
                if(cEl) cEl.addEventListener('change', calc);
                if(gEl) gEl.addEventListener('change', calc);
                if(aEl) aEl.addEventListener('input', calc);
              }
              if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDad); else initDad();
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              6 Essential DADGAD Chord Voicings &amp; Tuning Stability Checklist
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Once our <strong>DADGAD guitar tuner</strong> locks your three detuned strings (D2, A3, D4), always approach each downward-tuned string slightly below pitch and tune <em>upward</em> into the green ±5¢ zone so tuning gear backlash never causes the string to slip flat mid-song. Then test these six signature Celtic chord shapes:
            </p>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-300">
                    <th class="py-2 pr-3">Chord Shape</th>
                    <th class="py-2 pr-3">Fret Tab (D-A-D-G-A-D)</th>
                    <th class="py-2 pr-3">Function in Key of D</th>
                    <th class="py-2">Playing Tip</th>
                  </tr>
                </thead>
                <tbody class="text-slate-300">
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">D5 / Dsus4</td><td class="py-1.5 pr-3 font-mono text-emerald-400">0-0-0-0-0-0</td><td class="py-1.5 pr-3">Open Modal Drone</td><td class="py-1.5">Let open D2/A2/D4 strings ring behind melody runs</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">D Major (Lush)</td><td class="py-1.5 pr-3 font-mono text-emerald-400">0-0-4-2-0-0</td><td class="py-1.5 pr-3">I Tonic (Major 3rd F#)</td><td class="py-1.5">Classic Pierre Bensusan resolution with open treble drone</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">Gadd9 / G6</td><td class="py-1.5 pr-3 font-mono text-emerald-400">5-5-0-0-0-0</td><td class="py-1.5 pr-3">IV Subdominant</td><td class="py-1.5">Rich bagpipe-style fourths; slide smoothly up to fret 7 for A</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">A7sus4</td><td class="py-1.5 pr-3 font-mono text-emerald-400">7-7-0-0-0-0</td><td class="py-1.5 pr-3">V Dominant</td><td class="py-1.5">Alternative compact grip: <code>x-0-2-0-0-0</code> for folk strumming</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-1.5 pr-3 font-semibold">Bm7add11</td><td class="py-1.5 pr-3 font-mono text-emerald-400">9-9-0-0-0-0</td><td class="py-1.5 pr-3">vi Relative Minor</td><td class="py-1.5">Low compact alternative: <code>x-2-0-2-0-0</code></td></tr>
                  <tr><td class="py-1.5 pr-3 font-semibold">Em7 / Em9</td><td class="py-1.5 pr-3 font-mono text-emerald-400">2-2-2-0-0-0</td><td class="py-1.5 pr-3">ii Passing Minor</td><td class="py-1.5">Easy one-finger mini-bar across the bottom three wound strings</td></tr>
                </tbody>
              </table>
            </div>
            <h3 class="text-sm font-bold text-slate-100 pt-2">4-Step DADGAD Transition &amp; Fingerstyle Setup Tips</h3>
            <ol class="list-decimal pl-5 space-y-2 text-xs text-slate-300 leading-relaxed">
              <li><strong>Detune in Reverse-Tension Order (6th, 1st, then 2nd):</strong> Lower the 6th string (E2 &rarr; D2) first, then the 1st string (E4 &rarr; D4), and finally the 2nd string (B3 &rarr; A3). Because dropping three strings reduces total pull on an acoustic soundboard by roughly 10%, re-check the unchanged 5th (A2), 4th (D3), and 3rd (G3) strings—they will typically rise 2 to 5 cents sharp as the neck relaxes.</li>
              <li><strong>Always Overshoot Slightly Flat and Pull Upward:</strong> Never stop tuning while turning a gear peg downward. Drop 10–15 cents below D2, A3, or D4 and wind smoothly upward into the green ±5¢ target so slack in the worm gear cannot slip loose during vigorous Irish strumming.</li>
              <li><strong>Pair DADGAD With a Partial Capo (Esus / Cut Capo):</strong> Many Celtic and worship acoustic arrangers leave their guitar in DADGAD and place a standard capo on fret 2 (Key of E) or fret 5 (Key of G) while keeping identical one-finger D-shape grips, avoiding barre-chord fatigue during long sets.</li>
              <li><strong>Match Pick Attack &amp; Thumb-Damping to Open Bass Drones:</strong> Because three open strings share the pitch class D (D2, D3, D4), ringing bass notes can cloud fast chord changes. Lightly rest the side of your picking-hand palm near the saddle when moving to G or Bm voicings for crisp studio separation.</li>
            </ol>
            <p class="text-xs leading-relaxed text-slate-300">
              Need exact per-string pound tension for a 25.4-inch Martin or 24.75-inch Gibson acoustic in DADGAD? Check our <a href="/guitar-string-gauge-tension-calculator" class="text-emerald-400 underline">Guitar String Gauge &amp; Tension Calculator</a>, compare tunings in the <a href="/drop-d-alternate-guitar-tuning-chart" class="text-emerald-400 underline">Alternate Guitar Tuning Chart</a>, or try our <a href="/facgce-tuner" class="text-emerald-400 underline">FACGCE Midwest Emo Tuner</a>.
            </p>
          </section>`,
  },
  {
    slug: 'drop-c-tuner',
    canonicalPath: '/drop-c-tuner',
    priority: '0.88',
    keyword: 'drop c guitar tuner',
    title: 'Drop C Guitar Tuner - C-G-C-F-A-D Metal | PluckBench Pro',
    description:
      'Tune your guitar to Drop C (C2-G2-C3-F3-A3-D4) free online via microphone. Includes a Drop C string gauge tension advisor, scale length chart & riff tips!',
    h1: 'Drop C Guitar Tuner — Heavy Metal & Rock C2-G2-C3-F3-A3-D4 Tuning & String Gauge Guide',
    instrumentName: '6-String Electric & Acoustic Guitar (Drop C Metal Tuning)',
    tuningSummary: 'Drop C Tuning (6th C2 · 5th G2 · 4th C3 · 3rd F3 · 2nd A3 · 1st D4)',
    freqRange: '65.41 Hz (C2 Low 6th) – 293.66 Hz (D4 High 1st)',
    timbreDesc: 'tight high-clarity electric guitar reference tones tuned for low-end sub-80 Hz tracking',
    tuningRows: [
      ['6th String (Low E → C)', 'C2 (&minus;4 Semitones DOWN from E2)', '65.41 Hz', 'Heavy Gauge Required (.054–.060) to Prevent Flop'],
      ['5th String (A → G)', 'G2 (&minus;2 Semitones DOWN from A2)', '98.00 Hz', 'Power Chord Fifth Interval (One-Finger Bar)'],
      ['4th String (D → C)', 'C3 (&minus;2 Semitones DOWN from D3)', '130.81 Hz', 'Power Chord Octave Root'],
      ['3rd String (G → F)', 'F3 (&minus;2 Semitones DOWN from G3)', '174.61 Hz', 'Use .020p or .022w for Crisp Palm Mutes'],
      ['2nd String (B → A)', 'A3 (&minus;2 Semitones DOWN from B3)', '220.00 Hz', 'Lead & Harmony Treble String'],
      ['1st String (High E → D)', 'D4 (&minus;2 Semitones DOWN from E4)', '293.66 Hz', 'Match .011–.012 Gauge for Clean Bends'],
    ],
    faq: [
      {
        q: 'What are the exact notes of Drop C guitar tuning?',
        a: 'From thickest (6th) to thinnest (1st) string, Drop C is C2 - G2 - C3 - F3 - A3 - D4 (65.41 Hz, 98.00 Hz, 130.81 Hz, 174.61 Hz, 220.00 Hz, 293.66 Hz). It is identical to D Standard with the 6th string dropped one additional whole step to C2.',
      },
      {
        q: 'What string gauge should I use for Drop C tuning?',
        a: 'On a 25.5-inch scale guitar (Ibanez, Fender, Jackson, ESP), .011–.054 or .011–.056 (skinny top, heavy bottom) delivers tight palm-muting without muddy pitch drift. On a shorter 24.75-inch scale guitar (Gibson Les Paul, Epiphone, SG), move up to .011–.056 or .012–.060 to maintain roughly 18–20 lbs of tension on the low C2 string.',
      },
      {
        q: 'Why does my low C2 string sound sharp right after picking in Drop C?',
        a: 'Detuning a thin .046 string down four semitones drops its tension below 11 lbs, causing extreme pick-attack pitch chirp (+25 to +40 cents) and fret buzz. Switch to a .054–.060 low string and pick gently near the neck pickup while letting our sustain-lock algorithm read the settled note.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-emerald-800/60 bg-slate-900/70 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Interactive Drop C String Gauge &amp; Scale-Length Tension Advisor
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Used by <em>System of a Down</em>, <em>Deftones</em>, <em>Killswitch Engage</em>, <em>Bullet for My Valentine</em>, and <em>Queens of the Stone Age</em>, <strong>Drop C</strong> (<code>C-G-C-F-A-D</code>) hits massive sub-70 Hz weight while keeping one-finger bar power chords on the bottom three strings. Because dropping the 6th string 4 semitones slashes tension by 37%, choose your guitar’s scale length and playing feel below for an instant gauge recommendation:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="dcScaleSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Guitar Scale Length</label>
                <select id="dcScaleSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="24.75">24.75" Short Scale (Gibson Les Paul / SG)</option>
                  <option value="25.0">25.0" Medium Scale (PRS Custom / SE)</option>
                  <option value="25.5" selected>25.5" Standard Scale (Ibanez / Fender / ESP)</option>
                  <option value="26.5">26.5" Extended / Baritone Scale</option>
                </select>
              </div>
              <div>
                <label for="dcFeelSelect" class="block text-xs font-bold text-slate-300 mb-1.5">Rhythm &amp; Pick Attack Feel</label>
                <select id="dcFeelSelect" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100">
                  <option value="light">Slinky / Lead Bends (~16 lbs Low C2)</option>
                  <option value="balanced" selected>Balanced Rock &amp; Metal (~18.5 lbs Low C2)</option>
                  <option value="tight">Tight Fast Chugging (~21 lbs Low C2)</option>
                </select>
              </div>
              <div>
                <label for="dcA4Input" class="block text-xs font-bold text-slate-300 mb-1.5">Reference Pitch A4 (Hz)</label>
                <input id="dcA4Input" type="number" value="440" min="430" max="448" step="1" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100" />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button type="button" id="dcCalcBtn" style="background:#047857 !important; color:#ffffff !important;" class="px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer">
                Calculate Drop C Gauge &amp; Target Hz &rarr;
              </button>
              <div class="flex flex-wrap gap-2">
                <a href="https://bbux.me/b9xCEBDSZ" target="_blank" rel="sponsored noopener" style="display:inline-block; background:#047857 !important; color:#ffffff !important; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Explore Guitar Scale &amp; Riff eBooks &rarr;</a>
                <a href="/guitar-string-gauge-tension-calculator" style="display:inline-block; background:#1e293b; color:#e2e8f0 !important; border:1px solid #334155; padding:9px 14px; border-radius:8px; font-weight:700; font-size:0.75rem; text-decoration:none !important;">Drop C String Gauge Tension Calc &rarr;</a>
              </div>
            </div>
            <div id="dcCalcResult" class="p-4 rounded-xl bg-slate-950 border border-emerald-700/60 text-xs text-slate-200 leading-relaxed font-mono">
              Drop C (25.5" Scale · Balanced @ A4=440 Hz): Recommended Gauge .011–.056 (Low C2 Tension ~18.6 lbs) — Targets: C2 (65.41 Hz) | G2 (98.00 Hz) | C3 (130.81 Hz) | F3 (174.61 Hz) | A3 (220.00 Hz) | D4 (293.66 Hz).
            </div>
            <script>
            (function(){
              var MIDIS = [36, 43, 48, 53, 57, 62];
              var LABELS = ['C2','G2','C3','F3','A3','D4'];
              var RECS = {
                '24.75_light':    { set: '.011–.054', lbs: '16.5 lbs', tip: 'Check nut slot width on 6th string' },
                '24.75_balanced': { set: '.011–.056 / .012–.056', lbs: '18.2 lbs', tip: 'Ideal Les Paul/SG Drop C hybrid' },
                '24.75_tight':    { set: '.012–.060', lbs: '20.8 lbs', tip: 'Zero pitch drift on heavy downpicking; widen 6th nut slot slightly' },
                '25.0_light':     { set: '.011–.052', lbs: '16.1 lbs', tip: 'Easy vibrato on PRS scale' },
                '25.0_balanced':  { set: '.011–.056', lbs: '18.3 lbs', tip: 'Balanced PRS Drop C setup' },
                '25.0_tight':     { set: '.012–.058', lbs: '20.4 lbs', tip: 'Firm bridge saddle tracking for fast metalcore' },
                '25.5_light':     { set: '.010–.052', lbs: '16.4 lbs', tip: 'Skinny Top Heavy Bottom — fast solo bends' },
                '25.5_balanced':  { set: '.011–.056', lbs: '18.6 lbs', tip: 'Gold-standard Ibanez/ESP Drop C gauge' },
                '25.5_tight':     { set: '.012–.060', lbs: '21.3 lbs', tip: 'Ultra-tight palm mutes with zero pick-attack sharpness' },
                '26.5_light':     { set: '.010–.050', lbs: '16.7 lbs', tip: 'Long scale adds natural snap without thick gauges' },
                '26.5_balanced':  { set: '.010–.052', lbs: '18.4 lbs', tip: 'Crisp overtones & laser-focused intonation' },
                '26.5_tight':     { set: '.011–.056', lbs: '20.7 lbs', tip: 'Studio-tight rhythmic articulation' }
              };
              function initDc(){
                var sEl = document.getElementById('dcScaleSelect');
                var fEl = document.getElementById('dcFeelSelect');
                var aEl = document.getElementById('dcA4Input');
                var bEl = document.getElementById('dcCalcBtn');
                var oEl = document.getElementById('dcCalcResult');
                function calc(){
                  if(!sEl || !fEl || !aEl || !oEl) return;
                  var sc = sEl.value;
                  var fl = fEl.value;
                  var a4 = Math.max(415, Math.min(460, parseFloat(aEl.value) || 440));
                  var r = RECS[sc + '_' + fl] || RECS['25.5_balanced'];
                  var parts = MIDIS.map(function(m, i){
                    var hz = a4 * Math.pow(2, (m - 69) / 12);
                    return LABELS[i] + ' (' + hz.toFixed(2) + ' Hz)';
                  });
                  var flLabel = fl === 'light' ? 'Light' : fl === 'tight' ? 'Tight' : 'Balanced';
                  oEl.textContent = 'Drop C (' + sc + '" Scale · ' + flLabel + ' @ A4=' + a4 + ' Hz): Recommended Gauge ' + r.set + ' (Low C2 ~' + r.lbs + ' — ' + r.tip + ') — Targets: ' + parts.join(' | ') + '.';
                }
                if(bEl) bEl.addEventListener('click', calc);
                if(sEl) sEl.addEventListener('change', calc);
                if(fEl) fEl.addEventListener('change', calc);
                if(aEl) aEl.addEventListener('input', calc);
              }
              if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDc); else initDc();
            })();
            </script>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Drop C Setup Checklist: Intonation, Nut Slots &amp; Low-Frequency Tracking Tips
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Switching a guitar from Standard E down to Drop C shifts total neck tension and lowers the 6th string fundamental to <code>65.41 Hz</code>—nearly half an octave lower than normal guitar midrange. Keep your riffs razor-tight and in-tune across the entire neck with these four setup checks:
            </p>
            <ol class="list-decimal pl-5 space-y-2 text-xs text-slate-300 leading-relaxed">
              <li><strong>Switch to the Neck Pickup &amp; Roll Tone Slightly Back While Tuning:</strong> High-output bridge humbuckers emphasize upper harmonics that can make low C2 needles jitter. Switching to the neck pickup with volume at 100% feeds a strong 65.41 Hz fundamental into your microphone or audio interface.</li>
              <li><strong>Check 12th-Fret Intonation After Upsizing to .056–.060:</strong> Thicker wound cores have higher flexural stiffness and typically require moving the 6th-string bridge saddle backward (away from the nut) by 1–2 mm so fretted chords at frets 5–12 stay in tune with open C2.</li>
              <li><strong>Inspect the 6th-String Nut Slot &amp; Floating Tremolo Springs:</strong> If you hear a sharp "ping" while turning the 6th peg, the .056+ string is binding in a factory .046 nut slot. Lubricate the slot with graphite powder (pencil lead) or have a tech widen it cleanly. On Floyd Rose or Strat floating bridges, rebalance the rear spring claw before final tuning.</li>
              <li><strong>Compare Drop C vs. C Standard vs. Drop D Before Recording:</strong> Drop C uses <code>C-G-C-F-A-D</code> (one-finger power chords on strings 6-5-4), whereas C Standard uses <code>C-F-A#-D#-G-C</code> (standard chord shapes shifted down two whole steps).</li>
            </ol>
            <p class="text-xs leading-relaxed text-slate-300">
              Want to model exact pound-by-pound tension across every single string gauge from .009 to .064? Open our <a href="/guitar-string-gauge-tension-calculator" class="text-emerald-400 underline">Guitar String Gauge &amp; Tension Calculator</a>, compare rock tunings on the <a href="/drop-d-alternate-guitar-tuning-chart" class="text-emerald-400 underline">Drop D &amp; Alternate Tuning Chart</a>, or dial in tempo-synced delay repeats with our <a href="/bpm-to-ms-delay-time-calculator" class="text-emerald-400 underline">BPM to ms Delay Calculator</a>.
            </p>
          </section>`,
  },
  {
    slug: 'vocal-range-test',
    canonicalPath: '/vocal-range-test',
    priority: '0.92',
    keyword: 'vocal range test',
    title: 'Vocal Range Test - Free Mic Voice Type Finder | PluckBench',
    description:
      'Test your vocal range online free with your microphone or piano. Find your lowest & highest notes, exact voice type (Bass to Soprano), and singer matches!',
    h1: 'Online Vocal Range Test — Free Microphone Singing Range, Voice Type & Live Pitch Monitor',
    instrumentName: 'Human Singing Voice (Bass to Soprano)',
    tuningSummary: '2-Step Microphone Vocal Range Test (C2–C6) + Live "What Note Am I Singing?" Pitch Detector',
    freqRange: '65.41 Hz (C2) – 1396.91 Hz (F6)',
    timbreDesc: 'Real-time Web Audio microphone pitch tracker with steady-hold filtering & 4-octave piano playback',
    tuningRows: [
      ['Bass (Male Low)', 'E2 – E4', '82.41 Hz – 329.63 Hz', '2.0 Octaves · Deep chest voice'],
      ['Baritone (Male Mid)', 'A2 – A4', '110.00 Hz – 440.00 Hz', '2.0 Octaves · Most common male voice'],
      ['Tenor (Male High)', 'C3 – C5', '130.81 Hz – 523.25 Hz', '2.0 Octaves · Bright lead pop & opera'],
      ['Alto / Contralto (Female Low)', 'F3 – F5', '174.61 Hz – 698.46 Hz', '2.0 Octaves · Warm, soulful lower range'],
      ['Mezzo-Soprano (Female Mid)', 'A3 – A5', '220.00 Hz – 880.00 Hz', '2.0 Octaves · Versatile belt & pop'],
      ['Soprano (Female High)', 'C4 – C6', '261.63 Hz – 1046.50 Hz', '2.0 Octaves · Clear head voice & highs'],
    ],
    faq: [
      {
        q: 'How does this free online vocal range test work with my microphone?',
        a: 'Our vocal range test runs 100% locally in your browser using Web Audio pitch detection calibrated to the human singing voice (65 Hz to 1400 Hz). Simply sing your lowest comfortable note for one second, then your highest comfortable note. Our steady-hold filter ignores coughs, breath noise, and vocal fry spikes, then highlights your exact span across a 4-octave interactive piano.',
      },
      {
        q: 'Can I take the vocal range test without a microphone?',
        a: 'Yes. Tap any key on the built-in 4-octave virtual piano (C2 to C6) to hear a concert-pitch reference tone, sing along to match your lowest and highest comfortable pitches, and lock both endpoints manually to get your voice type and famous singer comparison.',
      },
      {
        q: 'What is a normal vocal range in octaves for an untrained singer?',
        a: 'Most untrained singers comfortably span between 1.5 and 2.0 octaves (18 to 24 semitones) in full voice. With regular breath support and head-voice coordination, trained contemporary singers commonly reach 2.5 to 3.5 octaves.',
      },
      {
        q: 'How can I check what note I am singing right now?',
        a: 'Switch the top toggle to "What Note Am I Singing? (Live)" mode inside the vocal range test workbench. As you sing or hum, the detector displays your real-time musical note name, octave number, exact frequency in Hertz (Hz), cents sharp/flat deviation, and a scrolling pitch stability trace.',
      },
      {
        q: 'Should I include vocal fry or falsetto during a vocal range test?',
        a: 'For an accurate classical or choir voice type classification (Bass, Baritone, Tenor, Alto, Mezzo-Soprano, Soprano), sing only notes you can sustain clearly and comfortably without squeezing your throat or dropping into creaky vocal fry. Contemporary pop vocalists often test both modal chest/mix range and extended falsetto/head-voice range separately.',
      },
      {
        q: 'Is my singing audio recorded or uploaded during the vocal range test?',
        a: 'Never. All microphone signal processing happens locally in your device memory through the browser Web Audio API. Zero audio files leave your phone or computer.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              How to Get an Accurate Vocal Range Test Result in 60 Seconds
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Many online pitch meters produce wildly misleading results during a <strong>vocal range test</strong> because sudden consonant bursts, room echo, or unstable falsetto squeaks register as fake extreme notes. PluckBench eliminates those artifacts by requiring a clean 0.5-second sustained pitch lock before recording your lowest or highest boundary. Follow this three-step vocal coach protocol before testing:
            </p>
            <ol class="list-decimal pl-5 space-y-2 text-xs text-slate-300 leading-relaxed">
              <li><strong>Warm Up Gently for 2 Minutes:</strong> Never take a <strong>vocal range test</strong> first thing in the morning on a cold voice. Do gentle lip trills or light humming across comfortable middle notes (C3–C4 for lower voices, G3–G4 for higher voices) so your vocal folds adduct smoothly.</li>
              <li><strong>Sing Open Vowels ("Ahhh" or "Ohhh") at Conversational Volume:</strong> Keep your phone or laptop microphone 15–25 cm away in a quiet room. Avoid whispering (too weak to track fundamental Hz) or shouting (pushes pitch sharp and strains your upper passaggio).</li>
              <li><strong>Separate Comfortable Tessitura from Extreme Notes:</strong> Your true voice type (Fach) depends just as much on where your voice feels effortless and resonant (tessitura) as on your absolute top and bottom notes. Use our 4-octave piano keys after testing to audition your mid-range sweet spot.</li>
            </ol>
          </section>

          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Famous Singers Vocal Range Benchmarks (C2 to G6)
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              After completing your <strong>vocal range test</strong> above, compare your octave span against real-world studio and live benchmarks across classic pop, rock, soul, and country singers. Remember that iconic songwriting is driven by tone, phrasing, and pitch accuracy—not just total octaves:
            </p>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-400">
                    <th class="py-2 pr-3">Artist</th>
                    <th class="py-2 pr-3">Typical Recorded Range</th>
                    <th class="py-2 pr-3">Octave Span</th>
                    <th class="py-2">Primary Voice Type</th>
                  </tr>
                </thead>
                <tbody class="text-slate-300">
                  <tr class="border-b border-slate-800/70"><td class="py-2 pr-3 font-semibold">Johnny Cash</td><td class="py-2 pr-3 font-mono text-emerald-400">E2 – E4</td><td class="py-2 pr-3 font-mono">2.0 Oct</td><td class="py-2">Bass-Baritone</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-2 pr-3 font-semibold">Ed Sheeran</td><td class="py-2 pr-3 font-mono text-emerald-400">G2 – B4</td><td class="py-2 pr-3 font-mono">2.3 Oct</td><td class="py-2">Baritone-Tenor</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-2 pr-3 font-semibold">Bruno Mars</td><td class="py-2 pr-3 font-mono text-emerald-400">C3 – D5</td><td class="py-2 pr-3 font-mono">2.2 Oct</td><td class="py-2">Lyric Tenor</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-2 pr-3 font-semibold">Billie Eilish</td><td class="py-2 pr-3 font-mono text-emerald-400">D3 – E5</td><td class="py-2 pr-3 font-mono">2.2 Oct</td><td class="py-2">Alto / Mezzo</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-2 pr-3 font-semibold">Taylor Swift</td><td class="py-2 pr-3 font-mono text-emerald-400">D3 – F#5</td><td class="py-2 pr-3 font-mono">2.3 Oct</td><td class="py-2">Mezzo-Soprano</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-2 pr-3 font-semibold">Adele</td><td class="py-2 pr-3 font-mono text-emerald-400">C3 – B5</td><td class="py-2 pr-3 font-mono">2.9 Oct</td><td class="py-2">Mezzo-Soprano</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-2 pr-3 font-semibold">Whitney Houston</td><td class="py-2 pr-3 font-mono text-emerald-400">C3 – C6</td><td class="py-2 pr-3 font-mono">3.0 Oct</td><td class="py-2">Spinto Soprano / Mezzo</td></tr>
                  <tr class="border-b border-slate-800/70"><td class="py-2 pr-3 font-semibold">Freddie Mercury</td><td class="py-2 pr-3 font-mono text-emerald-400">F2 – F6</td><td class="py-2 pr-3 font-mono">4.0 Oct</td><td class="py-2">4-Octave Baritone</td></tr>
                </tbody>
              </table>
            </div>
            <p class="text-xs leading-relaxed text-slate-300">
              Want to train pitch accuracy and singing intervals right after your <strong>vocal range test</strong>? Practice hearing exact musical intervals with our <a href="/interval-ear-trainer-frequency-ratio-calculator" class="text-emerald-400 underline">Interval Ear Trainer &amp; Frequency Ratio Guide</a>, lock your practice tempo with the <a href="/online-metronome" class="text-emerald-400 underline">Online Metronome</a>, or measure rehearsal room loudness in our <a href="/decibel-meter" class="text-emerald-400 underline">Online Decibel Meter</a>.
            </p>
          </section>`,
  },
  {
    slug: 'classroom-noise-meter',
    canonicalPath: '/classroom-noise-meter',
    priority: '0.92',
    keyword: 'classroom noise meter',
    title: 'Classroom Noise Meter - Free Decibel Monitor | PluckBench',
    description:
      'Free online classroom noise meter with bouncy balls, live dB monitor, quiet streak stars & fullscreen smartboard mode. 100% browser-local & FERPA safe!',
    h1: 'Free Classroom Noise Meter — Visual Bouncy Balls Decibel Monitor & Quiet Streak Smartboard',
    instrumentName: 'K-12 Classrooms, Libraries & Music Rooms',
    tuningSummary: 'Visual Bouncy Balls · Traffic-Light dB Status · Quiet Streak Stars · Fullscreen Projector Mode',
    freqRange: '30 dB SPL (Quiet Library) – 100 dB SPL (Gym / Band Room)',
    timbreDesc: 'Real-time Web Audio microphone loudness analyzer with optional gentle two-note warning chime',
    tuningRows: [
      ['Silent Reading / Independent Testing', '40 – 52 dB', 'Green Focus Zone', 'Bouncy balls stay calm near floor'],
      ['Partner Whisper / Quiet Study', '52 – 60 dB', 'Green–Amber Border', 'Gentle bouncing without crossing limit'],
      ['Small Group Discussion / Centers', '60 – 68 dB', 'Yellow Inside Voices', 'Recommended default limit: 65 dB'],
      ['Art, STEM Labs & Indoor Recess', '68 – 76 dB', 'High Activity Preset', 'Set limit slider to 75–78 dB'],
      ['Too Loud / Voice-Strain Zone', '78+ dB', 'Red Alert + Bell Chime', 'Instant visual cue to quiet down'],
    ],
    faq: [
      {
        q: 'How does this free online classroom noise meter work on a projector or smartboard?',
        a: 'Click "Start Classroom Mic" and press the Smartboard Fullscreen button to display colorful bouncing balls, a live decibel (dB) meter, a traffic-light volume banner, and a Quiet Streak star reward timer. Students see instantly when classroom chatter gets too loud without the teacher having to shout.',
      },
      {
        q: 'Is this classroom noise meter FERPA and COPPA safe for schools?',
        a: 'Yes. All microphone loudness analysis runs 100% locally inside your classroom computer or Chromebook browser via the Web Audio API. Zero student voices or audio files are ever recorded, stored, or transmitted to any server, and no account or student login is required.',
      },
      {
        q: 'What decibel limit should teachers set for silent reading vs. group work?',
        a: 'Use the one-click presets: 52 dB for Silent Reading or quizzes, 65 dB for Small Group Work and collaborative stations, and 76 dB for hands-on art or STEM lab activities. You can also fine-tune the Mic Sensitivity slider to match Chromebook or laptop microphones.',
      },
      {
        q: 'How do Quiet Streak Stars motivate students to manage classroom volume?',
        a: 'Whenever the classroom stays below the teacher-selected dB limit for 30 consecutive seconds, the classroom noise meter automatically awards a Quiet Star. Many teachers set a goal of 5 or 10 stars during work time to earn extra reading minutes or class points.',
      },
      {
        q: 'Can I turn off the alert chime so it only uses visual feedback?',
        a: 'Yes. Click the "Chime On / Silent" toggle at the top of the classroom noise meter to mute the gentle two-note bell while keeping the bouncing balls, red border highlight, and live traffic-light status banner active.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              Why Visual Bouncy Balls Outperform Verbal Reminders in Real Classrooms
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              Research in classroom acoustics shows that elementary and middle-school teachers experience severe vocal fatigue when competing against background chatter above 65 dB. A visual <strong>classroom noise meter</strong> transfers self-monitoring directly to students: instead of interrupting instruction to shush the room, students glance at the smartboard, see the colorful bubbles or emojis leaping toward the red threshold line, and lower their voices naturally to protect their Quiet Streak star counter.
            </p>
            <ol class="list-decimal pl-5 space-y-2 text-xs text-slate-300 leading-relaxed">
              <li><strong>Pick Your Activity Preset First:</strong> Select <em>Silent Reading (52 dB)</em>, <em>Group Work (65 dB)</em>, or <em>Activity Time (76 dB)</em> before students begin working.</li>
              <li><strong>Calibrate Mic Sensitivity for Your Room:</strong> Laptops placed near an HVAC vent or projector fan read slightly higher baseline dB. Dial Mic Sensitivity down to 0.8×–1.0× until an empty quiet room rests comfortably in the green zone.</li>
              <li><strong>Switch Visual Themes for Different Grade Levels:</strong> Elementary students love <em>Happy Emojis</em> and <em>Space Stars</em>, while middle-school, high-school, and library study halls prefer the clean <em>Color Bubbles</em> mode alongside our precision <a href="/decibel-meter" class="text-emerald-400 underline">Online Decibel Meter</a>.</li>
            </ol>
            <p class="text-xs leading-relaxed text-slate-300">
              Teaching choir, band, or general music class? Switch straight to our <a href="/vocal-range-test" class="text-emerald-400 underline">Free Online Vocal Range Test</a>, <a href="/online-tone-generator" class="text-emerald-400 underline">Online Tone &amp; Frequency Generator</a>, <a href="/online-metronome" class="text-emerald-400 underline">Zero-Drift Online Metronome</a>, or <a href="/kalimba-tuner" class="text-emerald-400 underline">17-Key Kalimba &amp; Classroom Instrument Tuners</a>.
            </p>
          </section>`,
  },
  {
    slug: 'online-tone-generator',
    canonicalPath: '/online-tone-generator',
    priority: '0.93',
    keyword: 'online tone generator',
    title: 'Online Tone Generator - Free Frequency & Speaker Test',
    description:
      'Free online tone generator (20 Hz–20 kHz) with sine, square, triangle & sawtooth waves, L/R speaker test, bass sweep & hearing frequency check. No install!',
    h1: 'Online Tone Generator (20 Hz – 20 kHz) — Free Frequency, Speaker L/R & Hearing Test',
    instrumentName: 'Speakers, Headphones, Audio Calibration & Hearing Checks',
    tuningSummary: '20 Hz – 20,000 Hz · Sine / Triangle / Square / Sawtooth · L/R Stereo Balance · Auto Sweep · Age Hearing Check',
    freqRange: '20 Hz (Deep Sub-Bass) – 20,000 Hz (Upper Human Hearing Limit)',
    timbreDesc: 'Sample-accurate Web Audio API oscillator with zero-click gain envelope and automatic high-frequency hearing protection',
    tuningRows: [
      ['20 – 60 Hz (Sub-Bass)', '20 Hz – 60 Hz', '17.1 m – 5.7 m', 'Subwoofer extension, port chuffing & desk rattle check'],
      ['100 – 165 Hz (Upper Bass / Eject)', '100 Hz – 165 Hz', '3.4 m – 2.1 m', 'Woofer warmth & phone speaker diaphragm vibration check'],
      ['256 Hz – 440 Hz (Reference Pitch)', '432 Hz / 440 Hz', '79 cm – 78 cm', 'Concert A4 pitch calibration & vocal/instrument tuning'],
      ['1,000 Hz (1 kHz Studio Reference)', '1,000 Hz', '34.3 cm', 'Mixer gain staging, broadcast tone & L/R balance check'],
      ['4,000 – 8,000 Hz (Presence / Clarity)', '4 kHz – 8 kHz', '8.6 cm – 4.3 cm', 'Tweeter crossover test & speech intelligibility band'],
      ['12,000 – 17,400 Hz (High Treble)', '12 kHz – 17.4 kHz', '2.9 cm – 2.0 cm', 'Informational upper-frequency hearing check by age'],
    ],
    faq: [
      {
        q: 'How do I use this online tone generator to test left and right speakers or headphones?',
        a: 'Select a clean 440 Hz or 1,000 Hz sine wave, set Volume to a comfortable 25–35%, click Play Tone, and toggle between Left (L), Both, and Right (R) in the Speaker L/R Check panel. If audio comes from the opposite earcup or disappears completely on one channel, you have identified reversed stereo wiring, a balance setting offset, or a failing driver.',
      },
      {
        q: 'What is the difference between Sine, Triangle, Square, and Sawtooth waveforms?',
        a: 'A Sine wave contains only the pure fundamental frequency with zero overtones—making it the gold standard for speaker sweeps, room-mode checks, and hearing tests. Triangle adds soft odd harmonics for a gentle flute-like tone, Square produces strong odd harmonics useful for testing audio clipping or retro synth sound, and Sawtooth generates both odd and even harmonics for bright acoustic resonance tests.',
      },
      {
        q: 'How does the 20 Hz to 200 Hz bass sweep diagnose subwoofer or speaker rattle?',
        a: 'Press "20 → 200 Hz Bass Sweep" at moderate volume to glide smoothly across sub-bass and low-mid frequencies over 8 seconds. Whenever the tone excites a loose screw, vibrating desk shelf, or blown speaker surround, you will hear an audible buzz at one exact Hertz readout—allowing you to pause, dial in that exact Hz manually, and fix the physical rattle.',
      },
      {
        q: 'Is the hearing frequency test (8 kHz to 17.4 kHz) a medical audiogram?',
        a: 'No. The Hearing Frequency Test by Age is an informational audio self-check only. High-frequency audibility depends heavily on your headphone or laptop speaker roll-off, ambient room noise, and playback volume—many smartphone speakers drop sharply above 14–16 kHz. For clinical hearing concerns or tinnitus, always consult a licensed audiologist.',
      },
      {
        q: 'How does the built-in volume limiter protect my ears and speakers?',
        a: 'The online tone generator starts at a safe 30% level, applies a smooth 25-millisecond fade-in and fade-out to eliminate harsh audio pops, scales down loud Square/Sawtooth energy automatically, and gently attenuates output above 3.5 kHz where human ears are most sensitive.',
      },
    ],
    extraSectionsHtml: `
          <section class="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h2 class="text-lg font-bold text-slate-100">
              How Audio Engineers, Musicians &amp; Everyday Listeners Use a Browser Frequency Generator
            </h2>
            <p class="text-xs leading-relaxed text-slate-300">
              A reliable <strong>online tone generator</strong> is one of the fastest diagnostic tools in audio work. Instead of installing desktop test suites or hunting for compressed YouTube frequency videos that introduce MP3/AAC encoding artifacts, our Web Audio oscillator synthesizes mathematically pure 32-bit floating-point waves directly in your browser from <strong>20 Hz to 20,000 Hz</strong>. Because the frequency slider uses a logarithmic scale matching human pitch perception, you get fine 0.1 Hz control in the sub-bass (20–100 Hz) while still sweeping smoothly up to 20 kHz treble.
            </p>
            <ol class="list-decimal pl-5 space-y-2 text-xs text-slate-300 leading-relaxed">
              <li><strong>Subwoofer &amp; Room Mode Mapping:</strong> Run the <em>20 → 200 Hz Bass Sweep</em> while walking around your studio or living room. Notice where the loudness suddenly booms (standing-wave peak) or drops (acoustic null) so you can reposition speakers or bass traps accurately.</li>
              <li><strong>Headphone L/R Channel &amp; Driver Matching:</strong> Switch the <em>Speaker L/R Check</em> between Left, Both, and Right at 440 Hz and 4,000 Hz. Matched drivers should sound centered in Both mode with identical perceived brightness on each ear.</li>
              <li><strong>Musical Reference Pitch &amp; Ear Training:</strong> Click the <em>432 Hz</em>, <em>440 Hz</em>, or <em>528 Hz</em> quick presets—or compare exact cent offsets against our <a href="/432hz-vs-440hz-vs-442hz-pitch-frequency-calculator" class="text-emerald-400 underline">432 Hz vs 440 Hz Pitch Calculator</a>, <a href="/bass-tuner" class="text-emerald-400 underline">Online 4 &amp; 5-String Bass Tuner</a>, <a href="/online-metronome" class="text-emerald-400 underline">Zero-Drift Online Metronome</a>, and <a href="/guitar-chords" class="text-emerald-400 underline">Interactive Guitar &amp; Ukulele Chord Library</a>.</li>
            </ol>
            <p class="text-xs leading-relaxed text-slate-300">
              Need to check room noise floor while running speaker tests? Open our <a href="/decibel-meter" class="text-emerald-400 underline">Online Decibel Meter</a>, or explore your singing voice limits in the <a href="/vocal-range-test" class="text-emerald-400 underline">Free Online Vocal Range Test</a>.
            </p>
          </section>`,
  },
];

function countWords(text) {
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^\w\s'-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function countKeywordOccurrences(text, keyword) {
  const plain = text
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
  const target = keyword.toLowerCase();
  let pos = 0;
  let count = 0;
  while (true) {
    const idx = plain.indexOf(target, pos);
    if (idx === -1) break;
    count++;
    pos = idx + target.length;
  }
  return count;
}

function buildPreRenderedBodyHtml(page) {
  const kw = page.keyword;
  const kwCap = kw.replace(/\b\w/g, (c) => c.toUpperCase());

  const appLinksHtml = SEO_PAGES.map(
    (p) =>
      `<a href="${p.canonicalPath}" class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 hover:border-blue-500 hover:text-blue-700">${p.title.split(' - ')[0].split(' | ')[0]}</a>`
  ).join('\n              ');

  const calcLinksHtml = LIVE_CALCULATOR_PAGES.map(
    (c) =>
      `<a href="${c.canonicalPath}" class="px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-xs text-emerald-800 hover:border-emerald-500 hover:text-emerald-900">${c.shortLabel}</a>`
  ).join('\n              ');

  const tableRowsHtml = page.tuningRows
    .map(
      (r) => `
              <tr class="border-b border-slate-200">
                <td class="py-2 pr-3 font-semibold text-slate-900">${r[0]}</td>
                <td class="py-2 pr-3 font-mono text-blue-700 font-semibold">${r[1]}</td>
                <td class="py-2 pr-3 font-mono text-slate-700">${r[2]}</td>
                <td class="py-2 text-slate-600">${r[3]}</td>
              </tr>`
    )
    .join('');

  const faqHtml = page.faq
    .map(
      (item) => `
          <div class="p-4 rounded-xl border border-slate-200 bg-white space-y-1.5 shadow-sm">
            <h3 class="text-sm font-bold text-slate-900">${item.q}</h3>
            <p class="text-xs leading-relaxed text-slate-600">${item.a}</p>
          </div>`
    )
    .join('\n');

  const extraHtml = page.extraSectionsHtml || '';

  const rootHtml = `
      <div class="min-h-screen bg-slate-50 text-slate-900 font-sans">
        <header class="border-b border-slate-200 px-4 py-3 bg-white">
          <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <h1 class="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
              ${page.h1}
            </h1>
            <div class="text-xs text-blue-700 font-mono">
              A4 = 440 Hz · Web Audio DSP · Local Mic Processing
            </div>
          </div>
        </header>

        <div class="max-w-7xl mx-auto px-4 py-8 min-h-[78vh] flex items-center justify-center">
          <div class="w-full max-w-2xl p-8 rounded-3xl border border-slate-200 bg-white text-center space-y-4 shadow-sm">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono">
              Web Audio DSP Workbench Ready
            </div>
            <div class="text-2xl font-extrabold text-slate-900">PluckBench Pro</div>
            <div class="text-xs text-slate-600">${page.tuningSummary}</div>
          </div>
        </div>
      </div>`;

  const guideHtml = `
    <div id="seo-static-guide" class="lp-shell bg-[#f0f5fc] text-slate-900 font-sans border-t border-slate-200 transition-colors duration-300">
        <style>
          /* Light Mode (default): strict >= 4.5:1 WCAG AA contrast across all legacy and daylight blocks */
          html:not(.dark) #seo-static-guide {
            background-color: #f0f5fc !important;
            color: #0f172a !important;
            border-color: #cbd5e1 !important;
          }
          html:not(.dark) #seo-static-guide [class*="bg-slate-900"],
          html:not(.dark) #seo-static-guide [class*="bg-slate-950"] {
            background-color: #ffffff !important;
            border-color: #cbd5e1 !important;
            color: #0f172a !important;
          }
          html:not(.dark) #seo-static-guide [class*="bg-emerald-950"] {
            background-color: #ecfdf5 !important;
            border-color: #6ee7b7 !important;
            color: #064e3b !important;
          }
          html:not(.dark) #seo-static-guide [class*="text-slate-100"],
          html:not(.dark) #seo-static-guide [class*="text-slate-200"],
          html:not(.dark) #seo-static-guide [class*="text-slate-900"] {
            color: #0f172a !important;
          }
          html:not(.dark) #seo-static-guide [class*="text-slate-300"],
          html:not(.dark) #seo-static-guide [class*="text-slate-400"],
          html:not(.dark) #seo-static-guide [class*="text-slate-500"],
          html:not(.dark) #seo-static-guide [class*="text-slate-600"],
          html:not(.dark) #seo-static-guide [class*="text-slate-700"] {
            color: #334155 !important;
          }
          html:not(.dark) #seo-static-guide [class*="border-slate-800"],
          html:not(.dark) #seo-static-guide [class*="border-slate-700"] {
            border-color: #cbd5e1 !important;
          }
          html:not(.dark) #seo-static-guide [class*="border-emerald-800"],
          html:not(.dark) #seo-static-guide [class*="border-emerald-700"] {
            border-color: #6ee7b7 !important;
          }
          html:not(.dark) #seo-static-guide [class*="text-emerald-300"],
          html:not(.dark) #seo-static-guide [class*="text-emerald-400"],
          html:not(.dark) #seo-static-guide [class*="text-emerald-800"],
          html:not(.dark) #seo-static-guide [class*="text-emerald-900"] {
            color: #065f46 !important;
          }
          html:not(.dark) #seo-static-guide [class*="text-blue-700"] {
            color: #1d4ed8 !important;
          }
          html:not(.dark) #seo-static-guide input,
          html:not(.dark) #seo-static-guide select {
            background-color: #ffffff !important;
            color: #0f172a !important;
            border-color: #94a3b8 !important;
          }

          /* Dark Mode (html.dark): seamless full-page dark theme >= 4.5:1 WCAG AA contrast */
          html.dark #seo-static-guide {
            background-color: #070a0f !important;
            color: #f1f5f9 !important;
            border-color: #1e293b !important;
          }
          html.dark #seo-static-guide .bg-white,
          html.dark #seo-static-guide .bg-slate-50,
          html.dark #seo-static-guide [class*="bg-slate-900"],
          html.dark #seo-static-guide [class*="bg-slate-950"] {
            background-color: #0f172a !important;
            border-color: #334155 !important;
            color: #f1f5f9 !important;
          }
          html.dark #seo-static-guide .bg-emerald-50,
          html.dark #seo-static-guide [class*="bg-emerald-950"] {
            background-color: #064e3b !important;
            border-color: #047857 !important;
            color: #ecfdf5 !important;
          }
          html.dark #seo-static-guide [class*="text-slate-900"],
          html.dark #seo-static-guide [class*="text-slate-800"],
          html.dark #seo-static-guide [class*="text-slate-700"],
          html.dark #seo-static-guide [class*="text-slate-100"],
          html.dark #seo-static-guide [class*="text-slate-200"] {
            color: #f1f5f9 !important;
          }
          html.dark #seo-static-guide [class*="text-slate-600"],
          html.dark #seo-static-guide [class*="text-slate-500"],
          html.dark #seo-static-guide [class*="text-slate-400"],
          html.dark #seo-static-guide [class*="text-slate-300"] {
            color: #cbd5e1 !important;
          }
          html.dark #seo-static-guide [class*="border-slate-200"],
          html.dark #seo-static-guide [class*="border-slate-300"],
          html.dark #seo-static-guide [class*="border-slate-800"],
          html.dark #seo-static-guide [class*="border-slate-700"] {
            border-color: #334155 !important;
          }
          html.dark #seo-static-guide [class*="text-blue-700"] {
            color: #7dd3fc !important;
          }
          html.dark #seo-static-guide [class*="text-emerald-300"],
          html.dark #seo-static-guide [class*="text-emerald-400"],
          html.dark #seo-static-guide [class*="text-emerald-800"],
          html.dark #seo-static-guide [class*="text-emerald-900"] {
            color: #6ee7b7 !important;
          }
          html.dark #seo-static-guide input,
          html.dark #seo-static-guide select {
            background-color: #1e293b !important;
            color: #f8fafc !important;
            border-color: #475569 !important;
          }

          /* High-contrast CTA buttons in both themes (>= 5.4:1 white text) */
          #seo-static-guide .bg-emerald-600,
          #seo-static-guide a[style*="#047857"],
          #seo-static-guide button[style*="#047857"] {
            background-color: #047857 !important;
            color: #ffffff !important;
          }
          #seo-static-guide .bg-sky-600 {
            background-color: #0369a1 !important;
            color: #ffffff !important;
          }
          #seo-static-guide a[style*="color:#ffffff"],
          #seo-static-guide a[style*="color: #ffffff"],
          #seo-static-guide button[style*="color:#ffffff"],
          #seo-static-guide button[style*="color: #ffffff"] {
            color: #ffffff !important;
          }
        </style>
        <section aria-label="${page.instrumentName} Reference Guide" class="max-w-7xl mx-auto px-4 py-8 space-y-6">
          <div class="p-6 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-sm">
            <h2 class="text-lg font-bold text-slate-900">
              ${kwCap} — ${page.instrumentName} Calibration Reference
            </h2>
            <p class="text-sm leading-relaxed text-slate-600">
              ${page.description} Fundamental detection covers <strong>${page.freqRange}</strong> (${page.tuningSummary}) locally in your browser using ${page.timbreDesc}.
            </p>
            <div class="overflow-x-auto pt-2" data-freq-table="primary">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-300 text-slate-500">
                    <th class="py-2 pr-3 font-semibold">String / Range</th>
                    <th class="py-2 pr-3 font-semibold">Target Note &amp; Octave</th>
                    <th class="py-2 pr-3 font-semibold">Reference Frequency (Hz)</th>
                    <th class="py-2 font-semibold">Calibration Mode</th>
                  </tr>
                </thead>
                <tbody>${tableRowsHtml}
                </tbody>
              </table>
            </div>
          </div>${extraHtml}

          <div class="space-y-3" data-faq-section="primary">
            <h2 class="text-lg font-bold text-slate-900">
              ${page.instrumentName} Tuning FAQ
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              ${faqHtml}
            </div>
          </div>

          <div class="p-6 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-sm">
            <h2 class="text-base font-bold text-slate-900">
              All PluckBench Tuners &amp; Acoustic Calculators
            </h2>
            <nav aria-label="PluckBench Music Tools Navigation" class="flex flex-wrap gap-2">
              ${appLinksHtml}
              ${calcLinksHtml}
            </nav>
          </div>
        </section>
    </div>`;

  return { rootHtml, guideHtml, bodyHtml: rootHtml + '\n' + guideHtml };
}

function buildJsonLd(page) {
  const fullUrl = `${SITE_ORIGIN}${page.canonicalPath}`;
  const pageLastmod = getRouteLastmod(page.canonicalPath);
  return JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: page.h1,
          description: page.description,
          datePublished: '2026-10-26',
          dateModified: pageLastmod,
          mainEntityOfPage: fullUrl,
          author: {
            '@type': 'Organization',
            name: 'PluckBench Acoustic Engineering Desk',
            url: SITE_ORIGIN,
          },
          publisher: {
            '@type': 'Organization',
            name: 'PluckBench',
            url: SITE_ORIGIN,
          },
        },
        {
          '@type': ['WebApplication', 'SoftwareApplication'],
          name: page.title,
          url: fullUrl,
          description: page.description,
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'Web, iOS, Android, macOS, Windows',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          featureList: [
            'Three-Stage Sustain Pitch Lock Chromatic & Instrument Tuner',
            'Hardware-Style Bandpass Noise Reduction & Smart Noisy Room Alert',
            'Karplus-Strong Physical Modeling Guitar, Ukulele, Guzheng, Erhu & Violin Reference Tones',
            'Precision Visual Metronome with Tap BPM',
            'Interactive Guitar & Ukulele Chord Fingering Library',
            'Pitch Ear Trainer & Acoustic Decibel Meter',
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: page.faq.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    },
    null,
    2
  );
}

function injectPageSeo(templateHtml, page) {
  const fullUrl = `${SITE_ORIGIN}${page.canonicalPath}`;
  const { rootHtml, guideHtml, bodyHtml } = buildPreRenderedBodyHtml(page);
  const jsonLd = buildJsonLd(page);

  let html = templateHtml;

  // Replace <title> (callback-safe against $ backreferences)
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${page.title}</title>`);

  // Replace meta description
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    () => `<meta name="description" content="${page.description}" />`
  );

  // Replace canonical
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    () => `<link rel="canonical" href="${fullUrl}" />`
  );

  // Replace OpenGraph title, description, url
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    () => `<meta property="og:title" content="${page.title}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    () => `<meta property="og:description" content="${page.description}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    () => `<meta property="og:url" content="${fullUrl}" />`
  );

  // Replace JSON-LD script
  html = html.replace(
    /<script id="seo-json-ld" type="application\/ld\+json">[\s\S]*?<\/script>/,
    () => `<script id="seo-json-ld" type="application/ld+json">\n${jsonLd}\n    </script>`
  );

  // Inject pre-rendered shell inside <div id="root">...</div> and persistent SEO guide outside #root
  html = html.replace('<div id="root"></div>', () => `<div id="root">${rootHtml}\n    </div>\n${guideHtml}`);

  return { html, bodyHtml };
}

function generateSitemapXml() {
  const allEntries = [...SEO_PAGES, ...LIVE_CALCULATOR_PAGES];
  const urls = allEntries
    .map(
      (page) => `  <url>
    <loc>${SITE_ORIGIN}${page.canonicalPath}</loc>
    <lastmod>${getRouteLastmod(page.canonicalPath)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${page.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function main() {
  const distIndexPath = path.join(distDir, 'index.html');
  const cachedBasePath = path.join(distDir, '.base-index.html');
  if (!fs.existsSync(distIndexPath)) {
    throw new Error(`dist/index.html not found at ${distIndexPath}. Run vite build first.`);
  }

  const rawIndex = fs.readFileSync(distIndexPath, 'utf8');
  if (rawIndex.includes('<div id="root"></div>')) {
    fs.writeFileSync(cachedBasePath, rawIndex, 'utf8');
  }
  const baseTemplate = fs.existsSync(cachedBasePath)
    ? fs.readFileSync(cachedBasePath, 'utf8')
    : rawIndex;

  console.log('\n================================================================================');
  console.log('PluckBench GeFei SEO Static Pre-Renderer & Keyword Density Audit');
  console.log('================================================================================');

  for (const page of SEO_PAGES) {
    const { html, bodyHtml } = injectPageSeo(baseTemplate, page);
    const titleLen = page.title.length;
    const descLen = page.description.length;
    const totalWords = countWords(bodyHtml);
    const kwOccurrences = countKeywordOccurrences(bodyHtml, page.keyword);
    const kwWordLen = page.keyword.split(/\s+/).length;
    const densityPct = ((kwOccurrences * kwWordLen) / totalWords) * 100;

    // Validate GeFei TDH & content rules
    if (titleLen < 50 || titleLen > 60) {
      throw new Error(`[SEO Audit Failed] ${page.canonicalPath} Title length ${titleLen} out of 50-60 range: "${page.title}"`);
    }
    if (descLen < 150 || descLen > 160) {
      throw new Error(`[SEO Audit Failed] ${page.canonicalPath} Description length ${descLen} out of 150-160 range: "${page.description}"`);
    }
    if (totalWords < 400) {
      throw new Error(`[SEO Audit Failed] ${page.canonicalPath} Word count ${totalWords} < 400 words minimum`);
    }

    const outDir = page.slug ? path.join(distDir, page.slug) : distDir;
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');

    console.log(
      `✓ ${page.canonicalPath.padEnd(18)} | Keyword: "${page.keyword}" | Title: ${titleLen}c | Desc: ${descLen}c | Words: ${totalWords} | Density: ${densityPct.toFixed(2)}% (${kwOccurrences}x)`
    );
  }

  const sitemapXml = generateSitemapXml();
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  const totalUrls = SEO_PAGES.length + LIVE_CALCULATOR_PAGES.length;
  console.log('--------------------------------------------------------------------------------');
  console.log(`✓ Generated sitemap.xml with ${totalUrls} canonical URLs (${SEO_PAGES.length} core + ${LIVE_CALCULATOR_PAGES.length} calculator guides).`);
  console.log('================================================================================\n');
}

main();
