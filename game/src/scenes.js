// Scene definitions: six hand-tuned themes, each with twelve hidden
// differences. Items are generated deterministically from the theme seed so
// both panels always show the same picture except for the differences.

export const THEMES = [
  { name: 'Harbour Dawn', sky: ['#ffd9a0', '#ff9e7d'], ground: '#2e7ea6', accent: '#f2c14e', seed: 11 },
  { name: 'Market Morning', sky: ['#bfe3f2', '#e8f7d9'], ground: '#c98f4e', accent: '#d64545', seed: 23 },
  { name: 'Aquarium Deep', sky: ['#0b3d66', '#14719e'], ground: '#0a2e4f', accent: '#ffb703', seed: 37 },
  { name: 'Station Dusk', sky: ['#5b4b8a', '#e07a5f'], ground: '#3d405b', accent: '#f2cc8f', seed: 41 },
  { name: 'Garden Party', sky: ['#cdeffd', '#fef9c3'], ground: '#5da85f', accent: '#e56399', seed: 53 },
  { name: 'Night Fair', sky: ['#141b3d', '#3b2d6b'], ground: '#241f4e', accent: '#ffd60a', seed: 67 },
];

const PALETTE = ['#d64545', '#f2c14e', '#2a9d8f', '#4361ee', '#e56399',
  '#fb8500', '#7209b7', '#ffffff', '#264653', '#90be6d'];
const SHAPES = ['balloon', 'tree', 'house', 'boat', 'lamp', 'star',
  'fish', 'flower', 'kite', 'tent'];

function rng(seed) {
  let s = seed * 2654435761 >>> 0;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function buildScene(themeIndex) {
  const theme = THEMES[themeIndex % THEMES.length];
  const rand = rng(theme.seed);
  const items = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 8; col++) {
      items.push({
        x: 45 + col * 73 + rand() * 26,
        y: 95 + row * 92 + rand() * 30,
        size: 17 + rand() * 15,
        shape: SHAPES[Math.floor(rand() * SHAPES.length)],
        color: PALETTE[Math.floor(rand() * PALETTE.length)],
      });
    }
  }
  // twelve differences spread across the picture, each a different trick
  const order = items.map((_, i) => i)
    .sort((a, b) => ((a * 37 + theme.seed) % 41) - ((b * 37 + theme.seed) % 41));
  const diffs = order.slice(0, 12).map((itemIndex, k) => ({
    itemIndex,
    kind: ['color', 'shape', 'missing', 'bigger'][k % 4],
    x: items[itemIndex].x,
    y: items[itemIndex].y,
    r: 34,
  }));
  return { theme, items, diffs };
}

function drawShape(ctx, item, color, size) {
  const { x, y, shape } = item;
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(20,30,50,.55)';
  ctx.lineWidth = 2;
  if (shape === 'balloon') {
    ctx.beginPath(); ctx.ellipse(x, y - size * .4, size * .62, size * .8, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + size * .4); ctx.lineTo(x - 4, y + size); ctx.stroke();
  } else if (shape === 'tree') {
    ctx.fillRect(x - 3, y, 6, size);
    ctx.beginPath(); ctx.moveTo(x, y - size * 1.5); ctx.lineTo(x - size * .8, y + 4);
    ctx.lineTo(x + size * .8, y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (shape === 'house') {
    ctx.fillRect(x - size * .8, y - size * .2, size * 1.6, size * 1.1); ctx.strokeRect(x - size * .8, y - size * .2, size * 1.6, size * 1.1);
    ctx.beginPath(); ctx.moveTo(x - size, y - size * .2); ctx.lineTo(x, y - size * 1.2);
    ctx.lineTo(x + size, y - size * .2); ctx.closePath(); ctx.fillStyle = '#8d3b2f'; ctx.fill();
    ctx.fillStyle = '#fff3b0'; ctx.fillRect(x - 5, y + size * .25, 10, 12);
  } else if (shape === 'boat') {
    ctx.beginPath(); ctx.moveTo(x - size, y + size * .5); ctx.lineTo(x + size, y + size * .5);
    ctx.lineTo(x + size * .6, y + size); ctx.lineTo(x - size * .6, y + size); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + size * .5); ctx.lineTo(x, y - size * 1.3);
    ctx.lineTo(x + size * .8, y + size * .4); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  } else if (shape === 'lamp') {
    ctx.fillRect(x - 2, y - size * .4, 4, size * 1.4);
    ctx.beginPath(); ctx.arc(x, y - size * .7, size * .45, 0, 7); ctx.fillStyle = '#ffe66d'; ctx.fill(); ctx.stroke();
  } else if (shape === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 ? size * .45 : size;
      ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (shape === 'fish') {
    ctx.beginPath(); ctx.ellipse(x, y, size, size * .5, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + size * .8, y); ctx.lineTo(x + size * 1.4, y - size * .55);
    ctx.lineTo(x + size * 1.4, y + size * .55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#10243e'; ctx.beginPath(); ctx.arc(x - size * .45, y - 3, 3, 0, 7); ctx.fill();
  } else if (shape === 'flower') {
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * size * .55, y + Math.sin(a) * size * .55, size * .42, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(x, y, size * .38, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2d6a4f'; ctx.beginPath(); ctx.moveTo(x, y + size * .4); ctx.lineTo(x, y + size * 1.3); ctx.stroke();
  } else if (shape === 'kite') {
    ctx.beginPath(); ctx.moveTo(x, y - size); ctx.lineTo(x + size * .7, y);
    ctx.lineTo(x, y + size); ctx.lineTo(x - size * .7, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + size); ctx.quadraticCurveTo(x + 12, y + size * 1.5, x - 6, y + size * 1.9); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(x, y - size); ctx.lineTo(x - size, y + size);
    ctx.lineTo(x + size, y + size); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(16,36,62,.8)';
    ctx.beginPath(); ctx.moveTo(x, y - size * .1); ctx.lineTo(x - size * .38, y + size);
    ctx.lineTo(x + size * .38, y + size); ctx.closePath(); ctx.fill();
  }
}

export function drawScene(ctx, scene, side, found, hintIndex) {
  const { theme, items, diffs } = scene;
  const grad = ctx.createLinearGradient(0, 0, 0, 560);
  grad.addColorStop(0, theme.sky[0]);
  grad.addColorStop(1, theme.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 600, 560);
  ctx.fillStyle = theme.accent;
  ctx.beginPath(); ctx.arc(528, 62, 34, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (const [cx, cy] of [[90, 58], [250, 42], [410, 70]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46, 17, 0, 0, 7);
    ctx.ellipse(cx + 30, cy + 5, 34, 14, 0, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = theme.ground;
  ctx.fillRect(0, 472, 600, 88);
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  for (let i = 0; i < 12; i++) ctx.fillRect(18 + i * 50, 492 + (i % 3) * 18, 30, 4);

  const diffByItem = new Map(diffs.map((d, i) => [d.itemIndex, { ...d, index: i }]));
  items.forEach((item, i) => {
    const diff = diffByItem.get(i);
    if (side === 'right' && diff) {
      if (diff.kind === 'missing') return;
      if (diff.kind === 'color') {
        drawShape(ctx, item, PALETTE[(PALETTE.indexOf(item.color) + 3) % PALETTE.length], item.size);
        return;
      }
      if (diff.kind === 'shape') {
        drawShape(ctx, { ...item, shape: SHAPES[(SHAPES.indexOf(item.shape) + 4) % SHAPES.length] }, item.color, item.size);
        return;
      }
      if (diff.kind === 'bigger') {
        drawShape(ctx, item, item.color, item.size * 1.55);
        return;
      }
    }
    drawShape(ctx, item, item.color, item.size);
  });

  diffs.forEach((diff, i) => {
    if (found.has(i)) {
      ctx.strokeStyle = '#ffd60a';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(diff.x, diff.y, 30, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#d64545';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(diff.x, diff.y, 35, 0, 7); ctx.stroke();
    } else if (i === hintIndex) {
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.setLineDash([8, 7]);
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(diff.x, diff.y, 44, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
    }
  });
}
