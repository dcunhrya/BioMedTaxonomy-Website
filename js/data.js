// Generated from the updated paper result tables (Table 2 & Table 7: n=2,231 paths, 5,452 positions, 996 L2 items).
const MODELS = [
  {"name": "Claude Opus 5.6", "tier": "frontier", "l0": 73.2, "l1": 53.4, "l2": 48.5, "full": 46.6, "depth": 60.2, "stop": 3.2, "sib": 23.4, "wrongL0": 19.5, "off": 4.9, "hedged": 2.4, "mcq": 58.8, "falseBenign": 22.3},
  {"name": "Gemini 4 Neon", "tier": "frontier", "l0": 73.0, "l1": 51.8, "l2": 46.3, "full": 44.5, "depth": 58.8, "stop": 3.5, "sib": 25.1, "wrongL0": 18.6, "off": 7.4, "hedged": 1.0, "mcq": 56.3, "falseBenign": 23.9},
  {"name": "Claude Sonnet 5.6", "tier": "frontier", "l0": 71.6, "l1": 51.6, "l2": 47.1, "full": 44.1, "depth": 58.2, "stop": 2.7, "sib": 24.9, "wrongL0": 19.7, "off": 7.7, "hedged": 1.0, "mcq": 52.7, "falseBenign": 24.8},
  {"name": "Gemini 4 Helium", "tier": "frontier", "l0": 71.0, "l1": 49.5, "l2": 44.3, "full": 42.3, "depth": 56.5, "stop": 3.8, "sib": 24.7, "wrongL0": 20.1, "off": 8.6, "hedged": 0.5, "mcq": 53.6, "falseBenign": 27.4},
  {"name": "Claude Opus 5.5", "tier": "frontier", "l0": 64.2, "l1": 43.8, "l2": 35.0, "full": 36.3, "depth": 50.2, "stop": 2.1, "sib": 25.5, "wrongL0": 25.7, "off": 8.6, "hedged": 1.7, "mcq": 45.8, "falseBenign": 30.6},
  {"name": "Claude Sonnet 5.5", "tier": "frontier", "l0": 61.0, "l1": 38.6, "l2": 30.6, "full": 30.4, "depth": 45.6, "stop": 4.8, "sib": 25.6, "wrongL0": 28.6, "off": 6.2, "hedged": 4.4, "mcq": 40.6, "falseBenign": 22.6},
  {"name": "Gemma 4 26B-A4B", "tier": "general", "l0": 49.8, "l1": 27.4, "l2": 20.7, "full": 19.4, "depth": 33.8, "stop": 4.2, "sib": 25.4, "wrongL0": 29.2, "off": 17.1, "hedged": 4.7, "mcq": 30.1, "falseBenign": 29.0},
  {"name": "Qwen3-VL-30B-A3B", "tier": "general", "l0": 53.8, "l1": 25.1, "l2": 18.8, "full": 16.7, "depth": 34.2, "stop": 4.0, "sib": 32.7, "wrongL0": 36.8, "off": 9.6, "hedged": 0.2, "mcq": 23.6, "falseBenign": 53.2},
  {"name": "Qwen3-VL-8B", "tier": "general", "l0": 46.3, "l1": 20.9, "l2": 12.8, "full": 13.8, "depth": 28.7, "stop": 2.4, "sib": 29.0, "wrongL0": 41.0, "off": 13.6, "hedged": 0.2, "mcq": 19.0, "falseBenign": 58.3},
  {"name": "Gemma 3 27B", "tier": "general", "l0": 44.7, "l1": 22.4, "l2": 13.6, "full": 13.4, "depth": 28.4, "stop": 0.5, "sib": 30.7, "wrongL0": 39.9, "off": 14.0, "hedged": 1.5, "mcq": 18.6, "falseBenign": 49.7},
  {"name": "Qwen2.5-VL-32B", "tier": "general", "l0": 45.5, "l1": 20.0, "l2": 10.1, "full": 11.7, "depth": 27.5, "stop": 3.0, "sib": 30.1, "wrongL0": 39.0, "off": 16.1, "hedged": 0.2, "mcq": 17.9, "falseBenign": 51.6},
  {"name": "Qwen2.5-VL-7B", "tier": "general", "l0": 37.3, "l1": 14.6, "l2": 8.2, "full": 7.5, "depth": 21.1, "stop": 3.4, "sib": 25.3, "wrongL0": 38.6, "off": 24.9, "hedged": 0.2, "mcq": 16.3, "falseBenign": 31.5},
  {"name": "MedGemma 2 26B-A4B", "tier": "medical", "l0": 49.9, "l1": 24.5, "l2": 16.4, "full": 16.6, "depth": 32.1, "stop": 4.2, "sib": 28.4, "wrongL0": 34.2, "off": 14.2, "hedged": 2.4, "mcq": 29.9, "falseBenign": 41.7},
  {"name": "MediX-R1-30B", "tier": "medical", "l0": 55.0, "l1": 24.9, "l2": 15.4, "full": 15.5, "depth": 34.3, "stop": 6.6, "sib": 32.9, "wrongL0": 34.6, "off": 10.4, "hedged": 0.0, "mcq": 22.5, "falseBenign": 52.2},
  {"name": "Lingshu-32B", "tier": "medical", "l0": 44.7, "l1": 20.8, "l2": 13.5, "full": 13.9, "depth": 28.2, "stop": 3.5, "sib": 26.6, "wrongL0": 32.8, "off": 22.1, "hedged": 1.0, "mcq": 22.8, "falseBenign": 52.2},
  {"name": "MediX-R1-8B", "tier": "medical", "l0": 43.1, "l1": 18.2, "l2": 11.3, "full": 11.6, "depth": 25.6, "stop": 6.1, "sib": 24.5, "wrongL0": 41.2, "off": 15.9, "hedged": 0.7, "mcq": 19.5, "falseBenign": 47.8},
  {"name": "MedGemma 1 27B", "tier": "medical", "l0": 38.5, "l1": 16.7, "l2": 8.9, "full": 10.2, "depth": 23.4, "stop": 4.5, "sib": 23.4, "wrongL0": 29.5, "off": 31.5, "hedged": 0.9, "mcq": 17.3, "falseBenign": 30.9},
  {"name": "OctoMed-8B", "tier": "medical", "l0": 42.0, "l1": 17.1, "l2": 12.6, "full": 10.0, "depth": 25.4, "stop": 3.5, "sib": 28.7, "wrongL0": 36.8, "off": 20.0, "hedged": 1.0, "mcq": 21.8, "falseBenign": 30.6},
  {"name": "OctoMed-7B", "tier": "medical", "l0": 38.0, "l1": 14.0, "l2": 7.7, "full": 8.8, "depth": 22.2, "stop": 4.7, "sib": 23.9, "wrongL0": 32.0, "off": 30.1, "hedged": 0.5, "mcq": 22.9, "falseBenign": 42.0},
  {"name": "QoQ-Med-VL-7B", "tier": "medical", "l0": 35.9, "l1": 14.7, "l2": 8.0, "full": 7.2, "depth": 20.5, "stop": 2.5, "sib": 25.2, "wrongL0": 35.4, "off": 27.3, "hedged": 2.3, "mcq": 18.4, "falseBenign": 25.5}
];
