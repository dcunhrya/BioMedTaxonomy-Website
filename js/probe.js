// Generated from the paper probing and native-decoding tables (Tables 9 & 10, Fig. 4 & 5).
const BIOMEDCLIP_L2 = 65.9; // ViT baseline (45.2% chance -> +20.7 pp lift)
const CHANCE_L2 = 45.2;

const PAIRS = [
  {
    id: 'medgemma2',
    recipe: 'Frozen ViT · SFT',
    story: 'Frozen ViT (0°): strong final-token signal (+22.6 pp) comes from Gemma 4’s backbone, yet free open L2 drops from 21.4% to 15.8%.',
    base: { name: 'Gemma 4 26B-A4B', enc: 63.3, img: 62.6, last: 65.9, open: 21.4, vg: 10.6 },
    med:  { name: 'MedGemma 2 26B-A4B', enc: 63.4, img: 63.3, last: 67.8, open: 15.8, vg: 9.9 },
  },
  {
    id: 'medgemma1',
    recipe: 'MedSigLIP swap',
    story: 'Swapping in MedSigLIP lifts ViT (+8.8 pp) and final-token (+4.8 pp) probes, yet open L2 drops (11.8% → 8.0%) via descriptive off-taxonomy phrasing.',
    base: { name: 'Gemma 3 27B', enc: 59.0, img: 57.8, last: 61.1, open: 11.8, vg: 0.9 },
    med:  { name: 'MedGemma 1 27B', enc: 67.8, img: 66.0, last: 65.9, open: 8.0, vg: 5.3 },
  },
  {
    id: 'medix30',
    recipe: 'MoE RL',
    story: 'MoE RL shifts all 96 experts uniformly, degrading final-token open probes (−6.6 pp vs. base, −8.0 pp from its own ViT) and cutting MCQ vision gain in half.',
    base: { name: 'Qwen3-VL-30B-A3B', enc: 64.4, img: 59.0, last: 63.8, open: 19.6, vg: 11.9 },
    med:  { name: 'MediX-R1-30B', enc: 65.2, img: 59.5, last: 57.2, open: 15.2, vg: 4.7 },
  },
  {
    id: 'lingshu32',
    recipe: 'Full-stack SFT',
    story: 'Full-stack SFT lifts LLM image-token (+9.6 pp) and final-token (+8.8 pp) probes alongside MCQ vision gain (+6.4 pp) — the only pair to significantly improve full-set open L2.',
    base: { name: 'Qwen2.5-VL-32B', enc: 63.2, img: 57.0, last: 57.9, open: 10.8, vg: 1.7 },
    med:  { name: 'Lingshu-32B', enc: 63.3, img: 66.6, last: 66.7, open: 10.7, vg: 8.1 },
  },
  {
    id: 'medix8',
    recipe: 'Dense RL',
    story: 'Dense 8B RL leaves LLM weights nearly unchanged (0.06° shift): probes stay flat while open L2 slips slightly (13.8% → 11.9%).',
    base: { name: 'Qwen3-VL-8B', enc: 62.9, img: 62.9, last: 63.7, open: 13.8, vg: 5.4 },
    med:  { name: 'MediX-R1-8B', enc: 63.8, img: 62.2, last: 62.0, open: 11.9, vg: 5.3 },
  },
  {
    id: 'octomed8',
    recipe: 'MCQ-heavy SFT',
    story: 'Freezes ViT (0°): doubles closed MCQ vision gain (+5.4 → +10.8 pp), while open L2 drops (13.8% → 11.1%) and relative format DiD shifts +6.81 pp toward MCQ.',
    base: { name: 'Qwen3-VL-8B', enc: 62.9, img: 62.9, last: 63.7, open: 13.8, vg: 5.4 },
    med:  { name: 'OctoMed-8B', enc: 62.9, img: 63.3, last: 62.5, open: 11.1, vg: 10.8 },
  },
  {
    id: 'octomed7',
    recipe: 'MCQ-heavy SFT',
    story: 'Lifts ViT (+5.1 pp), final-token (+4.3 pp), and MCQ vision gain (+5.7 pp), yet free open L2 still declines (7.4% → 6.2%).',
    base: { name: 'Qwen2.5-VL-7B', enc: 60.5, img: 62.0, last: 61.7, open: 7.4, vg: 0.2 },
    med:  { name: 'OctoMed-7B', enc: 65.6, img: 65.1, last: 66.0, open: 6.2, vg: 5.9 },
  },
  {
    id: 'qoq7',
    recipe: 'Dense RL',
    story: 'Dense 7B RL barely perturbs LLM weights (0.07° shift), leaving internal probes, MCQ vision gain (−0.1 pp), and open L2 (7.4%) unchanged.',
    base: { name: 'Qwen2.5-VL-7B', enc: 60.5, img: 62.0, last: 61.7, open: 7.4, vg: 0.2 },
    med:  { name: 'QoQ-Med-VL-7B', enc: 61.8, img: 61.1, last: 61.2, open: 7.4, vg: -0.1 },
  },
];

const NATIVE = [
  { name: 'Gemma 4 26B',    scale: 'large', free: 21.9, shuffled: 35.0, native: 55.1, probe: 63.8, rescue: 52.9, rev: 25.7 },
  { name: 'MedGemma 2 26B', scale: 'large', free: 15.9, shuffled: 36.4, native: 55.9, probe: 65.0, rescue: 56.0, rev: 24.2 },
  { name: 'Qwen3-VL-8B',    scale: 'small', free: 13.8, shuffled: 45.2, native: 51.0, probe: 60.0, rescue: 52.8, rev: 58.5 },
  { name: 'OctoMed-8B',     scale: 'small', free: 11.7, shuffled: 45.5, native: 46.0, probe: 59.6, rescue: 47.6, rev: 57.9 },
];
