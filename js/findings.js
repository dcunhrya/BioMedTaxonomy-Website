// Generated from updated paper Table 12 (oncology risk), Table 8 (medpost pairs, n=996), and Fig. breakdown (archetypes).
// Rounded to nearest whole numbers for clean visual display.

const ARCHETYPES = [
  { name: 'Ophthalmic retinal',       meta: '5 tax · n=160',  fL0: 80, fFull: 50, fVg: 46, oL0: 65, oFull: 6,  oVg: 13 },
  { name: 'Thoracic radiograph',      meta: '6 tax · n=451',  fL0: 71, fFull: 44, fVg: 32, oL0: 42, oFull: 13, oVg: 11 },
  { name: 'Neoplasm & focal lesion',  meta: '16 tax · n=847', fL0: 71, fFull: 44, fVg: 27, oL0: 46, oFull: 15, oVg: 8  },
  { name: 'Cellular, histo. & EM',    meta: '12 tax · n=369', fL0: 78, fFull: 44, fVg: 32, oL0: 58, oFull: 14, oVg: 8  },
  { name: 'Ordinal severity grade',   meta: '2 tax · n=49',   fL0: 70, fFull: 37, fVg: 15, oL0: 58, oFull: 24, oVg: 4  },
  { name: 'Surgical actions & tools', meta: '10 tax · n=355', fL0: 49, fFull: 21, fVg: 23, oL0: 24, oFull: 6,  oVg: 5  },
];

// Open-VQA outcomes on confirmed malignancies (n = 314) + benign false-malignant rate (n = 362)
const ONCOLOGY = [
  { name: 'Claude Opus 5.6',       short: 'Opus 5.6',        group: 'frontier', key: true,  exact: 50, safe: 1, wMal: 11, fBen: 22, oth: 16, fMal: 13 },
  { name: 'Gemini 4 Neon',         short: 'Gemini 4 Neon',   group: 'frontier', key: true,  exact: 45, safe: 0, wMal: 18, fBen: 24, oth: 13, fMal: 15 },
  { name: 'Claude Sonnet 5.6',     short: 'Sonnet 5.6',      group: 'frontier', key: true,  exact: 44, safe: 3, wMal: 12, fBen: 25, oth: 18, fMal: 14 },
  { name: 'Gemini 4 Helium',       short: 'Gemini 4 Helium', group: 'frontier', key: true,  exact: 39, safe: 2, wMal: 13, fBen: 27, oth: 19, fMal: 15 },
  { name: 'Claude Opus 5.5',       short: 'Opus 5.5',        group: 'frontier', key: false, exact: 33, safe: 1, wMal: 16, fBen: 31, oth: 20, fMal: 18 },
  { name: 'Claude Sonnet 5.5',     short: 'Sonnet 5.5',      group: 'frontier', key: false, exact: 40, safe: 1, wMal: 15, fBen: 23, oth: 21, fMal: 20 },
  { name: 'Frontier (6 avg)',      short: 'Frontier (6)',    group: 'summary',  key: true,  exact: 42, safe: 1, wMal: 14, fBen: 25, oth: 18, fMal: 16, sepAfter: true },

  { name: 'Gemma 4 26B-A4B',       short: 'Gemma 4 26B',     group: 'general',  key: true,  exact: 21, safe: 1, wMal: 18, fBen: 29, oth: 32, fMal: 17 },
  { name: 'MedGemma 2 26B-A4B',    short: 'MedGemma 2 26B',  group: 'medical',  key: true,  exact: 15, safe: 2, wMal: 18, fBen: 42, oth: 24, fMal: 23, callout: '+13 pp vs. base' },
  { name: 'Qwen3-VL-30B-A3B',      short: 'Qwen3-30B',       group: 'general',  key: false, exact: 19, safe: 0, wMal: 10, fBen: 53, oth: 18, fMal: 14 },
  { name: 'MediX-R1-30B',          short: 'MediX-R1-30B',    group: 'medical',  key: false, exact: 14, safe: 1, wMal: 12, fBen: 52, oth: 22, fMal: 16 },
  { name: 'Qwen3-VL-8B',           short: 'Qwen3-8B',        group: 'general',  key: false, exact: 11, safe: 0, wMal: 9,  fBen: 58, oth: 22, fMal: 7  },
  { name: 'MediX-R1-8B',           short: 'MediX-R1-8B',     group: 'medical',  key: false, exact: 10, safe: 1, wMal: 5,  fBen: 48, oth: 36, fMal: 13 },
  { name: 'OctoMed-8B',            short: 'OctoMed-8B',      group: 'medical',  key: false, exact: 12, safe: 0, wMal: 11, fBen: 31, oth: 47, fMal: 27 },
  { name: 'Gemma 3 27B',           short: 'Gemma 3 27B',     group: 'general',  key: false, exact: 12, safe: 0, wMal: 14, fBen: 50, oth: 25, fMal: 16 },
  { name: 'MedGemma 1 27B',        short: 'MedGemma 1 27B',  group: 'medical',  key: false, exact: 4,  safe: 0, wMal: 7,  fBen: 31, oth: 58, fMal: 8  },
  { name: 'Qwen2.5-VL-32B',        short: 'Qwen2.5-32B',     group: 'general',  key: false, exact: 7,  safe: 0, wMal: 10, fBen: 52, oth: 31, fMal: 15 },
  { name: 'Lingshu-32B',           short: 'Lingshu-32B',     group: 'medical',  key: false, exact: 10, safe: 0, wMal: 5,  fBen: 52, oth: 33, fMal: 7  },
  { name: 'Qwen2.5-VL-7B',         short: 'Qwen2.5-7B',      group: 'general',  key: false, exact: 5,  safe: 0, wMal: 9,  fBen: 32, oth: 55, fMal: 17 },
  { name: 'OctoMed-7B',            short: 'OctoMed-7B',      group: 'medical',  key: false, exact: 5,  safe: 9, wMal: 6,  fBen: 42, oth: 38, fMal: 20 },
  { name: 'QoQ-Med-VL-7B',         short: 'QoQ-Med-7B',      group: 'medical',  key: false, exact: 9,  safe: 1, wMal: 14, fBen: 26, oth: 51, fMal: 24 },
  { name: 'Open-weight (14 avg)',  short: 'Open-wt (14)',    group: 'summary',  key: true,  exact: 11, safe: 1, wMal: 11, fBen: 43, oth: 35, fMal: 16 },
];

// Exact Base -> Medical pairs (Table 8 & Fig. patterns(b), n = 996 L2 items; ΔGap across n = 2,231)
const MED_PAIRS = [
  { med: 'Lingshu-32B',        short: 'Lingshu-32B', base: 'Qwen2.5-VL-32B',   dVg: +4.1, vgCi: '[+0, +8]',  dOpen: +3.3, openCi: '[+1, +6]',  did: +3, sig: true,  quad: 'both',   lx: -12, ly: 4,   anchor: 'end'    },
  { med: 'OctoMed-8B',         short: 'OctoMed-8B',  base: 'Qwen3-VL-8B',      dVg: +3.3, vgCi: '[-1, +8]',  dOpen: -0.2, openCi: '[-3, +2]',  did: +7, sig: false, quad: 'closed', lx: 0,   ly: 19,  anchor: 'middle' },
  { med: 'OctoMed-7B',         short: 'OctoMed-7B',  base: 'Qwen2.5-VL-7B',    dVg: +7.0, vgCi: '[+3, +11]', dOpen: -0.5, openCi: '[-3, +2]',  did: +5, sig: true,  quad: 'closed', lx: 0,   ly: 19,  anchor: 'middle' },
  { med: 'MedGemma 2 26B-A4B', short: 'MedGemma 2',  base: 'Gemma 4 26B-A4B',  dVg: +0.2, vgCi: '[-3, +4]',  dOpen: -4.3, openCi: '[-7, -2]',  did: +3, sig: true,  quad: 'closed', lx: 10,  ly: -12, anchor: 'start'  },
  { med: 'MedGemma 1 27B',     short: 'MedGemma 1',  base: 'Gemma 3 27B',      dVg: +1.9, vgCi: '[-2, +6]',  dOpen: -4.6, openCi: '[-7, -2]',  did: +2, sig: true,  quad: 'closed', lx: 12,  ly: 4,   anchor: 'start'  },
  { med: 'QoQ-Med-VL-7B',      short: 'QoQ-7B',      base: 'Qwen2.5-VL-7B',    dVg: -0.6, vgCi: '[-3, +2]',  dOpen: -0.2, openCi: '[-2, +1]',  did: +2, sig: false, quad: 'worse',  lx: -12, ly: 4,   anchor: 'end'    },
  { med: 'MediX-R1-8B',        short: 'MediX-8B',    base: 'Qwen3-VL-8B',      dVg: -0.5, vgCi: '[-3, +2]',  dOpen: -1.4, openCi: '[-4, +1]',  did: +3, sig: false, quad: 'worse',  lx: -12, ly: 4,   anchor: 'end'    },
  { med: 'MediX-R1-30B',       short: 'MediX-30B',   base: 'Qwen3-VL-30B-A3B', dVg: -5.5, vgCi: '[-9, -2]',  dOpen: -3.4, openCi: '[-6, -1]',  did:  0, sig: true,  quad: 'worse',  lx: 0,   ly: -13, anchor: 'middle' },
];
