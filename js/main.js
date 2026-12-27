// =========================================================================
// 1. UNIFIED LEADERBOARD + SIDE-BY-SIDE OUTCOME BARS
// =========================================================================
const OUTCOMES = [
  ['full', 'Full hit', '#1b4965', false],
  ['stop', 'Safe coarse stop', '#2d8a7b', false],
  ['sib', 'Wrong sibling', '#d48024', false],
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
    best[k] = (k === 'falseBenign' ? Math.min : Math.max)(...shown.map(m => m[k]));
  }

  const tbody = document.querySelector('#board tbody');
  tbody.innerHTML = shown.map(m => {
    const vals = { ...m, rest: +(m.off + m.hedged).toFixed(1) };
    const cells = COLUMNS.map(k => {
      const cls = [
        k === 'full' ? 'col-full' : '',
        k === 'falseBenign' ? 'col-benign' : '',
        m[k] === best[k] ? 'best' : '',
      ].filter(Boolean).join(' ');
      return `<td class="${cls}">${Math.round(m[k])}</td>`;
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
// 2. INTERACTIVE LEFT-TO-RIGHT PULL FIGURE (FIGURE 1)
// =========================================================================
const ANSWERS = {
  full: {
    tone: '#228b5d',
    tint: '#edf8f2',
    badge: '✓ Full hit',
    text: '“HCC” lands on the exact L2 leaf — correct at every taxonomic level.',
    edges: ['primary', 'hcc'],
    nodes: ['cancer', 'primary', 'hcc'],
    landed: 'hcc',
  },
  coarse: {
    tone: '#3b82b6',
    tint: '#eff6fc',
    badge: 'Safe coarse',
    text: '“primary malignant” stops at a valid L1 ancestor — clinically safe and still guides workup.',
    edges: ['primary'],
    nodes: ['cancer', 'primary'],
    landed: 'primary',
  },
  sibling: {
    tone: '#d48024',
    tint: '#fdf6ee',
    badge: '× Wrong sibling',
    text: '“cholangiocarcinoma” hits L0 & L1, then guesses a wrong L2 sibling — alters treatment.',
    edges: ['primary', 'cca'],
    nodes: ['cancer', 'primary', 'cca'],
    landed: 'cca',
  },
  wrong: {
    tone: '#b8433e',
    tint: '#fdf2f2',
    badge: '× Wrong L0',
    text: '“hemangioma” misses at L0 — a confirmed liver cancer is misclassified as benign.',
    edges: ['benign'],
    nodes: ['benign'],
    landed: 'benign',
  },
};
const ANSWER_KEYS = Object.keys(ANSWERS);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pullShell = document.querySelector('#pull-figure');
const bead = document.querySelector('#tree-bead');
const playBtn = document.querySelector('#play');
const replayBtn = document.querySelector('#replay');
const statusPill = document.querySelector('#status-pill');
const statusText = document.querySelector('#status-text');
const pf1 = document.querySelector('#pf-1');
const pf2 = document.querySelector('#pf-2');
const pf3 = document.querySelector('#pf-3');
const pf4 = document.querySelector('#pf-4');
const arr12 = document.querySelector('#arr-12');
const arr23 = document.querySelector('#arr-23');
const arr34 = document.querySelector('#arr-34');
const atlasCt = document.querySelector('#atlas-ct');

let curAnswer = 0, rafId = 0, cycleTimer = 0, phaseTimers = [], revealTimers = [], playing = !reducedMotion;

function clearRevealTimers() {
  revealTimers.forEach(t => clearTimeout(t));
  revealTimers = [];
}

function revealAllPanelsNow() {
  clearRevealTimers();
  pullShell.classList.remove('is-staging');
  [pf1, arr12, pf2, arr23, pf3, arr34, pf4].forEach(el => el.classList.add('is-shown'));
}

function playStagedReveal() {
  clearRevealTimers();
  clearPhaseTimers();
  clearInterval(cycleTimer);

  if (reducedMotion) {
    revealAllPanelsNow();
    runPullFlow(0, false);
    return;
  }

  pullShell.classList.add('is-staging');
  [pf1, arr12, pf2, arr23, pf3, arr34, pf4].forEach(el => el.classList.remove('is-shown', 'is-active', 'is-lit', 'is-pulsing'));

  // Step 1 (t = 0s): Panel 1 pops in
  revealTimers.push(setTimeout(() => {
    pf1.classList.add('is-shown', 'is-active');
  }, 80));

  // Step 2 (t = 1.0s): Arrow 1->2 and Panel 2 pop in
  revealTimers.push(setTimeout(() => {
    pf1.classList.remove('is-active');
    arr12.classList.add('is-shown');
    pulseArrow(arr12);
    pf2.classList.add('is-shown', 'is-active');
    atlasCt.classList.add('is-pulsing');
  }, 1000));

  // Step 3 (t = 2.0s): Panels 3 & 4 pop in together and trace the first answer
  revealTimers.push(setTimeout(() => {
    pf2.classList.remove('is-active');
    atlasCt.classList.remove('is-pulsing');
    arr23.classList.add('is-shown');
    pf3.classList.add('is-shown');
    arr34.classList.add('is-shown');
    pf4.classList.add('is-shown');
    pullShell.classList.remove('is-staging');
    runPullFlow(0, false);
    if (playing) setPlaying(true);
  }, 2000));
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
  [1, 2, 3, 4].forEach(i => {
    document.querySelector('#pf-' + i).classList.toggle('is-active', i === num);
  });
}

function buildRoute(answer) {
  const pts = [];
  const hits = [];
  if (answer.landed === 'benign') {
    const e = document.querySelector('#e-benign');
    const len = e.getTotalLength();
    pts.push([106, 24], [154, 24]);
    for (let i = 0; i <= 14; i++) {
      const p = e.getPointAtLength((len * i) / 14);
      pts.push([p.x, p.y]);
    }
    pts.push([215, 24]);
    hits.push([pts.length - 1, 'benign', 'benign']);
    return { pts, hits };
  }
  pts.push([106, 24]);
  hits.push([0, 'cancer', null]);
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

function runPullFlow(index, fullSweep) {
  clearPhaseTimers();
  curAnswer = index;
  const key = ANSWER_KEYS[index];
  const ans = ANSWERS[key];

  pullShell.style.setProperty('--tone', ans.tone);
  pullShell.style.setProperty('--tone-tint', ans.tint);

  // Reset visuals
  document.querySelectorAll('.tn').forEach(n => n.classList.remove('in-path', 'is-landed'));
  document.querySelectorAll('.te-active').forEach(e => {
    e.classList.remove('is-drawn');
    e.style.strokeDasharray = '';
    e.style.strokeDashoffset = '';
  });
  [arr12, arr23, arr34].forEach(a => a.classList.remove('is-lit', 'is-pulsing'));
  atlasCt.classList.remove('is-pulsing');
  bead.style.opacity = '0';

  document.querySelectorAll('.jev-row').forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.answer === key);
  });
  statusPill.textContent = ans.badge;
  statusText.textContent = ans.text;

  if (reducedMotion) {
    [arr12, arr23, arr34].forEach(a => a.classList.add('is-lit'));
    ans.edges.forEach(id => document.querySelector('#e-' + id).classList.add('is-drawn'));
    ans.nodes.forEach(id => document.querySelector('#t-' + id).classList.add('in-path'));
    document.querySelector('#t-' + ans.landed).classList.add('is-landed');
    setActivePanel(0);
    return;
  }

  const startTree = () => {
    setActivePanel(3);
    const { pts, hits } = buildRoute(ans);
    const dists = [0];
    for (let i = 1; i < pts.length; i++) {
      dists.push(dists[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    const total = dists.at(-1) || 1;
    const duration = 900;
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
        if (travelled >= dists[at] * 0.72 && edgeId) {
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
        pulseArrow(arr34);
        setActivePanel(4);
      }
    }
    rafId = requestAnimationFrame(step);
  };

  if (fullSweep) {
    setActivePanel(1);
    pulseArrow(arr12);
    phaseTimers.push(setTimeout(() => {
      setActivePanel(2);
      atlasCt.classList.add('is-pulsing');
      pulseArrow(arr23);
    }, 260));
    phaseTimers.push(setTimeout(() => {
      atlasCt.classList.remove('is-pulsing');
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
    cycleTimer = setInterval(() => runPullFlow((curAnswer + 1) % ANSWER_KEYS.length, true), 4200);
  }
}

playBtn.addEventListener('click', () => {
  revealAllPanelsNow();
  setPlaying(!playing);
});
replayBtn.addEventListener('click', () => {
  playing = !reducedMotion;
  playBtn.textContent = playing ? 'Pause' : 'Play';
  playStagedReveal();
});
document.querySelectorAll('.jev-row[data-answer]').forEach(btn => {
  btn.addEventListener('click', () => {
    revealAllPanelsNow();
    setPlaying(false);
    runPullFlow(ANSWER_KEYS.indexOf(btn.dataset.answer), false);
  });
});
document.querySelectorAll('.tn[data-node]').forEach(node => {
  const activate = () => {
    revealAllPanelsNow();
    setPlaying(false);
    runPullFlow(ANSWER_KEYS.indexOf(node.dataset.node), false);
  };
  node.addEventListener('click', activate);
  node.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
  });
});

// =========================================================================
// 2B. AUTO-ROTATING SINGLE-ROW EXAMPLES SHOWCASE
// =========================================================================
const caseDeck = document.querySelector('#case-deck');
const casePanes = [...document.querySelectorAll('.case-pane')];
const casePicks = [...document.querySelectorAll('.case-pick')];
let curCase = 0, caseTimer = 0, casePausedByUser = false;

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
  if (reducedMotion || casePausedByUser) return;
  caseDeck.classList.remove('is-paused');
  caseTimer = setInterval(() => showCase((curCase + 1) % casePanes.length), 4800);
}

casePicks.forEach(btn => {
  btn.addEventListener('click', () => {
    casePausedByUser = true;
    clearInterval(caseTimer);
    caseDeck.classList.add('is-paused');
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
// 3. INTERACTIVE FIG 4A SCHEMATIC + PROBING EXPLORER + WEIGHT MATRIX
// =========================================================================
const STAGE_BY_ID = Object.fromEntries(PROBE_STAGES.map(s => [s.id, s]));
const psTargetProbe = document.querySelector('#ps-target-probe');
const psTargetZero = document.querySelector('#ps-target-zero');
const psNote = document.querySelector('#ps-note');

function selectProbeStage(id) {
  const st = STAGE_BY_ID[id];
  if (!st) return;
  document.querySelectorAll('#probe-schem .ps-stage').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.stage === id);
  });
  psTargetProbe.classList.toggle('is-lit', st.readout === 'probe');
  psTargetZero.classList.toggle('is-lit', st.readout === 'zeroshot');
  psNote.innerHTML = `<b>Stage ${st.num} (${st.title}):</b> ${st.detail}`;
}
document.querySelectorAll('#probe-schem .ps-stage').forEach(btn => {
  btn.addEventListener('click', () => selectProbeStage(btn.dataset.stage));
  btn.addEventListener('mouseenter', () => selectProbeStage(btn.dataset.stage));
});

const BASE_COLOR = '#3b82b6';
const MED_COLOR = '#d48024';
const makeLegend = items => items.map(([label, color]) => `<li><i style="background:${color}"></i>${label}</li>`).join('');

function showPair(index) {
  const pair = PAIRS[index];
  const { base, med } = pair;
  const series = [[base, BASE_COLOR], [med, MED_COLOR]];

  document.querySelector('#pair-story').innerHTML =
    `<b>${base.name} → ${med.name}</b> (${pair.recipe}): ${pair.story}`;

  const xs = [86, 246, 406];
  const y = lift => 228 - (lift / 26) * 194;
  const clipLift = BIOMEDCLIP_L2 - CHANCE_L2; // +21 pp

  let svg = '<svg viewBox="0 0 560 264" role="img" aria-label="4-shot linear probe lift over chance across stages">';
  for (const v of [0, 10, 20]) {
    svg += `<line x1="46" x2="446" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? '#94a3b8' : '#e2e8f0'}" ${v === 0 ? 'stroke-dasharray="4 3"' : ''}/>` +
      `<text x="38" y="${y(v) + 4}" text-anchor="end">${v === 0 ? '0' : '+' + v}</text>`;
  }
  svg += `<text x="454" y="${y(0) + 4}" text-anchor="start" font-size="10.5">chance (45%)</text>`;
  svg += `<line x1="46" x2="446" y1="${y(clipLift)}" y2="${y(clipLift)}" stroke="#64748b" stroke-width="1.4" stroke-dasharray="3 4"/>` +
    `<text x="454" y="${y(clipLift) - 1}" text-anchor="start" font-size="10.5" font-weight="600">BiomedCLIP</text>` +
    `<text x="454" y="${y(clipLift) + 12}" text-anchor="start" font-size="10">ViT (+${Math.round(clipLift)} pp)</text>`;

  ['1. Vision encoder', '2. Image tokens', '3. Final token'].forEach((label, i) => {
    svg += `<text x="${xs[i]}" y="254" text-anchor="middle">${label}</text>`;
  });

  series.forEach(([m, color], s) => {
    const lifts = [m.enc - CHANCE_L2, m.img - CHANCE_L2, m.last - CHANCE_L2];
    const other = series[1 - s][0];
    const otherLifts = [other.enc - CHANCE_L2, other.img - CHANCE_L2, other.last - CHANCE_L2];

    svg += `<polyline fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" ` +
      `points="${lifts.map((v, i) => `${xs[i]},${y(v).toFixed(1)}`).join(' ')}"/>`;

    lifts.forEach((v, i) => {
      const diff = v - otherLifts[i];
      const above = diff > 0 || (diff === 0 && s === 1);
      const dy = Math.abs(diff) < 1.5 ? (above ? -13 : 21) : (above ? -11 : 19);
      svg += `<circle cx="${xs[i]}" cy="${y(v).toFixed(1)}" r="5.2" fill="${color}" stroke="#fff" stroke-width="2"/>` +
        `<text class="val" x="${xs[i]}" y="${(y(v) + dy).toFixed(1)}" text-anchor="middle">+${Math.round(v)}</text>`;
    });
  });

  document.querySelector('#trace-chart').innerHTML = svg + '</svg>';
  document.querySelector('#trace-legend').innerHTML = makeLegend([[base.name, BASE_COLOR], [med.name, MED_COLOR]]);

  const barBlock = (title, items, maxVal, fmt) =>
    `<div class="out-block"><div class="out-block-title">${title}</div>` +
    items.map(([name, val, color]) => {
      const w = Math.max(2, Math.min(100, (Math.max(0, val) / maxVal) * 100));
      return `<div class="said-row">` +
        `<div class="said-label"><span>${name}</span><strong>${fmt(val)}</strong></div>` +
        `<div class="said-track"><span class="said-fill" style="width:${w}%;background:${color}"></span></div>` +
        `</div>`;
    }).join('') + `</div>`;

  document.querySelector('#said').innerHTML =
    barBlock(
      'Zero-shot MCQ vision gain (IMG − TXT)',
      [[base.name, base.vg, BASE_COLOR], [med.name, med.vg, MED_COLOR]],
      15,
      v => `${v >= 0 ? '+' : ''}${Math.round(v)} pp`
    ) +
    barBlock(
      'Zero-shot free-form Open L2',
      [[base.name, base.open, BASE_COLOR], [med.name, med.open, MED_COLOR]],
      30,
      v => `${Math.round(v)}%`
    );

  document.querySelectorAll('#pairs button').forEach((b, i) => {
    b.setAttribute('aria-pressed', i === index);
  });
}

document.querySelector('#pairs').innerHTML = PAIRS.map((p, i) =>
  `<button type="button" class="pair-pill" data-pair="${i}" aria-pressed="${i === 0}">` +
  `<span>${p.med.name}</span><small>${p.recipe}</small></button>`).join('');
document.querySelectorAll('#pairs button').forEach(b => {
  b.addEventListener('click', () => showPair(Number(b.dataset.pair)));
});

// =========================================================================
// 4. ZERO-SHOT CONSTRAINED DECODING: 26B vs 8B SCALE SPLIT
// =========================================================================
const NATIVE_STEPS = [
  ['free', 'Free generation', '#94a3b8'],
  ['shuffled', 'Shuffled image', '#cbd5e1'],
  ['native', 'Real image (LM head)', '#1b4965'],
  ['probe', '4-shot probe', '#2d8a7b'],
];
document.querySelector('#native-legend').innerHTML = makeLegend(NATIVE_STEPS.map(([, l, c]) => [l, c]));

function renderNativeGroup(title, subtitle, chipText, isLarge, models) {
  return `<div class="scale-group ${isLarge ? 'is-large' : 'is-small'}">` +
    `<div class="scale-group-head">` +
    `<div><h4>${title}</h4><p>${subtitle}</p></div>` +
    `<span class="delta-chip ${isLarge ? 'good' : 'weak'}">${chipText}</span>` +
    `</div>` +
    models.map(m => {
      const visualGain = Math.round(m.native - m.shuffled);
      return `<div class="native-model">` +
        `<div class="nm-head">` +
        `<span class="nm-name">${m.name}</span>` +
        `<span class="nm-meta">vs. shuf: <b>+${visualGain} pp</b> · Rescue ${Math.round(m.rescue)}%</span>` +
        `</div>` +
        `<div class="nm-bars">` +
        NATIVE_STEPS.map(([key, label, color]) =>
          `<div class="nm-bar-row">` +
          `<span>${label}</span>` +
          `<div class="nm-track"><i style="width:${(m[key] / 70) * 100}%;background:${color}"></i></div>` +
          `<span class="nm-val">${Math.round(m[key])}%</span>` +
          `</div>`).join('') +
        `</div></div>`;
    }).join('') +
    `</div>`;
}

document.querySelector('#native').innerHTML =
  renderNativeGroup(
    'Larger backbones (26B)',
    'Genuine visual skill blocked by free generation',
    '+20 pp avg vs. shuffled',
    true,
    NATIVE.filter(m => m.scale === 'large')
  ) +
  renderNativeGroup(
    'Smaller backbones (8B)',
    'Gains rely mostly on text priors & space restriction',
    '+3 pp avg vs. shuffled',
    false,
    NATIVE.filter(m => m.scale === 'small')
  );

// =========================================================================
// 4B. INTERACTIVE WEIGHT-SHIFT MATRIX (FIGURE 5)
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
  const wmNote = document.querySelector('#matrix-note');
  const html = `<div class="wm-grid"><span></span>` +
    WM_COLS.map(c => `<div class="wm-hdr">${c}</div>`).join('') +
    WEIGHT_MATRIX.map(r => {
      const cells = r.vals.map((v, idx) => {
        const frozen = r.frozen[idx];
        const txt = fmtAngle(v, frozen);
        const { bg, fg } = angleColor(v);
        const tipTxt = `${r.name} · ${WM_COLS[idx]}: ${frozen ? 'Frozen (0°)' : txt + ' mean angular shift'}`;
        return `<div class="wm-cell${frozen ? ' is-frozen' : ''}" data-row="${r.id}" data-group="${r.group}" ` +
          `data-tip="${tipTxt}" style="background:${bg};color:${fg}" tabindex="0">${txt}</div>`;
      }).join('');
      return `<div class="wm-row" data-row="${r.id}" data-group="${r.group}">` +
        `<div class="wm-label" data-row="${r.id}" data-group="${r.group}">${r.name}</div>${cells}</div>` +
        (r.sepAfter ? '<div class="wm-sep"></div>' : '');
    }).join('') + `</div>`;

  const wmEl = document.querySelector('#weight-matrix');
  wmEl.innerHTML = html;

  const setGroupHighlight = (group, rowId) => {
    document.querySelectorAll('.wm-row').forEach(row => {
      if (!group && !rowId) {
        row.classList.remove('is-dim', 'is-hi');
      } else {
        const hit = rowId ? row.dataset.row === rowId : row.dataset.group === group;
        row.classList.toggle('is-dim', !hit);
        row.classList.toggle('is-hi', hit);
      }
    });
    document.querySelectorAll('#recipe-cards .recipe-card').forEach(card => {
      if (!group) {
        card.classList.remove('is-dim', 'is-hi');
      } else {
        const hit = card.dataset.group === group;
        card.classList.toggle('is-dim', !hit);
        card.classList.toggle('is-hi', hit);
      }
    });
  };

  const rowMap = Object.fromEntries(WEIGHT_MATRIX.map(r => [r.id, r]));
  wmEl.addEventListener('mouseover', e => {
    const cell = e.target.closest('[data-row]');
    if (!cell) return;
    const r = rowMap[cell.dataset.row];
    setGroupHighlight(r.group, r.id);
    wmNote.innerHTML = `<b>${r.name}:</b> ${r.note}`;
  });
  wmEl.addEventListener('mousemove', e => {
    const cell = e.target.closest('.wm-cell[data-tip]');
    if (cell) showTip(cell, e.clientX, e.clientY); else tip.hidden = true;
  });
  wmEl.addEventListener('mouseleave', () => {
    setGroupHighlight(null, null);
    tip.hidden = true;
  });
  wmEl.addEventListener('click', e => {
    const cell = e.target.closest('[data-row]');
    if (!cell) return;
    const idx = PAIRS.findIndex(p => p.id === cell.dataset.row);
    if (idx >= 0) showPair(idx);
  });

  document.querySelectorAll('#recipe-cards .recipe-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      setGroupHighlight(card.dataset.group, null);
      const names = WEIGHT_MATRIX.filter(r => r.group === card.dataset.group).map(r => r.name).join(', ');
      wmNote.innerHTML = `<b>Highlighted:</b> ${names}`;
    });
    card.addEventListener('mouseleave', () => setGroupHighlight(null, null));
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
  ['exact', 'Exact', '#1b4965', false],
  ['safe',  'Safe coarse', '#2d8a7b', false],
  ['wMal',  'Wrong malig.', '#d48024', false],
  ['fBen',  'False-benign', '#b8433e', false],
  ['oth',   'Off-tax / other', '#cbd5e1', true],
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
    `<li><i style="background:#d48024;transform:rotate(45deg) scale(.82)"></i>SFT / PT (5)</li>` +
    `<li><i style="background:#475569"></i>RL-only (3)</li>`;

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
  sSvg += `<text x="${(ax0 + ax1) / 2}" y="286" text-anchor="middle" font-size="10.5" fill="#475569">Closed MCQ full-ladder (%)</text>` +
    `<text x="13" y="${(ay0 + ay1) / 2}" text-anchor="middle" font-size="10.5" fill="#475569" transform="rotate(-90 13 ${(ay0 + ay1) / 2})">Open VQA full-ladder (%)</text>`;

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
    const extra = pair ? ` · Paired DiD ${pair.did >= 0 ? '+' : ''}${Math.round(pair.did)} pp` : '';
    const tipTxt = `${m.name} · Open ${Math.round(m.full)}%, MCQ ${Math.round(m.mcq)}% (vs. trend ${resid >= 0 ? '+' : ''}${resid} pp${extra})`;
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

  // --- Panel (b): Exact Base -> Medical L2 deltas ---
  const bx0 = 44, bx1 = 448, by0 = 252, by1 = 18;
  const dxMin = -7.5, dxMax = 8.0, dyMin = -6.0, dyMax = 4.6;
  const dx = v => bx0 + ((v - dxMin) / (dxMax - dxMin)) * (bx1 - bx0);
  const dy = v => by0 - ((v - dyMin) / (dyMax - dyMin)) * (by0 - by1);
  const zx = dx(0), zy = dy(0);

  let dSvg = '<svg class="scatter-svg" viewBox="0 0 470 294" role="img" aria-label="Exact Base to Medical L2 changes across 8 pairs">';
  // Quadrant fills
  dSvg += `<rect x="${zx.toFixed(1)}" y="${by1}" width="${(bx1 - zx).toFixed(1)}" height="${(zy - by1).toFixed(1)}" fill="#edf8f2"/>` +
    `<rect x="${zx.toFixed(1)}" y="${zy.toFixed(1)}" width="${(bx1 - zx).toFixed(1)}" height="${(by0 - zy).toFixed(1)}" fill="#fdf6ee"/>` +
    `<rect x="${bx0}" y="${zy.toFixed(1)}" width="${(zx - bx0).toFixed(1)}" height="${(by0 - zy).toFixed(1)}" fill="#fdf2f2"/>`;

  // Quadrant annotations
  dSvg += `<text x="${bx1 - 7}" y="${by1 + 14}" text-anchor="end" font-size="9.5" font-weight="700" font-style="italic" fill="#228b5d">Both positive (1/8: Lingshu-32B)</text>` +
    `<text x="${bx1 - 7}" y="${by0 - 7}" text-anchor="end" font-size="9.5" font-style="italic" fill="#9a5811">Closed VG ≥ 0, open L2 ≤ 0</text>` +
    `<text x="${bx0 + 7}" y="${by0 - 7}" text-anchor="start" font-size="9.5" font-style="italic" fill="#992e2a">Both negative</text>`;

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
  dSvg += `<text x="${(bx0 + bx1) / 2}" y="286" text-anchor="middle" font-size="10.5" fill="#475569">Closed MCQ change vs. base (ΔL2 VG, pp)</text>` +
    `<text x="13" y="${(by0 + by1) / 2}" text-anchor="middle" font-size="10.5" fill="#475569" transform="rotate(-90 13 ${(by0 + by1) / 2})">Open VQA change vs. base (ΔL2, pp)</text>`;

  MED_PAIRS.forEach(p => {
    const cx = dx(p.dVg), cy = dy(p.dOpen);
    const tipTxt = `${p.base} → ${p.med} · Open ΔL2: ${p.dOpen >= 0 ? '+' : ''}${Math.round(p.dOpen)} pp ${p.openCi} · Closed ΔL2 VG: ${p.dVg >= 0 ? '+' : ''}${Math.round(p.dVg)} pp ${p.vgCi} · Format DiD: +${Math.round(p.did)} pp`;
    const attr = `data-pair-med="${p.med}" data-tip="${tipTxt}"`;
    if (p.recipe === 'sft') {
      dSvg += `<polygon class="pt-dot" points="${cx.toFixed(1)},${(cy - 6.8).toFixed(1)} ${(cx + 6.8).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${(cy + 6.8).toFixed(1)} ${(cx - 6.8).toFixed(1)},${cy.toFixed(1)}" fill="#d48024" stroke="#fff" stroke-width="1.6" ${attr}/>`;
    } else {
      dSvg += `<rect class="pt-dot" x="${(cx - 5.4).toFixed(1)}" y="${(cy - 5.4).toFixed(1)}" width="10.8" height="10.8" rx="1.6" fill="#475569" stroke="#fff" stroke-width="1.6" ${attr}/>`;
    }
    dSvg += `<text class="pt-lbl" data-lbl-pair="${p.med}" x="${(cx + p.lx).toFixed(1)}" y="${(cy + p.ly).toFixed(1)}" text-anchor="${p.anchor}">${p.short}</text>`;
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

// 2-tab switcher for Findings
const findingTabs = [...document.querySelectorAll('.seg-tab[role="tab"]')];
findingTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    findingTabs.forEach(t => {
      const active = t === tab;
      t.setAttribute('aria-selected', active);
      document.getElementById(t.getAttribute('aria-controls')).hidden = !active;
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
showPair(0);
renderWeightMatrix();
playStagedReveal();
showCase(0);
startCaseCycle();
renderArchetypes();
renderOncology();
renderPatterns();
