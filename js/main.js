// =========================================================================
// 1. UNIFIED LEADERBOARD + SIDE-BY-SIDE OUTCOME BARS
// =========================================================================
const OUTCOMES = [
  ['full', 'Exact match', '#1b4965', false],
  ['stop', 'Coarse ancestor', '#2d8a7b', false],
  ['sib', 'Wrong neighbor', '#d48024', false],
  ['wrongL0', 'Wrong at L0', '#b8433e', false],
  ['rest', 'Off-taxonomy / hedged', '#cbd5e1', true],
];
const COLUMNS = ['l0', 'l1', 'l2', 'full', 'mcq', 'falseBenign'];
let tier = 'all', sortKey = 'full', ascending = false, focusedOutcome = null;

function renderBoard() {
  const shown = MODELS.filter(m => tier === 'all' || m.tier === tier)
    .sort((a, b) => (ascending ? 1 : -1) * (a[sortKey] - b[sortKey]));

  const best = {};
  for (const k of COLUMNS) {
    best[k] = (k === 'falseBenign' ? Math.min : Math.max)(...shown.map(m => Math.round(m[k])));
  }

  const tbody = document.querySelector('#board tbody');
  tbody.innerHTML = shown.map(m => {
    const vals = { ...m, rest: +(m.off + m.hedged).toFixed(1) };
    const cells = COLUMNS.map(k => {
      const rounded = Math.round(m[k]);
      const cls = [
        k === 'full' ? 'col-full' : '',
        k === 'falseBenign' ? 'col-benign' : '',
        rounded === best[k] ? 'best' : '',
      ].filter(Boolean).join(' ');
      return `<td class="${cls}">${rounded}</td>`;
    }).join('');

    const bar = OUTCOMES.map(([key, label, color, isLight]) => {
      const v = vals[key];
      const cls = [
        'seg',
        isLight ? 'seg-light' : '',
        focusedOutcome === key ? 'is-focused' : '',
      ].filter(Boolean).join(' ');
      return `<div class="${cls}" data-outcome="${key}" tabindex="0" ` +
        `style="flex:${v} 0 0;background:${color}" ` +
        `data-tip="${m.name} · ${label}: ${Math.round(v)}%" ` +
        `aria-label="${m.name}, ${label} ${Math.round(v)}%">` +
        `${v >= 11 ? Math.round(v) : ''}</div>`;
    }).join('');

    return `<tr class="tier-${m.tier}">` +
      `<td><span class="dot ${m.tier}" title="${m.tier}"></span>${m.name}</td>` +
      cells +
      `<td class="col-outcome"><div class="bar${focusedOutcome ? ' has-focus' : ''}">${bar}</div></td>` +
      `</tr>`;
  }).join('');
}

document.querySelectorAll('[data-tier]').forEach(btn => btn.addEventListener('click', () => {
  tier = btn.dataset.tier;
  document.querySelectorAll('[data-tier]').forEach(b => b.setAttribute('aria-pressed', b === btn));
  renderBoard();
}));

document.querySelectorAll('th[data-key]').forEach(th => th.querySelector('button').addEventListener('click', () => {
  ascending = sortKey === th.dataset.key ? !ascending : th.dataset.low === 'true';
  sortKey = th.dataset.key;
  document.querySelectorAll('th[data-key]').forEach(h => h.removeAttribute('aria-sort'));
  th.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
  renderBoard();
}));

const legendEl = document.querySelector('#legend');
legendEl.innerHTML = OUTCOMES.map(([key, label, color]) =>
  `<li data-outcome="${key}"><i style="background:${color}"></i>${label}</li>`).join('');

function applyOutcomeFocus(key) {
  focusedOutcome = key;
  document.querySelectorAll('#board .bar').forEach(bar => {
    bar.classList.toggle('has-focus', Boolean(key));
    bar.querySelectorAll('.seg').forEach(seg => {
      seg.classList.toggle('is-focused', seg.dataset.outcome === key);
    });
  });
  legendEl.querySelectorAll('li').forEach(li => {
    li.style.opacity = !key || li.dataset.outcome === key ? '1' : '0.45';
  });
}
legendEl.addEventListener('mouseover', e => {
  const li = e.target.closest('li[data-outcome]');
  if (li) applyOutcomeFocus(li.dataset.outcome);
});
legendEl.addEventListener('mouseleave', () => applyOutcomeFocus(null));

const tip = document.querySelector('#tip');
const boardBody = document.querySelector('#board tbody');
function showTip(el, x, y) {
  tip.textContent = el.dataset.tip;
  tip.hidden = false;
  tip.style.left = Math.min(x + 12, innerWidth - tip.offsetWidth - 10) + 'px';
  tip.style.top = (y + 14) + 'px';
}
boardBody.addEventListener('mousemove', e => {
  const seg = e.target.closest('.seg[data-tip]');
  if (seg) showTip(seg, e.clientX, e.clientY); else tip.hidden = true;
});
boardBody.addEventListener('focusin', e => {
  const seg = e.target.closest('.seg[data-tip]');
  if (seg) {
    const r = seg.getBoundingClientRect();
    showTip(seg, r.left, r.bottom);
  }
});
boardBody.addEventListener('mouseleave', () => { tip.hidden = true; });
boardBody.addEventListener('focusout', () => { tip.hidden = true; });
addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });

// =========================================================================
// 2. INTERACTIVE LEFT-TO-RIGHT PULL FIGURE (3-PANEL FIGURE 1)
// =========================================================================
const ANSWERS = {
  neighbor: {
    tone: '#c2651a',
    tint: '#fdf4eb',
    model: 'Claude Opus 5.6',
    quote: '“Basophil (granulocyte)”',
    verdict: 'Wrong neighbor',
    sub: 'Correct parent, wrong subtype',
    levels: ['ok', 'ok', 'miss'],
    edges: ['gran', 'baso'],
    nodes: ['leuk', 'gran', 'baso'],
    landed: 'baso',
    predLbl: { show: true, text: 'Prediction', x: 277, y: 143 },
    gtText: 'Ground truth',
  },
  exact: {
    tone: '#146f64',
    tint: '#ebf6f3',
    model: 'Exact-match example',
    quote: '“Eosinophil”',
    verdict: 'Exact match',
    sub: 'Correct at every taxonomic level',
    levels: ['ok', 'ok', 'ok'],
    edges: ['gran', 'eos'],
    nodes: ['leuk', 'gran', 'eos'],
    landed: 'eos',
    predLbl: { show: false, text: '', x: 112, y: 143 },
    gtText: 'Ground truth · Match',
  },
  coarse: {
    tone: '#326592',
    tint: '#eef5fa',
    model: 'Coarse-stop example',
    quote: '“Granulocyte”',
    verdict: 'Coarse ancestor (L1)',
    sub: 'Valid L1 parent, stops before subtype',
    levels: ['ok', 'ok', 'stop'],
    edges: ['gran'],
    nodes: ['leuk', 'gran'],
    landed: 'gran',
    predLbl: { show: true, text: '← Prediction', x: 277, y: 75 },
    gtText: 'Ground truth',
  },
  wrong: {
    tone: '#b8433e',
    tint: '#fdf2f2',
    model: 'Wrong-L0 example',
    quote: '“Red blood cell”',
    verdict: 'Wrong at L0',
    sub: 'Misses coarse category at L0',
    levels: ['miss', 'miss', 'miss'],
    edges: ['rbc'],
    nodes: ['rbc'],
    landed: 'rbc',
    predLbl: { show: true, text: 'Prediction', x: 112, y: 10 },
    gtText: 'Ground truth',
  },
  coarseL0: {
    tone: '#326592',
    tint: '#eef5fa',
    model: 'Coarse-stop example',
    quote: '“Leukocyte”',
    verdict: 'Coarse ancestor (L0)',
    sub: 'Valid L0 class, stops before L1 & L2',
    levels: ['ok', 'stop', 'stop'],
    edges: [],
    nodes: ['leuk'],
    landed: 'leuk',
    predLbl: { show: true, text: 'Prediction', x: 197, y: 10 },
    gtText: 'Ground truth',
  },
  wrongPlat: {
    tone: '#b8433e',
    tint: '#fdf2f2',
    model: 'Wrong-L0 example',
    quote: '“Platelet”',
    verdict: 'Wrong at L0',
    sub: 'Misses coarse category at L0',
    levels: ['miss', 'miss', 'miss'],
    edges: ['plat'],
    nodes: ['plat'],
    landed: 'plat',
    predLbl: { show: true, text: 'Prediction', x: 277, y: 10 },
    gtText: 'Ground truth',
  },
  wrongL1: {
    tone: '#c2651a',
    tint: '#fdf4eb',
    model: 'Wrong-neighbor example',
    quote: '“Mononuclear”',
    verdict: 'Wrong neighbor (L1)',
    sub: 'Correct L0 class, wrong L1 lineage',
    levels: ['ok', 'miss', 'miss'],
    edges: ['mono'],
    nodes: ['leuk', 'mono'],
    landed: 'mono',
    predLbl: { show: true, text: 'Prediction', x: 89, y: 55 },
    gtText: 'Ground truth',
  },
  neut: {
    tone: '#c2651a',
    tint: '#fdf4eb',
    model: 'Wrong-neighbor example',
    quote: '“Neutrophil”',
    verdict: 'Wrong neighbor',
    sub: 'Correct parent, wrong subtype',
    levels: ['ok', 'ok', 'miss'],
    edges: ['gran', 'neut'],
    nodes: ['leuk', 'gran', 'neut'],
    landed: 'neut',
    predLbl: { show: true, text: 'Prediction', x: 197, y: 143 },
    gtText: 'Ground truth',
  },
};
const CYCLE_KEYS = ['neighbor', 'exact', 'coarse', 'wrong'];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pullShell = document.querySelector('#pull-figure');
const bead = document.querySelector('#tree-bead');
const playBtn = document.querySelector('#play');
const replayBtn = document.querySelector('#replay');
const ovqaModel = document.querySelector('#ovqa-model');
const ovqaAnswer = document.querySelector('#ovqa-answer');
const verdictTitle = document.querySelector('#verdict-title');
const verdictSub = document.querySelector('#verdict-sub');
const btGtLbl = document.querySelector('#bt-gt-lbl');
const btPredLbl = document.querySelector('#bt-pred-lbl');
const pf1 = document.querySelector('#pf-1');
const pf2 = document.querySelector('#pf-2');
const pf3 = document.querySelector('#pf-3');
const arr12 = document.querySelector('#arr-12');
const arr23 = document.querySelector('#arr-23');
const atlasBlood = document.querySelector('#atlas-blood');

let curKey = 'neighbor', rafId = 0, cycleTimer = 0, phaseTimers = [], revealTimers = [], playing = !reducedMotion, pullHoverPaused = false, hasRevealedOnce = false;

function clearRevealTimers() {
  revealTimers.forEach(t => clearTimeout(t));
  revealTimers = [];
}

function revealAllPanelsNow() {
  hasRevealedOnce = true;
  clearRevealTimers();
  pullShell.classList.remove('is-staging');
  [pf1, arr12, pf2, arr23, pf3].forEach(el => el.classList.add('is-shown'));
}

function updateLevelBadges(states) {
  const ys = [23.5, 67.5, 111.5];
  states.forEach((st, idx) => {
    const g = document.querySelector('#lvl-' + idx);
    if (!g) return;
    g.classList.toggle('st-miss', st === 'miss');
    g.classList.toggle('st-stop', st === 'stop');
    const path = g.querySelector('.bt-st-ico');
    const cy = ys[idx];
    if (st === 'ok') {
      path.setAttribute('d', `M36.3 ${cy + 0.1} L38.2 ${cy + 2} L41.9 ${cy - 2}`);
    } else if (st === 'miss') {
      path.setAttribute('d', `M36.7 ${cy - 2.3} L41.3 ${cy + 2.3} M41.3 ${cy - 2.3} L36.7 ${cy + 2.3}`);
    } else {
      path.setAttribute('d', `M36.2 ${cy} L41.8 ${cy}`);
    }
  });
}

function playStagedReveal() {
  hasRevealedOnce = true;
  clearRevealTimers();
  clearPhaseTimers();
  clearInterval(cycleTimer);

  if (reducedMotion) {
    revealAllPanelsNow();
    runPullFlow('neighbor', false);
    return;
  }

  pullShell.classList.add('is-staging');
  [pf1, arr12, pf2, arr23, pf3].forEach(el => el.classList.remove('is-shown', 'is-active', 'is-lit', 'is-pulsing'));

  // Step 1 (t = 0.12s): Panel 1 pops in
  revealTimers.push(setTimeout(() => {
    pf1.classList.add('is-shown', 'is-active');
  }, 120));

  // Step 2 (t = 1.15s): Arrow 1->2 and Panel 2 pop in
  revealTimers.push(setTimeout(() => {
    pf1.classList.remove('is-active');
    arr12.classList.add('is-shown');
    pulseArrow(arr12);
    pf2.classList.add('is-shown', 'is-active');
    atlasBlood.classList.add('is-pulsing');
  }, 1150));

  // Step 3 (t = 2.2s): Arrow 2->3 and Panel 3 pop in and trace Opus 5.6's answer
  revealTimers.push(setTimeout(() => {
    pf2.classList.remove('is-active');
    atlasBlood.classList.remove('is-pulsing');
    arr23.classList.add('is-shown');
    pf3.classList.add('is-shown');
    pullShell.classList.remove('is-staging');
    runPullFlow('neighbor', false);
    if (playing && !pullHoverPaused) setPlaying(true);
  }, 2200));
}

function clearPhaseTimers() {
  phaseTimers.forEach(t => clearTimeout(t));
  phaseTimers = [];
  cancelAnimationFrame(rafId);
}

function pulseArrow(el) {
  el.classList.remove('is-pulsing');
  void el.offsetWidth;
  el.classList.add('is-lit', 'is-pulsing');
}

function setActivePanel(num) {
  [1, 2, 3].forEach(i => {
    document.querySelector('#pf-' + i).classList.toggle('is-active', i === num);
  });
}

function buildRoute(answer) {
  const pts = [];
  const hits = [];
  if (answer.landed === 'rbc' || answer.landed === 'plat') {
    const edgeId = answer.landed;
    const e = document.querySelector('#e-' + edgeId);
    const len = e.getTotalLength();
    pts.push([197, 28], [answer.landed === 'rbc' ? 159 : 235, 28]);
    for (let i = 0; i <= 10; i++) {
      const p = e.getPointAtLength((len * i) / 10);
      pts.push([p.x, p.y]);
    }
    pts.push([answer.landed === 'rbc' ? 112 : 277, 28]);
    hits.push([pts.length - 1, answer.landed, edgeId]);
    return { pts, hits };
  }
  pts.push([197, 28]);
  hits.push([0, 'leuk', null]);
  answer.edges.forEach((edgeId, idx) => {
    const e = document.querySelector('#e-' + edgeId);
    const len = e.getTotalLength();
    for (let i = 0; i <= 22; i++) {
      const p = e.getPointAtLength((len * i) / 22);
      pts.push([p.x, p.y]);
    }
    hits.push([pts.length - 1, answer.nodes[idx + 1], edgeId]);
  });
  return { pts, hits };
}

function runPullFlow(key, fullSweep) {
  clearPhaseTimers();
  const ans = ANSWERS[key];
  if (!ans) return;
  curKey = key;

  pullShell.style.setProperty('--tone', ans.tone);
  pullShell.style.setProperty('--tone-tint', ans.tint);

  // Reset visuals
  document.querySelectorAll('.tn').forEach(n => n.classList.remove('in-path', 'is-landed'));
  document.querySelectorAll('.te-active').forEach(e => e.classList.remove('is-drawn'));
  [arr12, arr23].forEach(a => a.classList.remove('is-lit', 'is-pulsing'));
  atlasBlood.classList.remove('is-pulsing');
  bead.style.opacity = '0';

  document.querySelectorAll('.mode-chip').forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.answer === key);
  });
  ovqaModel.textContent = ans.model;
  ovqaAnswer.textContent = ans.quote;
  verdictTitle.textContent = ans.verdict;
  verdictSub.textContent = ans.sub;
  btGtLbl.textContent = ans.gtText;
  btPredLbl.textContent = ans.predLbl.text;
  btPredLbl.setAttribute('x', ans.predLbl.x);
  btPredLbl.setAttribute('y', ans.predLbl.y);
  btPredLbl.style.opacity = ans.predLbl.show ? '1' : '0';
  updateLevelBadges(ans.levels);

  if (reducedMotion) {
    [arr12, arr23].forEach(a => a.classList.add('is-lit'));
    ans.edges.forEach(id => document.querySelector('#e-' + id)?.classList.add('is-drawn'));
    ans.nodes.forEach(id => document.querySelector('#t-' + id)?.classList.add('in-path'));
    document.querySelector('#t-' + ans.landed)?.classList.add('is-landed');
    setActivePanel(0);
    return;
  }

  const startTree = () => {
    setActivePanel(3);
    if (!ans.edges.length) {
      ans.nodes.forEach(id => document.querySelector('#t-' + id)?.classList.add('in-path'));
      document.querySelector('#t-' + ans.landed)?.classList.add('is-landed');
      phaseTimers.push(setTimeout(() => setActivePanel(0), 320));
      return;
    }
    const { pts, hits } = buildRoute(ans);
    const dists = [0];
    for (let i = 1; i < pts.length; i++) {
      dists.push(dists[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    const total = dists.at(-1) || 1;
    const duration = 820;
    const t0 = performance.now();
    bead.style.opacity = '1';

    function step(now) {
      const progress = Math.min(1, (now - t0) / duration);
      const travelled = total * progress;
      let i = 1;
      while (i < pts.length - 1 && dists[i] < travelled) i++;
      const seg = Math.max(0, Math.min(1, (travelled - dists[i - 1]) / (dists[i] - dists[i - 1] || 1)));
      bead.setAttribute('cx', pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * seg);
      bead.setAttribute('cy', pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * seg);

      hits.forEach(([at, nodeId, edgeId]) => {
        if (travelled >= dists[at] * 0.7 && edgeId) {
          document.querySelector('#e-' + edgeId)?.classList.add('is-drawn');
        }
        if (travelled >= dists[at]) {
          const nodeEl = document.querySelector('#t-' + nodeId);
          nodeEl?.classList.add('in-path');
          if (nodeId === ans.landed) nodeEl?.classList.add('is-landed');
        }
      });

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        bead.style.opacity = '0';
        setActivePanel(0);
      }
    }
    rafId = requestAnimationFrame(step);
  };

  if (fullSweep) {
    setActivePanel(1);
    pulseArrow(arr12);
    phaseTimers.push(setTimeout(() => {
      setActivePanel(2);
      atlasBlood.classList.add('is-pulsing');
      pulseArrow(arr23);
    }, 260));
    phaseTimers.push(setTimeout(() => {
      atlasBlood.classList.remove('is-pulsing');
      startTree();
    }, 560));
  } else {
    arr12.classList.add('is-lit');
    pulseArrow(arr23);
    phaseTimers.push(setTimeout(startTree, 140));
  }
}

function setPlaying(val) {
  playing = val;
  clearInterval(cycleTimer);
  playBtn.textContent = playing ? 'Pause' : 'Play';
  if (playing) {
    cycleTimer = setInterval(() => {
      const idx = CYCLE_KEYS.indexOf(curKey);
      if (idx === CYCLE_KEYS.length - 1) {
        playStagedReveal();
      } else {
        runPullFlow(CYCLE_KEYS[(idx + 1) % CYCLE_KEYS.length], false);
      }
    }, 3400);
  }
}

playBtn.addEventListener('click', () => {
  const wasStaging = pullShell.classList.contains('is-staging');
  revealAllPanelsNow();
  if (wasStaging) runPullFlow(curKey, false);
  setPlaying(!playing);
});
replayBtn.addEventListener('click', () => {
  playing = !reducedMotion;
  playBtn.textContent = playing ? 'Pause' : 'Play';
  playStagedReveal();
});
document.querySelectorAll('.mode-chip[data-answer]').forEach(btn => {
  btn.addEventListener('click', () => {
    revealAllPanelsNow();
    setPlaying(false);
    runPullFlow(btn.dataset.answer, false);
  });
});
document.querySelectorAll('.tn[data-node]').forEach(node => {
  const activate = () => {
    revealAllPanelsNow();
    setPlaying(false);
    runPullFlow(node.dataset.node, false);
  };
  node.addEventListener('click', activate);
  node.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
  });
});

pullShell.addEventListener('mouseenter', () => {
  if (!playing) return;
  pullHoverPaused = true;
  clearInterval(cycleTimer);
});
pullShell.addEventListener('mouseleave', () => {
  if (pullHoverPaused && playing) {
    pullHoverPaused = false;
    if (!pullShell.classList.contains('is-staging')) setPlaying(true);
  }
});

// =========================================================================
// 2B. AUTO-ROTATING SINGLE-ROW EXAMPLES SHOWCASE
// =========================================================================
const caseDeck = document.querySelector('#case-deck');
const casePanes = [...document.querySelectorAll('.case-pane')];
const casePicks = [...document.querySelectorAll('.case-pick')];
const casePlayBtn = document.querySelector('#case-play');
let curCase = 0, caseTimer = 0, casePausedByUser = reducedMotion;

function updateCasePlayBtn() {
  if (casePlayBtn) casePlayBtn.textContent = casePausedByUser ? 'Play' : 'Pause';
}

function showCase(index) {
  curCase = index;
  casePanes.forEach((pane, i) => { pane.hidden = i !== index; });
  casePicks.forEach((btn, i) => {
    btn.setAttribute('aria-selected', i === index);
    const prog = btn.querySelector('.case-prog');
    if (prog) {
      prog.style.transition = 'none';
      prog.style.width = '0';
      if (i === index && !reducedMotion && !casePausedByUser) {
        void prog.offsetWidth;
        prog.style.transition = '';
        prog.style.width = '';
      } else if (i === index) {
        prog.style.width = '100%';
      }
    }
  });
}

function startCaseCycle() {
  clearInterval(caseTimer);
  updateCasePlayBtn();
  if (reducedMotion || casePausedByUser) return;
  caseDeck.classList.remove('is-paused');
  caseTimer = setInterval(() => showCase((curCase + 1) % casePanes.length), 6800);
}

casePlayBtn?.addEventListener('click', () => {
  casePausedByUser = !casePausedByUser;
  if (casePausedByUser) {
    clearInterval(caseTimer);
    caseDeck.classList.add('is-paused');
    showCase(curCase);
  } else {
    showCase(curCase);
    startCaseCycle();
  }
  updateCasePlayBtn();
});

casePicks.forEach(btn => {
  btn.addEventListener('click', () => {
    casePausedByUser = true;
    clearInterval(caseTimer);
    caseDeck.classList.add('is-paused');
    updateCasePlayBtn();
    showCase(Number(btn.dataset.pick));
  });
});
caseDeck.addEventListener('mouseenter', () => {
  clearInterval(caseTimer);
  caseDeck.classList.add('is-paused');
});
caseDeck.addEventListener('mouseleave', () => {
  if (!casePausedByUser) {
    showCase(curCase);
    startCaseCycle();
  }
});

// =========================================================================
// 3. INTERACTIVE FIG 4A SVG DIAGRAM + SYNCED PROBE GRAPH & WEIGHT MATRIX
// =========================================================================
const psBarProbe = document.querySelector('#ps-bar-probe');
const psBarZero = document.querySelector('#ps-bar-zero');
let activeProbeStage = 'vit';

function syncStageHighlight(id, showBelow) {
  document.querySelectorAll('#trace-chart .stage-hi').forEach(r => {
    r.classList.toggle('is-lit', showBelow && r.dataset.pstage === id);
  });
  document.querySelector('#said')?.classList.toggle('is-lit', showBelow && id === 'head');
}

function selectProbeStage(id, showBelow = false) {
  activeProbeStage = id;
  document.querySelectorAll('#probe-schem .svg-stage').forEach(el => {
    el.classList.toggle('is-active', el.dataset.stage === id);
  });
  document.querySelectorAll('#probe-schem .st-arrow').forEach(el => {
    el.classList.toggle('is-active', el.dataset.arrow === id);
  });
  const isHead = id === 'head';
  psBarProbe.setAttribute('stroke-width', isHead ? '1.2' : '2.2');
  psBarZero.setAttribute('stroke-width', isHead ? '2.4' : '1.4');
  syncStageHighlight(id, showBelow);
}
document.querySelectorAll('#probe-schem .svg-stage').forEach(el => {
  const act = () => selectProbeStage(el.dataset.stage, true);
  el.addEventListener('click', act);
  el.addEventListener('mouseenter', act);
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); }
  });
});
document.querySelector('#probe-schem').addEventListener('mouseleave', () => {
  syncStageHighlight(activeProbeStage, false);
});

const BASE_COLOR = '#3b82b6';
const MED_COLOR = '#d48024';
const makeLegend = items => items.map(([label, color]) => `<li><i style="background:${color}"></i>${label}</li>`).join('');
let activePairIdx = 0;

function showPair(index) {
  activePairIdx = index;
  const pair = PAIRS[index];
  const { base, med } = pair;
  const series = [[base, BASE_COLOR], [med, MED_COLOR]];

  const regimeEl = document.querySelector('#pair-regime');
  if (regimeEl) regimeEl.textContent = `L2, n = 757 · ${pair.tag}`;

  const xs = [76, 184, 292, 400];
  const y = v => 204 - ((v + 2) / 28) * 184; // domain [-2, +26] pp
  const clipLift = BIOMEDCLIP_L2 - CHANCE_L2; // +22 pp

  const stageIds = ['vit', 'img', 'last', 'head'];
  let svg = '<svg viewBox="0 0 554 248" role="img" aria-label="4-shot linear probe lift over chance versus zero-shot Closed VQA vision gain">';
  // Shaded right zone for Stage 4 (Zero-shot Closed VQA VG) matching Figure 4b
  svg += `<rect x="348" y="14" width="96" height="196" rx="4" fill="#f1f5f9"/>`;
  svg += `<line x1="348" x2="348" y1="14" y2="210" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="4 3"/>`;

  xs.forEach((xPos, i) => {
    svg += `<rect class="stage-hi" data-pstage="${stageIds[i]}" x="${xPos - 28}" y="14" width="56" height="196" rx="8"/>`;
  });

  // Gridlines (0, +5, +10, +15, +20, +25)
  for (const v of [0, 5, 10, 15, 20, 25]) {
    svg += `<line x1="44" x2="444" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${v === 0 ? '#94a3b8' : '#e2e8f0'}" ${v === 0 ? 'stroke-width="1.2"' : ''}/>`;
    if (v % 5 === 0) {
      svg += `<text x="37" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${v === 0 ? '0' : '+' + v}</text>`;
    }
  }
  svg += `<text x="12" y="114" text-anchor="middle" font-size="10.5" fill="#475569" transform="rotate(-90 12 114)">L2 visual lift (pp)</text>`;
  svg += `<text x="452" y="${(y(0) + 4).toFixed(1)}" text-anchor="start" font-size="10.5">chance (45%)</text>`;
  svg += `<line x1="44" x2="444" y1="${y(clipLift).toFixed(1)}" y2="${y(clipLift).toFixed(1)}" stroke="#64748b" stroke-width="1.5" stroke-dasharray="3 4"/>` +
    `<text x="452" y="${(y(clipLift) - 1).toFixed(1)}" text-anchor="start" font-size="10.5" font-weight="600">BiomedCLIP</text>` +
    `<text x="452" y="${(y(clipLift) + 12).toFixed(1)}" text-anchor="start" font-size="10">ViT (+${Math.round(clipLift)} pp)</text>`;

  ['1. ViT', '2. Img', '3. Last', '4. Closed'].forEach((label, i) => {
    svg += `<text x="${xs[i]}" y="232" text-anchor="middle" font-weight="${i === 3 ? '700' : '500'}">${label}</text>`;
  });

  series.forEach(([m, color], s) => {
    const vals = [m.enc - CHANCE_L2, m.img - CHANCE_L2, m.last - CHANCE_L2, m.vg];
    const other = series[1 - s][0];
    const otherVals = [other.enc - CHANCE_L2, other.img - CHANCE_L2, other.last - CHANCE_L2, other.vg];

    // Solid line across internal probes 1 -> 2 -> 3
    svg += `<polyline fill="none" stroke="${color}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" ` +
      `points="${vals.slice(0, 3).map((v, i) => `${xs[i]},${y(v).toFixed(1)}`).join(' ')}"/>`;
    // Dashed cliff drop from 3. Last -> 4. Closed VQA VG
    svg += `<line x1="${xs[2]}" y1="${y(vals[2]).toFixed(1)}" x2="${xs[3]}" y2="${y(vals[3]).toFixed(1)}" ` +
      `stroke="${color}" stroke-width="2.3" stroke-dasharray="5 3.5" stroke-linecap="round"/>`;

    vals.forEach((v, i) => {
      const diff = v - otherVals[i];
      const above = diff > 0 || (diff === 0 && s === 1);
      const dy = Math.abs(diff) < 1.8 ? (above ? -13 : 20) : (above ? -11 : 19);
      const cx = xs[i], cy = y(v);
      // Square for General base (s=0), Diamond for Medical post-trained (s=1), matching Fig 4b
      if (s === 0) {
        svg += `<rect x="${(cx - 4.8).toFixed(1)}" y="${(cy - 4.8).toFixed(1)}" width="9.6" height="9.6" rx="1.4" fill="${color}" stroke="#fff" stroke-width="1.6"/>`;
      } else {
        svg += `<polygon points="${cx.toFixed(1)},${(cy - 6.4).toFixed(1)} ${(cx + 6.4).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${(cy + 6.4).toFixed(1)} ${(cx - 6.4).toFixed(1)},${cy.toFixed(1)}" fill="${color}" stroke="#fff" stroke-width="1.6"/>`;
      }
      const lbl = v > 0 ? `+${Math.round(v)}` : `${Math.round(v)}`;
      svg += `<text class="val" x="${cx}" y="${(cy + dy).toFixed(1)}" text-anchor="middle">${lbl}</text>`;
    });
  });

  document.querySelector('#trace-chart').innerHTML = svg + '</svg>';
  document.querySelector('#trace-legend').innerHTML = makeLegend([[`${base.name} (base)`, BASE_COLOR], [`${med.name} (medical)`, MED_COLOR]]);

  const openItems = [[base.name, base.open, BASE_COLOR], [med.name, med.open, MED_COLOR]];
  document.querySelector('#said').innerHTML =
    `<div class="out-block"><div class="out-block-title">Zero-shot Open L2 exact accuracy</div><div class="said-pair">` +
    openItems.map(([name, val, color]) => {
      const w = Math.max(2, Math.min(100, (Math.max(0, val) / 30) * 100));
      return `<div class="said-row">` +
        `<div class="said-label"><span>${name}</span><strong>${Math.round(val)}%</strong></div>` +
        `<div class="said-track"><span class="said-fill" style="width:${w}%;background:${color}"></span></div>` +
        `</div>`;
    }).join('') + `</div></div>`;

  document.querySelectorAll('#pairs button').forEach((b, i) => {
    b.setAttribute('aria-selected', i === index);
  });
  // Sync highlight in weight matrix
  document.querySelectorAll('.wm-row').forEach(row => {
    row.classList.toggle('is-selected', row.dataset.row === pair.id);
  });
}

document.querySelector('#pairs').innerHTML = PAIRS.map((p, i) =>
  `<button type="button" class="pair-pill" role="tab" data-pair="${i}" aria-selected="${i === 0}">${p.short}</button>`).join('');
document.querySelectorAll('#pairs button').forEach(b => {
  b.addEventListener('click', () => showPair(Number(b.dataset.pair)));
});

// =========================================================================
// 4. INTERACTIVE WEIGHT-SHIFT MATRIX (SYNCED WITH PROBE TABS)
// =========================================================================
const WM_COLS = ['ViT', 'Proj', 'LLM', 'Head'];
function angleColor(deg) {
  if (deg <= 0) return { bg: '#ffffff', fg: '#b8433e' };
  const t = Math.max(0, Math.min(1, (Math.log10(Math.max(0.05, deg)) - Math.log10(0.05)) / (Math.log10(90) - Math.log10(0.05))));
  const stops = [
    [0.0, [250, 246, 239]],
    [0.38, [196, 222, 236]],
    [0.72, [68, 134, 179]],
    [1.0, [14, 48, 72]],
  ];
  let i = 1;
  while (i < stops.length - 1 && stops[i][0] < t) i++;
  const [t0, c0] = stops[i - 1], [t1, c1] = stops[i];
  const f = (t - t0) / (t1 - t0);
  const rgb = c0.map((v, k) => Math.round(v + (c1[k] - v) * f));
  return { bg: `rgb(${rgb.join(',')})`, fg: t > 0.62 ? '#ffffff' : '#1e293b' };
}

function fmtAngle(deg, isFrozen) {
  if (isFrozen) return '0°';
  if (deg < 0.5) return '<1°';
  return `${Math.round(deg)}°`;
}

function renderWeightMatrix() {
  const html = `<div class="wm-grid"><span></span>` +
    WM_COLS.map(c => `<div class="wm-hdr">${c}</div>`).join('') +
    WEIGHT_MATRIX.map(r => {
      const cells = r.vals.map((v, idx) => {
        const frozen = r.frozen[idx];
        const txt = fmtAngle(v, frozen);
        const { bg, fg } = angleColor(v);
        const tipTxt = `${r.name} · ${WM_COLS[idx]}: ${frozen ? 'Frozen (0°)' : txt + ' shift'}`;
        return `<div class="wm-cell${frozen ? ' is-frozen' : ''}" data-row="${r.id}" ` +
          `data-tip="${tipTxt}" style="background:${bg};color:${fg}" tabindex="0">${txt}</div>`;
      }).join('');
      return `<div class="wm-row" data-row="${r.id}">` +
        `<div class="wm-label" data-row="${r.id}">${r.name}</div>${cells}</div>` +
        (r.sepAfter ? '<div class="wm-sep"></div>' : '');
    }).join('') + `</div>`;

  const wmEl = document.querySelector('#weight-matrix');
  wmEl.innerHTML = html;

  wmEl.addEventListener('mousemove', e => {
    const cell = e.target.closest('.wm-cell[data-tip]');
    if (cell) showTip(cell, e.clientX, e.clientY); else tip.hidden = true;
  });
  wmEl.addEventListener('mouseleave', () => { tip.hidden = true; });
  wmEl.addEventListener('click', e => {
    const cell = e.target.closest('[data-row]');
    if (!cell) return;
    const idx = PAIRS.findIndex(p => p.id === cell.dataset.row);
    if (idx >= 0) showPair(idx);
  });
}

// =========================================================================
// 5. INTERACTIVE FINDINGS CHARTS (BREAKDOWN & PATTERNS)
// =========================================================================
let archFilter = 'both';
function renderArchetypes() {
  const xMin = 158, xMax = 426, maxVal = 90;
  const sx = v => xMin + (v / maxVal) * (xMax - xMin);
  const rowY = i => 42 + i * 37;
  const fDim = archFilter === 'open' ? ' is-dim' : '';
  const oDim = archFilter === 'frontier' ? ' is-dim' : '';

  let svg = '<svg class="arch-svg" viewBox="0 0 492 286" role="img" aria-label="Perceptual cliffs from L0 to full leaf across six clinical archetypes">';
  for (const v of [0, 20, 40, 60, 80]) {
    const x = sx(v).toFixed(1);
    svg += `<line x1="${x}" x2="${x}" y1="22" y2="246" stroke="${v === 0 ? '#94a3b8' : '#e2e8f0'}" stroke-width="1"/>` +
      `<text x="${x}" y="260" text-anchor="middle" font-size="10" fill="#64748b">${v}%</text>`;
  }
  svg += `<text x="462" y="16" text-anchor="middle" font-size="9.5" font-style="italic" fill="#64748b">Leaf VG</text>`;

  ARCHETYPES.forEach((a, i) => {
    const y = rowY(i);
    const fDrop = Math.round(a.fL0 - a.fFull);
    const oDrop = Math.round(a.oL0 - a.oFull);
    const tipTxt = `${a.name} (${a.meta}) · Frontier: ${a.fL0}% → ${a.fFull}% (−${fDrop} pp, VG +${a.fVg}) · Open-wt: ${a.oL0}% → ${a.oFull}% (−${oDrop} pp, VG +${a.oVg})`;

    svg += `<g class="arch-row" tabindex="0" data-tip="${tipTxt}">` +
      `<rect class="arch-bg" x="2" y="${y - 18}" width="488" height="36" rx="6"/>` +
      `<text x="148" y="${y - 2}" text-anchor="end" font-size="10.5" font-weight="600" fill="#1e293b">${a.name}</text>` +
      `<text x="148" y="${y + 11}" text-anchor="end" font-size="9" fill="#64748b">${a.meta}</text>` +
      // Frontier dumbbell
      `<g class="arch-series${fDim}">` +
      `<line x1="${sx(a.fFull).toFixed(1)}" x2="${sx(a.fL0).toFixed(1)}" y1="${y - 6}" y2="${y - 6}" stroke="#1b4965" stroke-width="2.6"/>` +
      `<circle cx="${sx(a.fL0).toFixed(1)}" cy="${y - 6}" r="4.5" fill="#fff" stroke="#1b4965" stroke-width="2.2"/>` +
      `<circle cx="${sx(a.fFull).toFixed(1)}" cy="${y - 6}" r="4.8" fill="#1b4965"/>` +
      `<text x="462" y="${y - 2.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#1b4965">+${a.fVg}</text>` +
      `</g>` +
      // Open-weight dumbbell
      `<g class="arch-series${oDim}">` +
      `<line x1="${sx(a.oFull).toFixed(1)}" x2="${sx(a.oL0).toFixed(1)}" y1="${y + 8}" y2="${y + 8}" stroke="#d48024" stroke-width="2.6"/>` +
      `<circle cx="${sx(a.oL0).toFixed(1)}" cy="${y + 8}" r="4.5" fill="#fff" stroke="#d48024" stroke-width="2.2"/>` +
      `<circle cx="${sx(a.oFull).toFixed(1)}" cy="${y + 8}" r="4.8" fill="#d48024"/>` +
      `<text x="462" y="${y + 11.5}" text-anchor="middle" font-size="10" font-weight="600" fill="#d48024">+${a.oVg}</text>` +
      `</g></g>`;
  });

  // Compact bottom legend
  svg += `<g font-size="9.5" fill="#475569">` +
    `<circle cx="164" cy="278" r="4" fill="#1b4965"/><text x="172" y="281">Frontier (6)</text>` +
    `<circle cx="244" cy="278" r="4" fill="#d48024"/><text x="252" y="281">Open-wt (14)</text>` +
    `<circle cx="334" cy="278" r="4" fill="#fff" stroke="#1e293b" stroke-width="1.8"/><text x="342" y="281">L0</text>` +
    `<circle cx="372" cy="278" r="4" fill="#1e293b"/><text x="380" y="281">Full leaf</text>` +
    `</g></svg>`;

  document.querySelector('#chart-archetypes').innerHTML = svg;
}

document.querySelectorAll('#arch-toggle button').forEach(btn => {
  btn.addEventListener('click', () => {
    archFilter = btn.dataset.arch;
    document.querySelectorAll('#arch-toggle button').forEach(b => b.setAttribute('aria-pressed', b === btn));
    renderArchetypes();
  });
});

// Panel (b): Oncology stacked bar chart
const ONCO_CATS = [
  ['exact', 'Exact match', '#1b4965', false],
  ['safe',  'Coarse ancestor', '#2d8a7b', false],
  ['wMal',  'Wrong malig.', '#d48024', false],
  ['fBen',  'False-benign', '#b8433e', false],
  ['oth',   'Off-taxonomy', '#cbd5e1', true],
];
let oncoScope = 'key', oncoFocus = null;

function renderOncology() {
  const rows = oncoScope === 'key' ? ONCOLOGY.filter(r => r.key) : ONCOLOGY;
  document.querySelector('#chart-oncology').innerHTML = '<div class="onco-list">' +
    rows.map(r => {
      const cls = [
        'onco-row',
        r.group === 'summary' ? 'is-summary' : '',
        r.group === 'medical' ? 'is-medical' : '',
        r.sepAfter ? 'has-sep' : '',
      ].filter(Boolean).join(' ');

      const segs = ONCO_CATS.map(([key, label, color, isLight]) => {
        const v = r[key];
        const sCls = ['seg', isLight ? 'seg-light' : '', oncoFocus === key ? 'is-focused' : ''].filter(Boolean).join(' ');
        const tipTxt = `${r.name} · ${label}: ${Math.round(v)}% (Benign false-malignant: ${Math.round(r.fMal)}%)`;
        return `<div class="${sCls}" data-onco-cat="${key}" tabindex="0" style="flex:${v} 0 0;background:${color}" ` +
          `data-tip="${tipTxt}">${v >= 14 ? Math.round(v) + '%' : ''}</div>`;
      }).join('');

      const callout = r.callout ? `<span class="onco-callout">${r.callout}</span>` : '';
      return `<div class="${cls}"><span class="onco-name" title="${r.name}">${r.short}</span>` +
        `<div class="onco-bar-wrap"><div class="bar${oncoFocus ? ' has-focus' : ''}">${segs}</div>${callout}</div></div>`;
    }).join('') + '</div>';
}

const oncoLegend = document.querySelector('#onco-legend');
oncoLegend.innerHTML = ONCO_CATS.map(([k, l, c]) => `<li data-onco-cat="${k}"><i style="background:${c}"></i>${l}</li>`).join('');
function applyOncoFocus(cat) {
  oncoFocus = cat;
  document.querySelectorAll('#chart-oncology .bar').forEach(bar => {
    bar.classList.toggle('has-focus', Boolean(cat));
    bar.querySelectorAll('.seg').forEach(s => s.classList.toggle('is-focused', s.dataset.oncoCat === cat));
  });
  oncoLegend.querySelectorAll('li').forEach(li => {
    li.style.opacity = !cat || li.dataset.oncoCat === cat ? '1' : '0.45';
  });
}
oncoLegend.addEventListener('mouseover', e => {
  const li = e.target.closest('li[data-onco-cat]');
  if (li) applyOncoFocus(li.dataset.oncoCat);
});
oncoLegend.addEventListener('mouseleave', () => applyOncoFocus(null));

document.querySelectorAll('#onco-toggle button').forEach(btn => {
  btn.addEventListener('click', () => {
    oncoScope = btn.dataset.onco;
    document.querySelectorAll('#onco-toggle button').forEach(b => b.setAttribute('aria-pressed', b === btn));
    renderOncology();
  });
});

// Finding 02: Interactive Patterns (Scatter + Linked Base -> Medical Quadrant)
const OLS_SLOPE = 0.88098;
const OLS_INTERCEPT = -4.60758;
const PAIR_BY_MED = Object.fromEntries(MED_PAIRS.map(p => [p.med, p]));
const MODEL_BY_NAME = Object.fromEntries(MODELS.map(m => [m.name, m]));

const SCATTER_LABELS = {
  'Claude Opus 5.6':    { short: 'Opus 5.6',    dx: -8,  dy: -10, anchor: 'end' },
  'Gemini 4 Neon':      { short: 'G4 Neon',     dx: 8,   dy: 13,  anchor: 'start' },
  'Claude Sonnet 5.5':  { short: 'Sonnet 5.5',  dx: 9,   dy: 12,  anchor: 'start' },
  'Gemma 4 26B-A4B':    { short: 'Gemma 4 26B', dx: -8,  dy: -10, anchor: 'end' },
  'MedGemma 2 26B-A4B': { short: 'MedGemma 2',  dx: 10,  dy: 4,   anchor: 'start' },
  'OctoMed-7B':         { short: 'OctoMed-7B',  dx: 10,  dy: 12,  anchor: 'start' },
  'QoQ-Med-VL-7B':      { short: 'QoQ-7B',      dx: -9,  dy: 12,  anchor: 'end' },
};

function renderPatterns() {
  // Legends
  document.querySelector('#scatter-legend').innerHTML =
    `<li><i style="background:#1b4965;border-radius:50%"></i>Frontier (6)</li>` +
    `<li><i style="background:#3b82b6"></i>General open (6)</li>` +
    `<li><i style="background:#d48024;transform:rotate(45deg) scale(.82)"></i>Medical open (8)</li>` +
    `<li><i style="background:#1b4965;height:3px;border-radius:1px"></i>Non-med trend</li>`;

  document.querySelector('#delta-legend').innerHTML =
    `<li><i style="background:#475569;border-radius:50%"></i>Significant (p &lt; 0.05)</li>` +
    `<li><i style="background:#fff;border:2px solid #475569;border-radius:50%"></i>Not significant</li>`;

  // --- Panel (a): Format shift scatter ---
  const ax0 = 44, ax1 = 448, ay0 = 252, ay1 = 18;
  const xMin = 12, xMax = 64, yMin = 4, yMax = 53;
  const sx = v => ax0 + ((v - xMin) / (xMax - xMin)) * (ax1 - ax0);
  const sy = v => ay0 - ((v - yMin) / (yMax - yMin)) * (ay0 - ay1);

  let sSvg = '<svg class="scatter-svg" viewBox="0 0 470 294" role="img" aria-label="Closed MCQ versus Open VQA full-ladder accuracy across 20 VLMs">';
  sSvg += '<defs><marker id="shift-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" fill="#d48024"/></marker></defs>';

  // Gridlines
  for (const v of [15, 30, 45, 60]) {
    const x = sx(v).toFixed(1);
    sSvg += `<line x1="${x}" x2="${x}" y1="${ay1}" y2="${ay0}" stroke="#e2e8f0"/>` +
      `<text x="${x}" y="${ay0 + 15}" text-anchor="middle" font-size="10" fill="#64748b">${v}%</text>`;
  }
  for (const v of [10, 20, 30, 40, 50]) {
    const y = sy(v).toFixed(1);
    sSvg += `<line x1="${ax0}" x2="${ax1}" y1="${y}" y2="${y}" stroke="#e2e8f0"/>` +
      `<text x="${ax0 - 6}" y="${(+y + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748b">${v}</text>`;
  }
  // Axes titles
  sSvg += `<text x="${(ax0 + ax1) / 2}" y="286" text-anchor="middle" font-size="10.5" fill="#475569">Closed VQA exact-path (%)</text>` +
    `<text x="13" y="${(ay0 + ay1) / 2}" text-anchor="middle" font-size="10.5" fill="#475569" transform="rotate(-90 13 ${(ay0 + ay1) / 2})">Open VQA exact-path (%)</text>`;

  // y = x dotted diagonal
  sSvg += `<line x1="${sx(12).toFixed(1)}" y1="${sy(12).toFixed(1)}" x2="${sx(53).toFixed(1)}" y2="${sy(53).toFixed(1)}" stroke="#cbd5e1" stroke-dasharray="3 3"/>`;

  // Shaded band + OLS non-med fit line
  const fitY1 = OLS_SLOPE * 13 + OLS_INTERCEPT;
  const fitY2 = OLS_SLOPE * 62 + OLS_INTERCEPT;
  sSvg += `<polygon points="${sx(13).toFixed(1)},${sy(fitY1 + 2.2).toFixed(1)} ${sx(62).toFixed(1)},${sy(fitY2 + 2.2).toFixed(1)} ${sx(62).toFixed(1)},${sy(fitY2 - 2.2).toFixed(1)} ${sx(13).toFixed(1)},${sy(fitY1 - 2.2).toFixed(1)}" fill="#1b4965" opacity="0.08"/>` +
    `<line x1="${sx(13).toFixed(1)}" y1="${sy(fitY1).toFixed(1)}" x2="${sx(62).toFixed(1)}" y2="${sy(fitY2).toFixed(1)}" stroke="#1b4965" stroke-width="2.2"/>`;

  // Dynamic hover shift arrow layer
  sSvg += `<g id="scatter-links"></g>`;

  // Points
  MODELS.forEach(m => {
    const cx = sx(m.mcq), cy = sy(m.full);
    const resid = Math.round(m.full - (OLS_SLOPE * m.mcq + OLS_INTERCEPT));
    const pair = PAIR_BY_MED[m.name];
    const extra = pair ? ` · ΔGap ${pair.did >= 0 ? '+' : ''}${Math.round(pair.did)} pp` : '';
    const tipTxt = `${m.name} · Open ${Math.round(m.full)}%, Closed ${Math.round(m.mcq)}% (vs. trend ${resid >= 0 ? '+' : ''}${resid} pp${extra})`;
    const dataAttr = `data-model="${m.name}" ${pair ? `data-pair-med="${m.name}"` : ''} data-tip="${tipTxt}"`;

    if (m.tier === 'frontier') {
      sSvg += `<circle class="pt-dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.2" fill="#1b4965" stroke="#fff" stroke-width="1.5" ${dataAttr}/>`;
    } else if (m.tier === 'general') {
      sSvg += `<rect class="pt-dot" x="${(cx - 4.8).toFixed(1)}" y="${(cy - 4.8).toFixed(1)}" width="9.6" height="9.6" rx="1.5" fill="#3b82b6" stroke="#fff" stroke-width="1.5" ${dataAttr}/>`;
    } else {
      sSvg += `<polygon class="pt-dot" points="${cx.toFixed(1)},${(cy - 6.2).toFixed(1)} ${(cx + 6.2).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${(cy + 6.2).toFixed(1)} ${(cx - 6.2).toFixed(1)},${cy.toFixed(1)}" fill="#d48024" stroke="#fff" stroke-width="1.5" ${dataAttr}/>`;
    }

    const lbl = SCATTER_LABELS[m.name];
    if (lbl) {
      sSvg += `<text class="pt-lbl${m.tier === 'medical' ? ' is-med' : ''}" data-lbl-model="${m.name}" x="${(cx + lbl.dx).toFixed(1)}" y="${(cy + lbl.dy).toFixed(1)}" text-anchor="${lbl.anchor}">${lbl.short}</text>`;
    }
  });
  document.querySelector('#chart-scatter').innerHTML = sSvg + '</svg>';

  // --- Panel (b): Fine L2 transfer vs. base (matches paper Fig. patterns(b)) ---
  const bx0 = 44, bx1 = 448, by0 = 252, by1 = 18;
  const dxMin = -7.5, dxMax = 8.8, dyMin = -5.8, dyMax = 4.6;
  const dx = v => bx0 + ((v - dxMin) / (dxMax - dxMin)) * (bx1 - bx0);
  const dy = v => by0 - ((v - dyMin) / (dyMax - dyMin)) * (by0 - by1);
  const zx = dx(0), zy = dy(0);

  let dSvg = '<svg class="scatter-svg" viewBox="0 0 470 294" role="img" aria-label="Fine L2 transfer versus base across 8 matched pairs">';
  // Quadrant fills matching paper Fig. patterns(b)
  dSvg += `<rect x="${zx.toFixed(1)}" y="${by1}" width="${(bx1 - zx).toFixed(1)}" height="${(zy - by1).toFixed(1)}" fill="#e8f6ef"/>` +
    `<rect x="${zx.toFixed(1)}" y="${zy.toFixed(1)}" width="${(bx1 - zx).toFixed(1)}" height="${(by0 - zy).toFixed(1)}" fill="#fdf7e4"/>` +
    `<rect x="${bx0}" y="${zy.toFixed(1)}" width="${(zx - bx0).toFixed(1)}" height="${(by0 - zy).toFixed(1)}" fill="#fceeee"/>`;

  // Quadrant annotations
  dSvg += `<text x="${bx0 + 7}" y="${by1 + 14}" text-anchor="start" font-size="9.5" font-style="italic" fill="#64748b">Open-only gain (0/8)</text>` +
    `<text x="${bx1 - 7}" y="${by1 + 14}" text-anchor="end" font-size="9.5" font-weight="700" fill="#187a53">Both improve (1/8)</text>` +
    `<text x="${bx1 - 7}" y="${by0 - 7}" text-anchor="end" font-size="9.5" font-weight="700" fill="#a86411">Closed VQA improvement only (4/8)</text>` +
    `<text x="${bx0 + 7}" y="${by0 - 7}" text-anchor="start" font-size="9.5" font-weight="700" fill="#a3322d">Both flat or worse (3/8)</text>`;

  // Gridlines & zero axes
  for (const v of [-6, -3, 0, 3, 6]) {
    const x = dx(v).toFixed(1);
    dSvg += `<line x1="${x}" x2="${x}" y1="${by1}" y2="${by0}" stroke="${v === 0 ? '#64748b' : '#e2e8f0'}" ${v === 0 ? 'stroke-dasharray="4 3" stroke-width="1.3"' : ''}/>` +
      `<text x="${x}" y="${by0 + 15}" text-anchor="middle" font-size="10" fill="#64748b">${v > 0 ? '+' + v : v}</text>`;
  }
  for (const v of [-4, -2, 0, 2, 4]) {
    const y = dy(v).toFixed(1);
    dSvg += `<line x1="${bx0}" x2="${bx1}" y1="${y}" y2="${y}" stroke="${v === 0 ? '#64748b' : '#e2e8f0'}" ${v === 0 ? 'stroke-dasharray="4 3" stroke-width="1.3"' : ''}/>` +
      `<text x="${bx0 - 6}" y="${(+y + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748b">${v > 0 ? '+' + v : v}</text>`;
  }
  dSvg += `<text x="${(bx0 + bx1) / 2}" y="286" text-anchor="middle" font-size="10.5" fill="#475569">Closed L2 vision gain Δ vs. base (pp)</text>` +
    `<text x="13" y="${(by0 + by1) / 2}" text-anchor="middle" font-size="10.5" fill="#475569" transform="rotate(-90 13 ${(by0 + by1) / 2})">Open L2 Δ vs. base (pp)</text>`;

  const QUAD_COLOR = { both: '#187a53', closed: '#c97a16', worse: '#b83a34' };
  MED_PAIRS.forEach(p => {
    const cx = dx(p.dVg), cy = dy(p.dOpen);
    const col = QUAD_COLOR[p.quad];
    const rOpen = Math.round(p.dOpen), rVg = Math.round(p.dVg);
    const sigStr = p.sig ? 'significant (p < 0.05)' : 'not significant';
    const tipTxt = `${p.base} → ${p.med} (${sigStr}) · Open ΔL2: ${rOpen >= 0 ? '+' : ''}${rOpen} pp ${p.openCi} · Closed ΔL2 VG: ${rVg >= 0 ? '+' : ''}${rVg} pp ${p.vgCi} · ΔGap: +${Math.round(p.did)} pp`;
    const attr = `data-pair-med="${p.med}" data-tip="${tipTxt}"`;
    if (p.sig) {
      dSvg += `<circle class="pt-dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6.2" fill="${col}" stroke="#fff" stroke-width="1.6" ${attr}/>`;
    } else {
      dSvg += `<circle class="pt-dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.8" fill="#fff" stroke="${col}" stroke-width="2.4" ${attr}/>`;
    }
    dSvg += `<text class="pt-lbl" data-lbl-pair="${p.med}" x="${(cx + p.lx).toFixed(1)}" y="${(cy + p.ly).toFixed(1)}" text-anchor="${p.anchor}" style="${p.sig ? 'font-weight:700;fill:#1e293b' : 'font-weight:500;fill:#64748b'}">${p.short}</text>`;
  });
  document.querySelector('#chart-deltas').innerHTML = dSvg + '</svg>';

  // Cross-highlighting between Panel (a) and Panel (b)
  const linkLayer = document.querySelector('#scatter-links');
  const highlightPair = medName => {
    linkLayer.innerHTML = '';
    const pair = medName ? PAIR_BY_MED[medName] : null;
    document.querySelectorAll('#finding-patterns .pt-dot').forEach(el => {
      if (!pair) {
        el.classList.remove('is-dim', 'is-hi');
      } else {
        const match = el.dataset.pairMed === pair.med || el.dataset.model === pair.base;
        el.classList.toggle('is-dim', !match);
        el.classList.toggle('is-hi', match);
      }
    });
    document.querySelectorAll('#finding-patterns .pt-lbl').forEach(el => {
      if (!pair) {
        el.classList.remove('is-dim', 'is-hi');
      } else {
        const match = el.dataset.lblPair === pair.med || el.dataset.lblModel === pair.med || el.dataset.lblModel === pair.base;
        el.classList.toggle('is-dim', !match);
        el.classList.toggle('is-hi', match);
      }
    });
    if (pair) {
      const b = MODEL_BY_NAME[pair.base], m = MODEL_BY_NAME[pair.med];
      if (b && m) {
        linkLayer.innerHTML = `<line class="pair-link" x1="${sx(b.mcq).toFixed(1)}" y1="${sy(b.full).toFixed(1)}" x2="${sx(m.mcq).toFixed(1)}" y2="${sy(m.full).toFixed(1)}" marker-end="url(#shift-arr)"/>`;
      }
    }
  };

  const patternsWrap = document.querySelector('#finding-patterns');
  patternsWrap.addEventListener('mouseover', e => {
    const pt = e.target.closest('.pt-dot[data-pair-med]');
    highlightPair(pt ? pt.dataset.pairMed : null);
  });
  patternsWrap.addEventListener('mouseleave', () => highlightPair(null));
}

// Scoped segmented tab switchers (Probing 3-tab + Findings 2-tab)
document.querySelectorAll('.seg-tabs[role="tablist"]').forEach(list => {
  const tabs = [...list.querySelectorAll('.seg-tab[role="tab"]')];
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => {
        const active = t === tab;
        t.setAttribute('aria-selected', active);
        document.getElementById(t.getAttribute('aria-controls')).hidden = !active;
      });
    });
  });
});

// Unified floating tooltip for all Findings charts
const findingsSection = document.querySelector('#findings');
findingsSection.addEventListener('mousemove', e => {
  const el = e.target.closest('[data-tip]');
  if (el) showTip(el, e.clientX, e.clientY); else tip.hidden = true;
});
findingsSection.addEventListener('focusin', e => {
  const el = e.target.closest('[data-tip]');
  if (el) {
    const r = el.getBoundingClientRect();
    showTip(el, r.left, r.bottom);
  }
});
findingsSection.addEventListener('mouseleave', () => { tip.hidden = true; });
findingsSection.addEventListener('focusout', () => { tip.hidden = true; });

// =========================================================================
// 6. LIGHTBOX & BIBTEX COPY
// =========================================================================
const lightbox = document.querySelector('#lightbox');
const lbImg = document.querySelector('#lb-img');
const lbCap = document.querySelector('#lb-cap');

document.querySelectorAll('[data-zoom]').forEach(el => {
  el.addEventListener('click', () => {
    lbImg.src = el.dataset.zoom;
    lbImg.alt = el.dataset.cap || '';
    lbCap.textContent = el.dataset.cap || '';
    lightbox.hidden = false;
  });
});
lightbox.addEventListener('click', () => { lightbox.hidden = true; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !lightbox.hidden) lightbox.hidden = true;
});

const copyBtn = document.querySelector('#copy');
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(document.querySelector('#bib').textContent);
    copyBtn.textContent = 'Copied';
  } catch {
    copyBtn.textContent = 'Copy failed';
  }
  setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
});

// Initialize
renderBoard();
selectProbeStage('vit');
renderWeightMatrix();
showPair(0);
if ('IntersectionObserver' in window && !reducedMotion) {
  pullShell.classList.add('is-staging');
  const pullObs = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting) && !hasRevealedOnce) {
      hasRevealedOnce = true;
      pullObs.disconnect();
      playStagedReveal();
    }
  }, { threshold: 0.25 });
  pullObs.observe(pullShell);
} else {
  hasRevealedOnce = true;
  playStagedReveal();
}
showCase(0);
startCaseCycle();
renderArchetypes();
renderOncology();
renderPatterns();
