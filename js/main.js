const OUTCOMES = [
  ['full', 'Full hit', '#2470b3'],
  ['stop', 'Safe coarse stop', '#1f9e89'],
  ['sib', 'Wrong sibling', '#d48024'],
  ['wrongL0', 'Wrong at L0', '#b8433e'],
  ['rest', 'Off-taxonomy, hedged, or no answer', '#8a7fc4'],
];
const COLUMNS = ['l0', 'l1', 'l2', 'full', 'mcq', 'falseBenign'];
let tier = 'all', sortKey = 'full', ascending = false;

function render() {
  const shown = MODELS.filter(m => tier === 'all' || m.tier === tier)
    .sort((a, b) => (ascending ? 1 : -1) * (a[sortKey] - b[sortKey]));
  const best = {};
  for (const k of COLUMNS) {
    best[k] = (k === 'falseBenign' ? Math.min : Math.max)(...shown.map(m => m[k]));
  }
  document.querySelector('#board tbody').innerHTML = shown.map(m =>
    `<tr><td><span class="dot ${m.tier}" title="${m.tier}"></span>${m.name}</td>` +
    COLUMNS.map(k => `<td class="${m[k] === best[k] ? 'best' : ''}">${m[k].toFixed(1)}</td>`).join('') +
    '</tr>').join('');

  document.querySelector('#stacks').innerHTML = shown.map(m => {
    const values = { ...m, rest: m.off + m.hedged };
    return `<div class="stack-row"><span>${m.name}</span><div class="bar">` +
      OUTCOMES.map(([key, label, color]) =>
        `<div class="seg" tabindex="0" style="flex:${values[key]} 0 0;background:${color}" ` +
        `data-tip="${m.name}: ${label} ${values[key].toFixed(1)}%" aria-label="${label} ${values[key].toFixed(1)}%">` +
        `${values[key] >= 12 ? Math.round(values[key]) : ''}</div>`).join('') +
      '</div></div>';
  }).join('');
}

document.querySelectorAll('[data-tier]').forEach(button => button.addEventListener('click', () => {
  tier = button.dataset.tier;
  document.querySelectorAll('[data-tier]').forEach(b => b.setAttribute('aria-pressed', b === button));
  render();
}));

document.querySelectorAll('th[data-key]').forEach(th => th.querySelector('button').addEventListener('click', () => {
  // First click puts the best models on top; a second click reverses.
  ascending = sortKey === th.dataset.key ? !ascending : th.dataset.low === 'true';
  sortKey = th.dataset.key;
  document.querySelectorAll('th[data-key]').forEach(h => h.removeAttribute('aria-sort'));
  th.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
  render();
}));

document.querySelector('#legend').innerHTML = OUTCOMES.map(([, label, color]) =>
  `<li><i style="background:${color}"></i>${label}</li>`).join('');

const tip = document.querySelector('#tip');
const stacks = document.querySelector('#stacks');
function showTip(el, x, y) {
  tip.textContent = el.dataset.tip;
  tip.hidden = false;
  tip.style.left = Math.min(x + 12, innerWidth - tip.offsetWidth - 8) + 'px';
  tip.style.top = (y + 14) + 'px';
}
stacks.addEventListener('mousemove', e => {
  if (e.target.dataset.tip) showTip(e.target, e.clientX, e.clientY); else tip.hidden = true;
});
stacks.addEventListener('focusin', e => {
  const box = e.target.getBoundingClientRect();
  if (e.target.dataset.tip) showTip(e.target, box.left, box.bottom);
});
stacks.addEventListener('mouseleave', () => tip.hidden = true);
stacks.addEventListener('focusout', () => tip.hidden = true);
addEventListener('scroll', () => tip.hidden = true, { passive: true });

const ANSWERS = {
  full: { tone: '#2470b3', picked: ['cancer', 'primary', 'hcc'], text: 'Correct at every level.' },
  coarse: { tone: '#178272', picked: ['cancer', 'primary'], text: 'Stops at a true parent. Still useful.' },
  sibling: { tone: '#b36a14', picked: ['cancer', 'primary', 'cca'], text: 'Wrong subtype: treatment would change.' },
  wrong: { tone: '#b8433e', picked: ['benign'], text: 'Called benign: the cancer is missed.' },
};
const GOLD = ['cancer', 'primary', 'hcc'];
const KEYS = Object.keys(ANSWERS);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dot = document.querySelector('#dot');
const playButton = document.querySelector('#play');
let current = 0, frame = 0, timer = 0, playing = !still;

// Waypoints the dot follows: into the root, down each edge, or across to the benign node.
function route(picked) {
  if (picked[0] === 'benign') {
    return { points: [[92, 2], [92, 25], [159, 25]], hits: [[2, 'benign']] };
  }
  const points = [[92, 2], [92, 25]], hits = [[1, 'cancer']];
  picked.slice(1).forEach(id => {
    const edge = document.querySelector('#e-' + id), length = edge.getTotalLength();
    for (let i = 0; i <= 20; i++) {
      const p = edge.getPointAtLength(length * i / 20);
      points.push([p.x, p.y]);
    }
    hits.push([points.length - 1, id]);
  });
  return { points, hits };
}

function showAnswer(index) {
  current = index;
  const key = KEYS[index], answer = ANSWERS[key];
  cancelAnimationFrame(frame);
  document.querySelector('.pipeline').style.setProperty('--tone', answer.tone);
  document.querySelectorAll('.tn, .te').forEach(el => {
    el.classList.toggle('gold-path', GOLD.includes(el.id.slice(2)));
    el.classList.remove('picked');
  });
  document.querySelectorAll('[data-answer]').forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.answer === key);
    b.classList.remove('done');
  });
  document.querySelector('#verdict').textContent = '';

  const { points, hits } = route(answer.picked);
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const total = lengths.at(-1), duration = still ? 0 : 1600, start = performance.now();
  function step(now) {
    const travelled = total * Math.min(1, duration ? (now - start) / duration : 1);
    let i = 1;
    while (i < points.length - 1 && lengths[i] < travelled) i++;
    const t = Math.max(0, Math.min(1, (travelled - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1)));
    dot.setAttribute('cx', points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t);
    dot.setAttribute('cy', points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t);
    hits.forEach(([at, id]) => {
      if (travelled >= lengths[at]) {
        document.querySelector('#t-' + id).classList.add('picked');
        document.querySelector('#e-' + id)?.classList.add('picked');
      }
    });
    if (travelled < total) {
      frame = requestAnimationFrame(step);
    } else {
      document.querySelector(`[data-answer="${key}"]`).classList.add('done');
      document.querySelector('#verdict').textContent = answer.text;
    }
  }
  step(start);
}

function setPlaying(value) {
  playing = value;
  clearInterval(timer);
  playButton.textContent = playing ? 'Pause' : 'Play';
  if (playing) timer = setInterval(() => showAnswer((current + 1) % KEYS.length), 3600);
}
playButton.addEventListener('click', () => setPlaying(!playing));
document.querySelectorAll('[data-answer]').forEach(button => button.addEventListener('click', () => {
  setPlaying(false);
  showAnswer(KEYS.indexOf(button.dataset.answer));
}));

const BASE = '#1f9e89', MED = '#d48024';
const legend = items => items.map(([label, color]) => `<li><i style="background:${color}"></i>${label}</li>`).join('');

function showPair(index) {
  const { base, med } = PAIRS[index];
  const series = [[base, BASE], [med, MED]];
  const xs = [90, 300, 510];
  const y = v => 250 - (v - 45) / 30 * 220;
  let out = '<svg viewBox="0 0 600 290" role="img" aria-label="Probe accuracy by stage">';
  for (const v of [55, 65, 75]) out += `<line x1="40" x2="590" y1="${y(v)}" y2="${y(v)}" stroke="#e6ebf2"/><text x="6" y="${y(v) + 4}">${v}%</text>`;
  out += `<line x1="40" x2="590" y1="${y(45.2)}" y2="${y(45.2)}" stroke="#8592a6" stroke-dasharray="5 4"/><text x="590" y="${y(45.2) - 6}" text-anchor="end">chance 45.2%</text>`;
  ['Vision encoder', 'Image tokens', 'Final token'].forEach((label, i) => out += `<text x="${xs[i]}" y="278" text-anchor="middle">${label}</text>`);
  series.forEach(([model, color], s) => {
    const values = [model.enc, model.img, model.last];
    out += `<polyline fill="none" stroke="${color}" stroke-width="2.5" points="${values.map((v, i) => xs[i] + ',' + y(v)).join(' ')}"/>`;
    values.forEach((v, i) => {
      const other = [series[1 - s][0].enc, series[1 - s][0].img, series[1 - s][0].last][i];
      const above = v > other || (v === other && s === 1);
      out += `<circle cx="${xs[i]}" cy="${y(v)}" r="5" fill="${color}" stroke="#fff" stroke-width="2"/>` +
        `<text class="val" x="${xs[i]}" y="${y(v) + (above ? -11 : 21)}" text-anchor="middle">${v.toFixed(1)}</text>`;
    });
  });
  document.querySelector('#trace-chart').innerHTML = out + '</svg>';
  document.querySelector('#trace-legend').innerHTML = legend([[base.name, BASE], [med.name, MED]]);
  document.querySelector('#said').innerHTML = series.map(([model, color]) =>
    `<div class="said-row">${model.name}<div class="said-bar"><i style="width:${model.open}%;background:${color}"></i><strong>${model.open.toFixed(1)}%</strong></div></div>`).join('');
  document.querySelectorAll('#pairs button').forEach((b, i) => b.setAttribute('aria-pressed', i === index));
}
document.querySelector('#pairs').innerHTML = PAIRS.map((p, i) => `<button type="button" data-pair="${i}">${p.med.name}</button>`).join('');
document.querySelectorAll('#pairs button').forEach(b => b.addEventListener('click', () => showPair(Number(b.dataset.pair))));

const STEPS = [
  ['free', 'Free generation', '#8a7fc4'],
  ['shuffled', 'Constrained, shuffled image', '#aab4c3'],
  ['native', 'Constrained, real image', '#2470b3'],
  ['probe', '4-shot probe', '#1f9e89'],
];
document.querySelector('#native-legend').innerHTML = legend(STEPS.map(([, label, color]) => [label, color]));
document.querySelector('#native').innerHTML = NATIVE.map(m => `<div class="card"><h4>${m.name}</h4>` +
  STEPS.map(([key, label, color]) =>
    `<div class="nbar" title="${label}"><i style="width:${m[key]}%;background:${color}" role="img" aria-label="${label}"></i>${m[key].toFixed(1)}%</div>`).join('') +
  '</div>').join('');

const copy = document.querySelector('#copy');
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(document.querySelector('#bib').textContent);
    copy.textContent = 'Copied';
  } catch {
    copy.textContent = 'Copy failed';
  }
  setTimeout(() => copy.textContent = 'Copy', 2000);
});

showAnswer(0);
setPlaying(playing);
showPair(0);
render();

const tabs = [...document.querySelectorAll('[role="tab"]')];
tabs.forEach(tab => tab.addEventListener('click', () => tabs.forEach(t => {
  t.setAttribute('aria-selected', t === tab);
  document.getElementById(t.getAttribute('aria-controls')).hidden = t !== tab;
})));
