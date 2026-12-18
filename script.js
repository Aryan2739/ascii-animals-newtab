const canvas = document.getElementById('asciiCanvas');
const ctx = canvas.getContext('2d');

const CELL = 12;
const CHARS = ['.', ':', '+', '*', '#', '@'];
let cols, rows, grid = [];
let mode = 'butterfly';
let entities = [];

// Dynamic greeting
const hr = new Date().getHours();
document.getElementById('greeting').textContent =
  hr < 5 ? 'Still up?' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';

// 15x13 Butterfly Sprite Map
const BUTTERFLY_SPRITE = [
  "000005000500000",
  "013300505003310",
  "134431050134431",
  "134432151234431",
  "123322151223321",
  "012221151122210",
  "000110050011000",
  "001232151232100",
  "012343252343210",
  "012332151233210",
  "001221050122100",
  "000100000001000"
];

const BF_COLORS = {
  '1': [29, 78, 216],
  '2': [37, 99, 235],
  '3': [56, 189, 248],
  '4': [224, 242, 254],
  '5': [15, 23, 42]
};

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  cols = Math.ceil(canvas.width / CELL);
  rows = Math.ceil(canvas.height / CELL);
  grid = new Array(cols * rows);
}
window.addEventListener('resize', resize);
resize();

function plotCell(gx, gy, r, g, b, alpha = 1) {
  const x = Math.round(gx);
  const y = Math.round(gy);
  if (x < 0 || x >= cols || y < 0 || y >= rows) return;
  const idx = y * cols + x;
  const existing = grid[idx];
  if (!existing || alpha >= existing.a) {
    grid[idx] = { r, g, b, a: alpha };
  }
}

class Creature {
  constructor() {
    this.x = Math.random() * cols;
    this.y = Math.random() * rows;
    this.angle = Math.random() * Math.PI * 2;
    this.baseSpeed = mode === 'butterfly' ? (0.18 + Math.random() * 0.12) : (0.15 + Math.random() * 0.1);
    this.speed = this.baseSpeed;
    this.phase = Math.random() * 100;
    this.scale = 0.75 + Math.random() * 0.55;
    this.variant = Math.random() > 0.35 ? 'calico' : 'orange';
    this.trail = [];
  }

  update() {
    this.phase += mode === 'butterfly' ? 0.18 : 0.11;

    if (mode === 'butterfly') {
      this.angle += Math.sin(this.phase * 0.35) * 0.04;
      const flutter = 0.7 + Math.abs(Math.sin(this.phase)) * 0.6;
      this.x += Math.cos(this.angle) * this.speed * flutter;
      this.y += Math.sin(this.angle) * this.speed * flutter;

      if (Math.random() < 0.25) {
        this.trail.push({ x: this.x, y: this.y, life: 1.0 });
      }
    } else if (mode === 'jellyfish') {
      const pulse = (Math.sin(this.phase) + 1.2) * 0.5;
      this.x += Math.cos(this.angle) * this.speed * pulse;
      this.y += Math.sin(this.angle) * this.speed * pulse;
    } else {
      this.angle += Math.sin(this.phase * 0.2) * 0.025;
      this.x += Math.cos(this.angle) * this.speed;
      this.y += Math.sin(this.angle) * this.speed;
    }

    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= 0.05;
      if (this.trail[i].life <= 0) this.trail.splice(i, 1);
    }

    const pad = 16;
    if (this.x < -pad) this.x = cols + pad;
    if (this.x > cols + pad) this.x = -pad;
    if (this.y < -pad) this.y = rows + pad;
    if (this.y > rows + pad) this.y = -pad;
  }

  drawButterfly() {
    this.trail.forEach(t => {
      plotCell(t.x, t.y, 56, 189, 248, t.life * 0.45);
    });

    const flap = 0.28 + 0.72 * Math.abs(Math.sin(this.phase));
    const rot = this.angle + Math.PI / 2;
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);

    const h = BUTTERFLY_SPRITE.length;
    const w = BUTTERFLY_SPRITE[0].length;

    for (let sy = 0; sy < h; sy += 0.55) {
      const rowStr = BUTTERFLY_SPRITE[Math.floor(sy)];
      for (let sx = 0; sx < w; sx += 0.55) {
        const cellType = rowStr[Math.floor(sx)];
        if (cellType === '0') continue;

        const lx = (sx - w / 2) * flap * this.scale;
        const ly = (sy - h / 2) * this.scale;

        const wx = this.x + (lx * cos - ly * sin);
        const wy = this.y + (lx * sin + ly * cos);

        const [r, g, b] = BF_COLORS[cellType];
        const alpha = cellType === '4' ? 1.0 : cellType === '3' ? 0.88 : cellType === '2' ? 0.72 : 0.5;
        plotCell(wx, wy, r, g, b, alpha);
      }
    }
  }

  drawKoi() {
    const segments = 14;
    for (let i = segments - 1; i >= 0; i--) {
      const t = i / segments;
      const wave = Math.sin(this.phase - i * 0.45) * (i * 0.22);
      const radius = (i < 3 ? (i * 0.6 + 1.2) : (1 - t) * 2.8) * this.scale;

      const backX = -i * 1.15 * this.scale;
      const backY = wave * this.scale;

      const cos = Math.cos(this.angle);
      const sin = Math.sin(this.angle);
      const cx = this.x + (backX * cos - backY * sin);
      const cy = this.y + (backX * sin + backY * cos);

      if (i === 3) {
        for (let side of [-1, 1]) {
          const fx = cx + Math.cos(this.angle + side * 1.3) * 2.4 * this.scale;
          const fy = cy + Math.sin(this.angle + side * 1.3) * 2.4 * this.scale;
          plotCell(fx, fy, 255, 255, 255, 0.55);
        }
      }

      let r = 255, g = 255, b = 255, a = 0.92;
      if (this.variant === 'calico') {
        if (i >= 1 && i <= 4) { r = 255; g = 55; b = 25; }
        else if (i === 7 || i === 8) { r = 45; g = 45; b = 55; a = 0.65; }
        else if (i > 11) { r = 255; g = 180; b = 150; a = 0.55; }
      } else {
        r = 255; g = i < 5 ? 140 : 75; b = 20;
        if (i > 11) a = 0.55;
      }

      for (let dy = -radius; dy <= radius; dy += 0.6) {
        for (let dx = -radius; dx <= radius; dx += 0.6) {
          if (dx * dx + dy * dy <= radius * radius) {
            plotCell(cx + dx, cy + dy, r, g, b, a);
          }
        }
      }
    }
  }

  drawJellyfish() {
    const rot = this.angle + Math.PI / 2;
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    const bellW = (3.8 + Math.sin(this.phase) * 0.9) * this.scale;
    const bellH = 2.8 * this.scale;

    for (let ly = -bellH; ly <= 0.5; ly += 0.55) {
      for (let lx = -bellW; lx <= bellW; lx += 0.55) {
        const norm = (lx * lx) / (bellW * bellW) + (ly * ly) / (bellH * bellH);
        if (norm <= 1) {
          const wx = this.x + (lx * cos - ly * sin);
          const wy = this.y + (lx * sin + ly * cos);
          const isCore = norm < 0.4;
          plotCell(wx, wy, isCore ? 240 : 192, isCore ? 171 : 132, 252, isCore ? 0.95 : 0.65);
        }
      }
    }

    for (let t = -2; t <= 2; t++) {
      for (let d = 1; d <= 8; d++) {
        const wave = Math.sin(this.phase * 1.2 - d * 0.5 + t) * 0.8;
        const lx = (t * 0.9 + wave) * this.scale;
        const ly = d * 0.95 * this.scale;
        const wx = this.x + (lx * cos - ly * sin);
        const wy = this.y + (lx * sin + ly * cos);
        plotCell(wx, wy, 147, 51, 234, Math.max(0.25, 0.75 - d * 0.07));
      }
    }
  }
}

function setMode(newMode) {
  mode = newMode;
  ['butterfly', 'koi', 'jellyfish'].forEach(m => {
    document.getElementById('btn-' + m).classList.toggle('active', m === mode);
  });
  const count = mode === 'butterfly' ? 14 : mode === 'koi' ? 12 : 10;
  entities = Array.from({ length: count }, () => new Creature());
}

// Attach button listeners without inline onclick (required for Extensions)
document.getElementById('btn-butterfly').addEventListener('click', () => setMode('butterfly'));
document.getElementById('btn-koi').addEventListener('click', () => setMode('koi'));
document.getElementById('btn-jellyfish').addEventListener('click', () => setMode('jellyfish'));

setMode('butterfly');

window.addEventListener('click', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON' || e.target.closest('button')) return;
  const gx = e.clientX / CELL;
  const gy = e.clientY / CELL;
  entities.forEach(ent => {
    ent.angle = Math.atan2(ent.y - gy, ent.x - gx);
    ent.speed = 0.75;
    setTimeout(() => { ent.speed = ent.baseSpeed; }, 650);
  });
});

function render() {
  grid.fill(null);

  entities.forEach(ent => {
    ent.update();
    if (mode === 'butterfly') ent.drawButterfly();
    else if (mode === 'koi') ent.drawKoi();
    else ent.drawJellyfish();
  });

  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.font = `bold ${CELL - 2}px "Courier New", Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cell = grid[y * cols + x];
      const px = x * CELL;
      const py = y * CELL;

      if (cell) {
        const { r, g, b, a } = cell;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a * 0.42})`;
        ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);

        const charIdx = Math.min(CHARS.length - 1, Math.floor(a * CHARS.length));
        ctx.fillStyle = a > 0.85 ? '#ffffff' : `rgb(${Math.min(255, r + 50)}, ${Math.min(255, g + 50)}, ${Math.min(255, b + 50)})`;
        ctx.fillText(CHARS[charIdx], px + CELL / 2, py + CELL / 2 + 1);
      } else {
        ctx.fillStyle = '#14141a';
        ctx.fillText('·', px + CELL / 2, py + CELL / 2);
      }
    }
  }

  requestAnimationFrame(render);
}
render();
