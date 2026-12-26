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
  full: { states: ['hit', 'hit', 'hit'], text: 'Full hit: correct at every level.' },
  coarse: { states: ['hit', 'hit', ''], text: 'Safe coarse stop: a true ancestor, without committing to a subtype. It still helps guide workup.' },
  sibling: { states: ['hit', 'hit', 'near'], text: 'Wrong sibling: the right family but the wrong subtype, which would change treatment.' },
  wrong: { states: ['miss', 'miss', 'miss'], text: 'Wrong at L0: a benign lesion, so the cancer is missed altogether.' },
};
const MARKS = { hit: '✓ correct', near: '✗ wrong', miss: '✗ wrong', '': 'not stated' };
function showAnswer(key) {
  ANSWERS[key].states.forEach((state, i) => {
    document.querySelector('#n' + i).className = 'node ' + state;
    document.querySelector('#m' + i).textContent = MARKS[state];
  });
  document.querySelector('#verdict').textContent = ANSWERS[key].text;
  document.querySelectorAll('[data-answer]').forEach(b => b.setAttribute('aria-pressed', b.dataset.answer === key));
}
document.querySelectorAll('[data-answer]').forEach(b => b.addEventListener('click', () => showAnswer(b.dataset.answer)));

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

showAnswer('full');
render();
