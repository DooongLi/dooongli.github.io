const root = document.documentElement;
const theme = document.querySelector('#theme');
const search = document.querySelector('input[type=search]');
const year = document.querySelector('select');
const papers = [...document.querySelectorAll('article')];
const empty = document.querySelector('#empty');
const dark = () => root.dataset.theme === 'dark';

for (const value of new Set(papers.map(p => p.dataset.year))) {
  year.add(new Option(value, value));
}
function filter() {
  const q = search.value.trim().toLowerCase();
  for (const paper of papers) {
    paper.hidden = (year.value && paper.dataset.year !== year.value)
      || !paper.textContent.toLowerCase().includes(q);
  }
  const shown = papers.filter(paper => !paper.hidden);
  document.querySelector('sup').textContent = shown.length;
  document.querySelector('#equal').hidden = !shown.some(p => p.textContent.includes('*'));
  empty.hidden = !!shown.length;
}
empty.querySelector('button').onclick = () => {
  year.value = search.value = '';
  filter();
  search.focus();
};
search.oninput = year.onchange = filter;
document.querySelector('.filters').hidden = false;
filter();

function updateTheme() {
  theme.querySelector('use').setAttribute('href', dark() ? '#sun' : '#moon');
  theme.setAttribute('aria-pressed', String(dark()));
}
theme.onclick = () => {
  root.dataset.theme = dark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  updateTheme();
  render();
};
updateTheme();
theme.hidden = false;

const {sin, cos, PI} = Math;
const tau = 2 * PI;
const canvas = document.querySelector('#knot');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Sweep a rippled tube around a trefoil, sampling each circular section.
function curve(t) {
  const r = 2.05 + 0.88 * cos(3*t);
  return [r*cos(2*t), r*sin(2*t), 1.28*sin(3*t)];
}
function tube() {
  const points = [];
  for (let i = 0; i < 380; i++) {
    const t = i*tau/380;
    const [x,y,z] = curve(t);
    const [u,v,w] = curve(t+.001);
    const az = Math.atan2(v-y,u-x);
    const el = Math.atan2(w-z,Math.hypot(v-y,u-x));
    for (let j = 0; j < 76; j++) {
      const a = j*tau/76 + t*2;
      const r = .68 + .14*sin(5*t+.4) + .08*cos(4*a-5*t);
      const m = r*cos(a), n = r*sin(a);
      points.push([x-m*sin(az)-n*cos(az)*sin(el),
        y+m*cos(az)-n*sin(az)*sin(el),z+n*cos(el),j%8===0]);
    }
  }
  return points;
}
const points = tube();
let rx = 0, ry = 0;
function render() {
  // Never resize an intrinsically sized canvas in its own resize observer.
  if (!ctx || getComputedStyle(canvas).position !== 'absolute') return;
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = Math.min(width/7.8, height/7.15);
  const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  canvas.width = width*dpr;
  canvas.height = height*dpr;
  ctx.setTransform(scale*dpr,0,0,scale*dpr,width*dpr/2,height*dpr/2);
  const a = -.53+rx, b = .62+ry;
  const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
  ctx.fillStyle = dark() ? '#80aeff' : '#164af8';
  for (const [x,y,z,ridge] of points) {
    const u = x*ca-y*sa, v = x*sa+y*ca;
    const depth = (v*sb+z*cb+3.6)/7.2;
    const size = .015 + .024*depth + (ridge ? .008 : 0);
    ctx.globalAlpha = .14 + .83*depth*depth;
    ctx.fillRect(u*1.08, v*cb-z*sb, size, size);
  }
}
new ResizeObserver(render).observe(canvas);
let frame = 0;
function tilt(x,y) {
  if (reduced.matches) return;
  cancelAnimationFrame(frame);
  function tick() {
    rx += (x-rx)*.13;
    ry += (y-ry)*.13;
    render();
    if (Math.abs(x-rx)+Math.abs(y-ry) > .002) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
canvas.onpointermove = e => {
  if(e.pointerType === 'mouse') tilt((e.offsetX/canvas.clientWidth-.5)*.64,(e.offsetY/canvas.clientHeight-.5)*.55);
};
canvas.onpointerleave = () => tilt(0,0);

// Small, deterministic line studies for papers without a supplied figure.
function artwork(el) {
  const id = Number(el.dataset.art);
  const c = el.getContext('2d');
  const hue = [222,19,264,168,208,343,196,224,178,212,200,28,266,146,209,21,335,190,245,330,178,227][id];
  c.fillStyle = 'hsl('+hue+' 85% 95%)';
  c.fillRect(0,0,360,220);
  c.strokeStyle = 'hsl('+hue+' 83% 48% / .78)';
  c.lineWidth = 1.5;
  for (let i=0; i<42; i++) {
    const t = i/41;
    c.beginPath();
    if (id===7 || id%3===2) {
      for (let x=-1; x<362; x+=2) {
        const y=110+55*sin(x/68+t*3+id*.56)+40*cos(x/51-t*2)+48*(t-.5);
        c.lineTo(x,y);
      }
    } else if (id%3===1) {
      c.ellipse(180+66*cos(t*PI),110+28*sin(t*tau),89,35,t*3+id,0,tau);
    } else {
      const a=38+62*t, b=12+65*t;
      c.setTransform(1,0,0,1,180,110);
      c.rotate(.07*id*t);
      c.translate(-180,-110);
      c.moveTo(180-a,110-b);
      c.lineTo(180+b,110-a*.55);
      c.lineTo(180+a,110+b);
      c.lineTo(180-b,110+a*.55);
      c.closePath();
    }
    c.stroke();
  }
}
document.querySelectorAll('[data-art]').forEach(artwork);
