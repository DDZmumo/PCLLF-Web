import { h } from '../lib/dom.ts';

/** Draw only on discovery. Keep the low-resolution landscape crisp in the saved PNG. */
export function drawPostcard() {
  const landscape = h('canvas', { width: 320, height: 160 });
  const ctx = landscape.getContext('2d')!;
  let seed = 427;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function block(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  const sky = ctx.createLinearGradient(0, 0, 0, 110);
  sky.addColorStop(0, '#181b49');
  sky.addColorStop(.45, '#56559e');
  sky.addColorStop(.72, '#d178a0');
  sky.addColorStop(1, '#ffc292');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 320, 110);
  for (let i = 0; i < 220; i++) {
    const x = random() * 320, y = random() * 74;
    block(x, y, 1, 1, i % 3 ? '#fff5fa7a' : '#ffefc9');
    if (i % 23 === 0) {
      block(x - 1, y, 3, 1, '#ffffffbb');
      block(x, y - 2, 1, 5, '#fff5faba');
    }
  }
  for (let i = 0; i < 34; i++) {
    block(random() * 320, 50 + random() * 35, 6 + random() * 55, 1 + random() * 2, '#ffd9d22c');
  }
  // Two trails crossing the same sky.
  for (const [x, y, color] of [[174, 40, '#85fffa'], [203, 44, '#ffa5c0']] as const) {
    for (let i = 0; i < 52; i++) {
      ctx.globalAlpha = (1 - i / 52) ** 2;
      block(x + i, y - i * .51, 1, 2, color);
    }
    ctx.globalAlpha = 1;
    block(x - 1, y, 3, 2, '#fffbea');
  }
  function pine(x: number, y: number, size: number, ink: string) {
    block(x - 1, y - size, 2, size, ink);
    for (let i = 0; i < size * .87; i++) {
      const spread = Math.floor(i * .23 * (1 - .32 * ((i % 7) / 7)));
      block(x - spread, y - size + i, 2 * spread + 1, 1, ink);
    }
  }
  for (const [layer, color] of ['#85538d', '#503b77', '#312b59'].entries()) {
    for (let x = 0; x < 320; x++) {
      const y = 78 + layer * 9 + 8 * Math.cos(.035 * x + layer) + 5 * Math.sin(x * .094 + layer * 3) + random() * 2;
      block(x, y, 1, 112 - y, color);
      if (layer === 2 && random() < .25) pine(x, y + 2, 4 + random() * 8, color);
    }
  }
  const night = '#15152f';
  for (let x = 0; x < 320; x++) {
    const y = Math.min(109, 93 + x * .22, 99 + (320 - x) * .14);
    block(x, y, 1, 112 - y, night);
    if ((x < 66 || x > 255) && random() < .22) pine(x, y + 3, 9 + random() * 37, night);
  }
  block(178, 104, 96, 6, night);
  block(208, 81, 40, 24, '#602e49');
  block(239, 70, 5, 13, '#351e40');
  for (let i = 0; i < 18; i++) {
    block(226 - i * 1.3, 66 + i, 5 + i * 2.6, 1, night);
    block(226 - i * 1.3, 66 + i, 3, 1, '#ffafad');
  }
  block(225, 90, 7, 15, '#281e42');
  for (const x of [212, 236]) {
    block(x - 2, 87, 12, 13, '#ee6c6255');
    block(x, 89, 8, 8, '#ffc66f');
    block(x + 4, 89, 1, 8, '#c96944');
    block(x, 93, 8, 1, '#c96944');
  }
  for (const [x, color] of [[219, '#ffa0cd'], [231, '#ff697c']] as const) {
    ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'].forEach((row, y) => {
      [...row].forEach((pixel, i) => { if (pixel === '1') block(x + i, 52 + y, 1, 1, color); });
    });
  }
  // Broken reflections on the lake.
  for (let y = 110; y < 160; y++) {
    const dx = Math.floor((random() - .5) * (y - 105) / 4);
    ctx.drawImage(landscape, 0, 218 - y, 320, 1, dx, y, 320, 1);
  }
  block(0, 110, 320, 50, '#1a194f99');
  for (let i = 0; i < 195; i++) {
    block(random() * 320, 111 + random() * 49, random() * 10, 1, '#ffbfd535');
  }
  for (let i = 0; i < 24; i++) {
    block((i % 2 ? 214 : 237) + random() * 7 - 4, 117 + random() * 16, random() * 6, 1, '#ffba74ad');
  }
  const card = h('canvas', { width: 1280, height: 640, role: 'img', 'aria-label': '夜幕下的湖边木屋，两盏灯亮着，两颗心悬在屋顶上' });
  const print = card.getContext('2d')!;
  print.imageSmoothingEnabled = false;
  print.drawImage(landscape, 0, 0, 1280, 640);
  print.fillStyle = '#fff4dc';
  print.font = 'bold 58px Consolas, monospace';
  print.fillText('hello world!', 64, 145);
  print.font = 'bold 24px Consolas, monospace';
  print.fillText('PCLLF  //  04.27', 66, 195);
  return card;
}
