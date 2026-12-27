// Generated from paper probing, native-decoding, and weight-shift tables (rounded to whole numbers).
const BIOMEDCLIP_L2 = 66; // ViT baseline (45% chance -> +21 pp lift)
const CHANCE_L2 = 45;

const PROBE_STAGES = [
  {
    id: 'vit',
    num: '1',
    title: 'ViT',
    vec: 'mean patch vector',
    readout: 'probe',
    metric: '+18 pp',
    detail: 'Mean patch features from the vision encoder average +18 pp over 45% chance with a 4-shot linear probe.',
  },
  {
    id: 'img',
    num: '2',
    title: 'LLM · Img',
    vec: 'mean img vector',
    readout: 'probe',
    metric: '+17 pp',
    detail: 'Visual tokens at the final LLM layer retain +17 pp average lift — the signal survives projection and attention.',
  },
  {
    id: 'last',
    num: '3',
    title: 'LLM · Last',
    vec: 'last-token vector',
    readout: 'probe',
    metric: '+18 pp',
    detail: 'Right before generation, the final open prompt token still carries +18 pp average fine-grained lift.',
  },
  {
    id: 'head',
    num: '4',
    title: 'LM Head',
    vec: 'normal output (no probe)',
    readout: 'zeroshot',
    metric: '12% open',
    detail: 'With no probe, free-form generation averages just 12% L2 accuracy (+6 pp MCQ vision gain) on the exact same 704 items.',
  },
];

const PAIRS = [
  {
    id: 'medgemma2',
    short: 'MedGemma 2',
    recipe: 'Frozen ViT',
    story: 'ViT frozen (0°): +23 pp at final token, yet open L2 drops 21% → 16%.',
    base: { name: 'Gemma 4 26B-A4B', enc: 63, img: 63, last: 66, open: 21, vg: 11 },
    med:  { name: 'MedGemma 2 26B-A4B', enc: 63, img: 63, last: 68, open: 16, vg: 10 },
  },
  {
    id: 'medgemma1',
    short: 'MedGemma 1',
    recipe: 'MedSigLIP',
    story: 'MedSigLIP lifts ViT (+9 pp) & final token (+5 pp), yet open L2 drops 12% → 8%.',
    base: { name: 'Gemma 3 27B', enc: 59, img: 58, last: 61, open: 12, vg: 1 },
    med:  { name: 'MedGemma 1 27B', enc: 68, img: 66, last: 66, open: 8, vg: 5 },
  },
  {
    id: 'medix30',
    short: 'MediX-30B',
    recipe: 'MoE RL',
    story: 'MoE RL drops final-token probe (−7 pp) and halves MCQ vision gain.',
    base: { name: 'Qwen3-VL-30B-A3B', enc: 64, img: 59, last: 64, open: 20, vg: 12 },
    med:  { name: 'MediX-R1-30B', enc: 65, img: 60, last: 57, open: 15, vg: 5 },
  },
  {
    id: 'lingshu32',
    short: 'Lingshu-32B',
    recipe: 'Full SFT',
    story: 'Full-stack SFT lifts LLM probes (+9 pp) & MCQ VG (+6 pp) — lone open L2 winner.',
    base: { name: 'Qwen2.5-VL-32B', enc: 63, img: 57, last: 58, open: 11, vg: 2 },
    med:  { name: 'Lingshu-32B', enc: 63, img: 67, last: 67, open: 11, vg: 8 },
  },
  {
    id: 'medix8',
    short: 'MediX-8B',
    recipe: 'Dense RL',
    story: 'Dense RL barely moves LLM (<1°): flat probes, open L2 slips 14% → 12%.',
    base: { name: 'Qwen3-VL-8B', enc: 63, img: 63, last: 64, open: 14, vg: 5 },
    med:  { name: 'MediX-R1-8B', enc: 64, img: 62, last: 62, open: 12, vg: 5 },
  },
  {
    id: 'octomed8',
    short: 'OctoMed-8B',
    recipe: 'MCQ SFT',
    story: 'Doubles MCQ VG (+5 → +11 pp) while open L2 falls 14% → 11%.',
    base: { name: 'Qwen3-VL-8B', enc: 63, img: 63, last: 64, open: 14, vg: 5 },
    med:  { name: 'OctoMed-8B', enc: 63, img: 63, last: 63, open: 11, vg: 11 },
  },
  {
    id: 'octomed7',
    short: 'OctoMed-7B',
    recipe: 'MCQ SFT',
    story: 'Lifts ViT (+5 pp) & MCQ VG (+6 pp), yet open L2 drops 7% → 6%.',
    base: { name: 'Qwen2.5-VL-7B', enc: 61, img: 62, last: 62, open: 7, vg: 0 },
    med:  { name: 'OctoMed-7B', enc: 66, img: 65, last: 66, open: 6, vg: 6 },
  },
  {
    id: 'qoq7',
    short: 'QoQ-7B',
    recipe: 'Dense RL',
    story: 'Dense RL barely moves LLM (<1°): probes, MCQ VG, and open L2 stay flat.',
    base: { name: 'Qwen2.5-VL-7B', enc: 61, img: 62, last: 62, open: 7, vg: 0 },
    med:  { name: 'QoQ-Med-VL-7B', enc: 62, img: 61, last: 61, open: 7, vg: 0 },
  },
];

const NATIVE = [
  { name: 'Gemma 4 26B',    scale: 'large', free: 22, shuffled: 35, native: 55, probe: 64, rescue: 53 },
  { name: 'MedGemma 2 26B', scale: 'large', free: 16, shuffled: 36, native: 56, probe: 65, rescue: 56 },
  { name: 'Qwen3-VL-8B',    scale: 'small', free: 14, shuffled: 45, native: 51, probe: 60, rescue: 53 },
  { name: 'OctoMed-8B',     scale: 'small', free: 12, shuffled: 46, native: 46, probe: 60, rescue: 48 },
];

// Figure 5: Parameter-weighted mean angular shift (degrees; exact 0 = frozen)
const WEIGHT_MATRIX = [
  { id: 'medgemma1', name: 'MedGemma 1 (27B)',  group: 'medgemma', vals: [63.5, 89.8, 18.0, 17.1], frozen: [false, false, false, false], note: 'Swaps ViT to MedSigLIP (64°) & re-trains projector (90°); open L2 drops −5 pp.' },
  { id: 'medgemma2', name: 'MedGemma 2 (26B)',  group: 'medgemma', vals: [0,    0.15,  3.0,  7.0], frozen: [true,  false, false, false], note: 'Freezes Gemma 4 ViT (0°), updates MoE LLM (3°) & head (7°); open L2 drops −4 pp.' },
  { id: 'lingshu32', name: 'Lingshu-32B (SFT)', group: 'sft',      vals: [2.7,   2.9,  1.1,  1.5], frozen: [false, false, false, false], note: 'Full-stack SFT updates every block modestly (1°–3°); only medical model with +3 pp open L2.', sepAfter: true },
  { id: 'octomed7',  name: 'OctoMed-7B (SFT)',  group: 'sft',      vals: [16.0, 12.8, 16.7, 16.9], frozen: [false, false, false, false], note: 'Large shifts across all blocks (13°–17°); boosts MCQ VG (+7 pp) but flat on open L2.' },
  { id: 'octomed8',  name: 'OctoMed-8B (SFT)',  group: 'sft',      vals: [0,     1.5,  3.9,  3.3], frozen: [true,  false, false, false], note: 'Freezes ViT (0°); shifts relative accuracy +7 pp toward MCQ, flat on open L2.', sepAfter: true },
  { id: 'qoq7',      name: 'QoQ-Med-7B (RL)',   group: 'rl',       vals: [2.2,   1.2, 0.07, 0.07], frozen: [false, false, false, false], note: 'Dense RL leaves LLM & head nearly untouched (<1°); open L2 and probes stay flat.' },
  { id: 'medix8',    name: 'MediX-R1-8B (RL)',  group: 'rl',       vals: [0.08, 0.12, 0.06, 0.02], frozen: [false, false, false, false], note: 'Dense 8B RL barely moves any block (<1° across the board); open L2 stays flat.' },
  { id: 'medix30',   name: 'MediX-R1-30B (RL)', group: 'rl',       vals: [0.6,   1.9,  1.3,  1.1], frozen: [false, false, false, false], note: 'MoE RL updates all 96 experts (1°–2°), degrading final-token open probes (−7 pp) & open L2 (−3 pp).' },
];
