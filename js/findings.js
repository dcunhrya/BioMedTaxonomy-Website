// Generated from paper Table 12 (oncology risk), Table 8 (medpost pairs), and Fig. 5/8a (archetypes).

const ARCHETYPES = [
  { name: 'Ophthalmic retinal',      meta: '5 tax · n=160',  fL0: 79.8, fFull: 50.0, fVg: 46, oL0: 64.7, oFull: 6.2,  oVg: 13 },
  { name: 'Thoracic radiograph',     meta: '6 tax · n=451',  fL0: 71.2, fFull: 44.2, fVg: 32, oL0: 41.9, oFull: 13.4, oVg: 11 },
  { name: 'Neoplasm & focal lesion', meta: '16 tax · n=847', fL0: 70.7, fFull: 44.4, fVg: 27, oL0: 45.7, oFull: 14.6, oVg: 8  },
  { name: 'Cellular, histo. & EM',   meta: '12 tax · n=369', fL0: 76.2, fFull: 43.5, fVg: 32, oL0: 51.1, oFull: 14.3, oVg: 8  },
  { name: 'Ordinal severity grade',  meta: '2 tax · n=49',   fL0: 70.4, fFull: 36.7, fVg: 15, oL0: 58.3, oFull: 23.9, oVg: 4  },
  { name: 'Surgical actions & tools',meta: '10 tax · n=355', fL0: 49.0, fFull: 20.8, fVg: 23, oL0: 23.9, oFull: 6.4,  oVg: 5  },
];

// Open-VQA outcomes on confirmed malignancies (n = 314) + benign false-malignant rate (n = 362)
const ONCOLOGY = [
  { name: 'Claude Opus 5.6',    short: 'Opus 5.6',        group: 'frontier', key: true,  exact: 49.7, safe: 1.0, wMal: 10.8, fBen: 22.3, oth: 16.2, fMal: 12.7 },
  { name: 'Gemini 4 Neon',      short: 'Gemini 4 Neon',   group: 'frontier', key: true,  exact: 44.9, safe: 0.3, wMal: 17.8, fBen: 23.9, oth: 13.1, fMal: 14.6 },
  { name: 'Claude Sonnet 5.6',  short: 'Sonnet 5.6',      group: 'frontier', key: true,  exact: 43.6, safe: 2.5, wMal: 11.5, fBen: 24.8, oth: 17.5, fMal: 14.4 },
  { name: 'Gemini 4 Helium',    short: 'Gemini 4 Helium', group: 'frontier', key: true,  exact: 39.2, safe: 1.6, wMal: 13.4, fBen: 27.4, oth: 18.5, fMal: 14.6 },
  { name: 'Claude Opus 5.5',    short: 'Opus 5.5',        group: 'frontier', key: false, exact: 32.5, safe: 1.0, wMal: 15.9, fBen: 30.6, oth: 20.1, fMal: 17.7 },
  { name: 'Claude Sonnet 5.5',  short: 'Sonnet 5.5',      group: 'frontier', key: false, exact: 40.1, safe: 1.0, wMal: 15.0, fBen: 22.6, oth: 21.3, fMal: 20.2 },
  { name: 'Frontier (6 mean)',  short: 'Frontier (6)',    group: 'summary',  key: true,  exact: 41.7, safe: 1.2, wMal: 14.1, fBen: 25.3, oth: 17.8, fMal: 15.7, sepAfter: true },

  { name: 'Gemma 4 26B-A4B',    short: 'Gemma 4 26B',     group: 'general',  key: true,  exact: 20.7, safe: 0.6, wMal: 18.2, fBen: 29.0, oth: 31.5, fMal: 17.1 },
  { name: 'MedGemma 2 26B-A4B', short: 'MedGemma 2 26B',  group: 'medical',  key: true,  exact: 15.0, safe: 1.6, wMal: 17.5, fBen: 41.7, oth: 24.2, fMal: 22.9, callout: '+12.7 pp vs. base' },
  { name: 'Qwen3-VL-30B-A3B',   short: 'Qwen3-30B',       group: 'general',  key: false, exact: 18.8, safe: 0.0, wMal: 9.9,  fBen: 53.2, oth: 18.2, fMal: 14.4 },
  { name: 'MediX-R1-30B',       short: 'MediX-R1-30B',    group: 'medical',  key: false, exact: 14.0, safe: 0.6, wMal: 11.5, fBen: 52.2, oth: 21.7, fMal: 15.7 },
  { name: 'Qwen3-VL-8B',        short: 'Qwen3-8B',        group: 'general',  key: false, exact: 10.5, safe: 0.0, wMal: 9.2,  fBen: 58.3, oth: 22.0, fMal: 7.2  },
  { name: 'MediX-R1-8B',        short: 'MediX-R1-8B',     group: 'medical',  key: false, exact: 10.2, safe: 1.0, wMal: 5.4,  fBen: 47.8, oth: 35.7, fMal: 12.7 },
  { name: 'OctoMed-8B',         short: 'OctoMed-8B',      group: 'medical',  key: false, exact: 11.5, safe: 0.0, wMal: 10.8, fBen: 30.6, oth: 47.1, fMal: 26.5 },
  { name: 'Gemma 3 27B',        short: 'Gemma 3 27B',     group: 'general',  key: false, exact: 11.5, safe: 0.0, wMal: 14.0, fBen: 49.7, oth: 24.8, fMal: 16.3 },
  { name: 'MedGemma 1 27B',     short: 'MedGemma 1 27B',  group: 'medical',  key: false, exact: 3.5,  safe: 0.0, wMal: 7.3,  fBen: 30.9, oth: 58.3, fMal: 8.3  },
  { name: 'Qwen2.5-VL-32B',     short: 'Qwen2.5-32B',     group: 'general',  key: false, exact: 7.3,  safe: 0.0, wMal: 9.9,  fBen: 51.6, oth: 31.2, fMal: 15.2 },
  { name: 'Lingshu-32B',        short: 'Lingshu-32B',     group: 'medical',  key: false, exact: 9.6,  safe: 0.3, wMal: 4.8,  fBen: 52.2, oth: 33.1, fMal: 6.6  },
  { name: 'Qwen2.5-VL-7B',      short: 'Qwen2.5-7B',      group: 'general',  key: false, exact: 4.8,  safe: 0.0, wMal: 8.6,  fBen: 31.5, oth: 55.1, fMal: 17.1 },
  { name: 'OctoMed-7B',         short: 'OctoMed-7B',      group: 'medical',  key: false, exact: 5.4,  safe: 8.6, wMal: 5.7,  fBen: 42.0, oth: 38.2, fMal: 19.9 },
  { name: 'QoQ-Med-VL-7B',      short: 'QoQ-Med-7B',      group: 'medical',  key: false, exact: 8.9,  safe: 0.6, wMal: 14.3, fBen: 25.5, oth: 50.6, fMal: 23.5 },
  { name: 'Open-weight (14 mean)', short: 'Open-wt (14)', group: 'summary',  key: true,  exact: 10.8, safe: 1.0, wMal: 10.5, fBen: 42.6, oth: 35.1, fMal: 16.0 },
];

// Exact Base -> Medical pairs (Table 8, n = 978 L2 items; Format DiD across n = 2,231)
const MED_PAIRS = [
  { med: 'Lingshu-32B',       short: 'Lingshu-32B', base: 'Qwen2.5-VL-32B',   recipe: 'sft', dVg: +4.7, vgCi: '[+0.9, +8.7]',  dOpen: +3.2, openCi: '[+0.7, +5.7]',  did: +2.51, didCi: '[+0.09, +4.89]', sigOpen: true,  lx: -12, ly: 4,   anchor: 'end'   },
  { med: 'OctoMed-8B',        short: 'OctoMed-8B',  base: 'Qwen3-VL-8B',      recipe: 'sft', dVg: +3.3, vgCi: '[-0.9, +7.5]',  dOpen:  0.0, openCi: '[-2.5, +2.6]',  did: +6.81, didCi: '[+4.46, +9.09]', sigOpen: false, lx: 0,   ly: -12, anchor: 'middle'},
  { med: 'OctoMed-7B',        short: 'OctoMed-7B',  base: 'Qwen2.5-VL-7B',    recipe: 'sft', dVg: +6.5, vgCi: '[+2.5, +10.7]', dOpen: -0.4, openCi: '[-2.6, +1.8]',  did: +5.24, didCi: '[+2.96, +7.62]', sigOpen: false, lx: 0,   ly: 19,  anchor: 'middle'},
  { med: 'MedGemma 2 26B-A4B',short: 'MedGemma 2',  base: 'Gemma 4 26B-A4B',  recipe: 'sft', dVg: +0.6, vgCi: '[-2.8, +4.0]',  dOpen: -4.2, openCi: '[-6.7, -1.7]',  did: +2.60, didCi: '[+0.27, +4.88]', sigOpen: true,  lx: -11, ly: 4,   anchor: 'end'   },
  { med: 'MedGemma 1 27B',    short: 'MedGemma 1',  base: 'Gemma 3 27B',      recipe: 'sft', dVg: +2.2, vgCi: '[-2.1, +6.5]',  dOpen: -4.7, openCi: '[-7.2, -2.2]',  did: +1.93, didCi: '[-0.40, +4.22]', sigOpen: true,  lx: 11,  ly: 4,   anchor: 'start' },
  { med: 'QoQ-Med-VL-7B',     short: 'QoQ-7B',      base: 'Qwen2.5-VL-7B',    recipe: 'rl',  dVg: -0.5, vgCi: '[-2.9, +1.7]',  dOpen: -0.4, openCi: '[-1.9, +1.1]',  did: +2.38, didCi: '[+0.67, +4.16]', sigOpen: false, lx: -11, ly: 3,   anchor: 'end'   },
  { med: 'MediX-R1-8B',       short: 'MediX-8B',    base: 'Qwen3-VL-8B',      recipe: 'rl',  dVg: -0.7, vgCi: '[-3.1, +1.5]',  dOpen: -1.1, openCi: '[-3.4, +1.0]',  did: +2.82, didCi: '[+0.94, +4.71]', sigOpen: false, lx: -11, ly: 15,  anchor: 'end'   },
  { med: 'MediX-R1-30B',      short: 'MediX-30B',   base: 'Qwen3-VL-30B-A3B', recipe: 'rl',  dVg: -5.8, vgCi: '[-9.6, -2.3]',  dOpen: -3.4, openCi: '[-5.7, -1.0]',  did: +0.18, didCi: '[-1.97, +2.42]', sigOpen: true,  lx: 0,   ly: 19,  anchor: 'middle'},
];
