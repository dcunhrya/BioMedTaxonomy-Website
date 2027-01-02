// Generated from updated paper probing and weight-shift tables (n = 757, 35 groups, chance 44.8% -> 45%).
const BIOMEDCLIP_L2 = 67; // ViT baseline 67.2% (44.8% chance -> +22 pp lift)
const CHANCE_L2 = 45;

const PAIRS = [
  { id: 'medgemma2', short: 'MedGemma 2', tag: 'Frozen ViT (0°)', base: { name: 'Gemma 4 26B-A4B', enc: 64, img: 63, last: 66, open: 23, vg: 11 }, med: { name: 'MedGemma 2 26B-A4B', enc: 63, img: 64, last: 68, open: 18, vg: 10 } },
  { id: 'medgemma1', short: 'MedGemma 1', tag: 'MedSigLIP ViT',   base: { name: 'Gemma 3 27B', enc: 62, img: 60, last: 60, open: 12, vg: 0 }, med: { name: 'MedGemma 1 27B', enc: 69, img: 67, last: 66, open: 9, vg: 5 } },
  { id: 'medix30',   short: 'MediX-30B',  tag: 'MoE RL',          base: { name: 'Qwen3-VL-30B-A3B', enc: 66, img: 61, last: 64, open: 21, vg: 11 }, med: { name: 'MediX-R1-30B', enc: 67, img: 61, last: 58, open: 16, vg: 5 } },
  { id: 'lingshu32', short: 'Lingshu-32B',tag: 'Full-stack SFT',  base: { name: 'Qwen2.5-VL-32B', enc: 63, img: 58, last: 59, open: 11, vg: 2 }, med: { name: 'Lingshu-32B', enc: 63, img: 66, last: 67, open: 13, vg: 8 } },
  { id: 'medix8',    short: 'MediX-8B',   tag: 'Dense RL',        base: { name: 'Qwen3-VL-8B', enc: 65, img: 64, last: 64, open: 14, vg: 5 }, med: { name: 'MediX-R1-8B', enc: 65, img: 63, last: 64, open: 13, vg: 5 } },
  { id: 'octomed8',  short: 'OctoMed-8B', tag: 'Frozen ViT (0°)', base: { name: 'Qwen3-VL-8B', enc: 65, img: 64, last: 64, open: 14, vg: 5 }, med: { name: 'OctoMed-8B', enc: 65, img: 64, last: 64, open: 14, vg: 13 } },
  { id: 'octomed7',  short: 'OctoMed-7B', tag: 'Full-stack SFT',  base: { name: 'Qwen2.5-VL-7B', enc: 61, img: 62, last: 61, open: 8, vg: -1 }, med: { name: 'OctoMed-7B', enc: 68, img: 65, last: 67, open: 9, vg: 9 } },
  { id: 'qoq7',      short: 'QoQ-7B',     tag: 'Dense RL',        base: { name: 'Qwen2.5-VL-7B', enc: 61, img: 62, last: 61, open: 8, vg: -1 }, med: { name: 'QoQ-Med-VL-7B', enc: 62, img: 61, last: 60, open: 8, vg: 0 } },
];

// Figure 5: Parameter-weighted mean angular shift (degrees; exact 0 = frozen)
const WEIGHT_MATRIX = [
  { id: 'medgemma1', name: 'MedGemma 1 (27B)',  vals: [63.5, 89.8, 18.0, 17.1], frozen: [false, false, false, false] },
  { id: 'medgemma2', name: 'MedGemma 2 (26B)',  vals: [0,    0.15,  3.0,  7.0], frozen: [true,  false, false, false] },
  { id: 'lingshu32', name: 'Lingshu-32B (SFT)', vals: [2.7,   2.9,  1.1,  1.5], frozen: [false, false, false, false], sepAfter: true },
  { id: 'octomed7',  name: 'OctoMed-7B (SFT)',  vals: [16.0, 12.8, 16.7, 16.9], frozen: [false, false, false, false] },
  { id: 'octomed8',  name: 'OctoMed-8B (SFT)',  vals: [0,     1.5,  3.9,  3.3], frozen: [true,  false, false, false], sepAfter: true },
  { id: 'qoq7',      name: 'QoQ-Med-7B (RL)',   vals: [2.2,   1.2, 0.07, 0.07], frozen: [false, false, false, false] },
  { id: 'medix8',    name: 'MediX-R1-8B (RL)',  vals: [0.08, 0.12, 0.06, 0.02], frozen: [false, false, false, false] },
  { id: 'medix30',   name: 'MediX-R1-30B (RL)', vals: [0.6,   1.9,  1.3,  1.1], frozen: [false, false, false, false] },
];
