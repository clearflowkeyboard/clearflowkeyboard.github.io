const byId = id => document.getElementById(id);
const menu = byId('menu');
const nav = byId('nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => byId(link.hash.slice(1)));
function highlight() {
  const offset = menu.offsetWidth ? 64 : 8;
  let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= offset);
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = sections.length - 1;
  links.forEach((link, i) => {
    if (i === Math.max(0, active)) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', highlight, {passive:true});
addEventListener('resize', highlight);
highlight();

function keyboard(id, words) {
  const wide = id === 'qwerty';
  const rows = wide ? ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'] :
    ['QWCJ','YOHEVU','XRTALB','FSINDZ','PMGK'];
  const columns = wide ? 10 : 6;
  const step = wide ? 56 : 48;
  const width = columns * 50 + 12;
  const centers = {};
  let keys = '', labels = '', paths = '';
  rows.forEach((row, r) => {
    [...row].forEach((letter, c) => {
      const x = width / 2 + (c - (row.length - 1) / 2) * 50;
      const y = 6 + (r + .5) * step;
      centers[letter.toLowerCase()] = [x,y];
      const selected = words.some(word => word.includes(letter.toLowerCase()));
      keys += `<rect x="${x-23}" y="${y-step/2+2}" width="46" height="${step-4}" rx="7" fill="${selected?'#cdf6f2':'white'}"/>`;
      labels += `<text x="${x}" y="${y}" dy=".35em">${letter}</text>`;
    });
  });
  words.forEach((word, i) => {
    const points = [...word].map(letter => centers[letter].join(',')).join(' ');
    paths += `<polyline class="series${i}" points="${points}" />`;
  });
  byId(id).innerHTML = `<svg class="board" role="img" aria-label="${wide?'QWERTY':'ClearFlow'} keyboard, ${words.join(' and ')} swipe paths" viewBox="0 0 ${width} ${rows.length*step+12}">${keys}${paths}${labels}</svg>`;
}

function choices(id, render) {
  const buttons = [...byId(id).children];
  buttons.forEach((button, i) => {
    button.onclick = () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
      render(button.textContent.split(' / '), i);
    };
  });
  buttons[0].onclick();
}
choices('pairs', (words, i) => {
  keyboard('qwerty', words);
  keyboard('clearflow', words);
  byId('first').textContent = words[0];
  byId('second').textContent = words[1];
  byId('explain').textContent = [
    'On QWERTY, I and U are neighbors. On ClearFlow, “bit” moves down to I while “but” goes up to U.',
    'The direct QWERTY path from O to R already crosses U, so the lines overlap exactly. On ClearFlow, “our” takes a long detour to the right.',
    'On QWERTY, I and O are neighbors. On ClearFlow, “nit” starts left toward I while “not” angles up toward O.'
  ][i];
});

// Figure 12(c). The published crossover uses more precision than the displayed fits.
function learningCurve() {
  const chart = byId('curve');
  const width = Math.max(260, chart.clientWidth);
  const height = width < 480 ? 230 : 300;
  const x = hours => 34 + hours * (width - 52) / 20;
  const y = speed => height - speed * (height - 45) / 50;
  let svg = `<text x="1" y="15">Words per minute</text>
    <text x="${width/2}" y="${height+48}" text-anchor="middle">Hours of practice</text>`;
  for (let n = 0; n <= 50; n += 10) {
    svg += `<path stroke="#d7e4eb" d="M34 ${y(n)}H${x(20)}"/><text x="24" y="${y(n)+4}" text-anchor="end">${n}</text>`;
    if (n <= 40) svg += `<text x="${x(n/2)}" y="${height+21}" text-anchor="middle">${n/2}</text>`;
  }
  [[16.7,.34],[33.5,.064]].forEach(([a,b], i) => {
    const points = Array.from({length:501}, (_, j) => {
      const t = 20 * (j/500)**3;
      return x(t) + ',' + y(a * t**b);
    });
    svg += `<polyline class="series${i}" points="${points.join(' ')}"/>`;
  });
  svg += `<g transform="translate(${x(12.4)} ${y(39.4)})">
    <path d="M0 -27V${height-y(39.4)}" stroke="#294967" stroke-dasharray="3 3"/>
    <circle r="6" fill="#132e51" stroke="white" stroke-width="2"/>
    <text y="-33" text-anchor="middle" font-weight="bold">12.4 h · 39.4 WPM</text></g>`;
  chart.innerHTML = `<svg role="img" aria-label="Predicted crossover at 12.4 hours and 39.4 WPM. At 20 hours, ClearFlow reaches 46.25 WPM and QWERTY 40.57 WPM." viewBox="0 0 ${width} ${height+56}">${svg}</svg>`;
}
new ResizeObserver(learningCurve).observe(byId('curve'));

// Chrome may ignore download on file URLs. Use the same citation offline.
if (location.protocol === 'file:') {
  const bib = document.querySelector('a[download]');
  bib.download = 'ClearFlow-TOCHI.bib';
  bib.href = 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(`
@article{BiZhai2026ClearFlow,
  author = {Bi, Xiaojun and Zhai, Shumin},
  title = {{ClearFlow}: Computationally Optimized Soft Keyboard for Fast and Accurate Word-Gesture Input},
  journal = {ACM Transactions on Computer-Human Interaction},
  year = {2026},
  month = dec,
  doi = {10.1145/3877274},
  url = {https://dl.acm.org/doi/10.1145/3877274}
}
`.trimStart());
}
