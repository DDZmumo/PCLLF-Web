import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FRAMES_PER_STEP, PANEL_SHOTS, SHOTS } from '../data/tour.ts';
import { MODEL_SIZE, SHEET_CLIP, SURFACES } from '../data/layers.ts';

// The same minimum-jerk curve as the original Remotion camera. Each pose is
// evaluated at an absolute frame, so going backwards retraces the same path.
function progress(t: number, start: number, end: number) {
  const u = interpolate(t, [start, end], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return u * u * u * (10 + u * (6 * u - 15));
}

const mix = (from: number, to: number, p: number) => from + (to - from) * p;
const capture = (file: string) => staticFile(`wpf/${file}.webp`);
const panelStart = SHOTS.length - PANEL_SHOTS.length;

const partDepth: Record<(typeof SURFACES)[number]['file'], number> = {
  sheet: -210, AccountCardSurface: 82, NavigationSurface: 82, frost: -72,
  ContextStrip: 46, PrimaryActions: 52, Grass: 211, InstanceNameText: 166,
  InstanceDescriptionText: 166, LaunchButton: 246, WindowControlsSurface: 28, recent: 125,
};

// Decode upcoming WPF captures while the preceding scene is on screen.
const upcoming: Record<string, string[]> = {
  classic: ['rail', ...Array.from({ length: 6 }, (_, i) => 'glyph' + i)],
  rail: Array.from({ length: 8 }, (_, i) => 'wall' + i),
  launch: Array.from({ length: 5 }, (_, i) => 'card' + i),
  wall: ['skin', 'wardrobe'],
  account: ['map', 'save'],
  skin: ['aerial', 'flight'],
  seed: ['tower', 'cut'],
  world: ['agent', 'agent-icon'],
  schematic: ['ask', 'inspect', 'reply'],
};

export function warmNextShot(index: number): void {
  const shot = SHOTS[index];
  if (!shot) return;
  const next = PANEL_SHOTS[index + 1 - panelStart];
  const files = next ? [next.file] : upcoming[shot.id] ?? [];
  if (next && 'from' in next) files.push(next.from);
  for (const file of files) {
    const image = new Image();
    image.fetchPriority = 'low';
    image.src = capture(file);
  }
}

const align = { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)' } as const;

function useLayout() {
  const { width, height } = useVideoConfig();
  const portrait = height > width * 0.85;
  const size = Math.min(width * (portrait ? 0.92 : 0.61), height * (portrait ? 0.87 : 1.38));
  return {
    width, height, portrait, size,
    x: width * (portrait ? 0.5 : 0.641),
    y: height * (portrait ? 0.607 : 0.5),
  };
}

type Layout = ReturnType<typeof useLayout>;

function Still({ file, style }: { file: string; style?: CSSProperties }) {
  return <Img src={capture(file)} style={{ position: 'absolute', width: '100%', display: 'block', ...style }} />;
}

function Panel({ file, x, y, width, angle = 0, opacity = 1, children, style }: {
  file: string;
  x: number;
  y: number;
  width: number;
  angle?: number;
  opacity?: number;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  return <div style={{ position: 'absolute', left: x, top: y, width, opacity,
    transform: `translate(-50%, -50%) perspective(2200px) rotateY(${angle}deg)`, ...style }}>
    <Still file={file} style={{ position: 'relative' }} />
    {children}
  </div>;
}

/** Poses 1–5. The real WPF rail travels with the wipe, then the same
 * controls separate in depth. Keep scale outside the camera rotations. */
function Workbench({ t, layout }: { t: number; layout: Layout }) {
  const { x, y, width, height, size, portrait } = layout;
  const opening = progress(t, 0, 1);
  const wipe = progress(t, 1.03, 1.95);
  const split = progress(t, 2, 3) - progress(t, 5, 5.74);
  const close = progress(t, 3, 4) - progress(t, 5, 5.72);
  const launch = progress(t, 4, 5) - progress(t, 5, 5.72);
  const rail = close - launch;
  const unfold = progress(t, 5.62, 6);
  const tilt = split - close;
  const normal = size / MODEL_SIZE.w * (1 - 0.19 * tilt);
  const zoomRail = Math.min((portrait ? height * 0.49 : height * 0.9) / 315, size / 185);
  const zoomLaunch = Math.min((portrait ? height * 0.56 : height * 0.82) / 321, size / 336);
  const zoom = normal * (1 - close) + zoomRail * rail + zoomLaunch * launch;
  const cameraX = mix(x, width * (portrait ? 0.5 : 0.335), close);
  const pivotX = mix(628, 32, close) + 209 * launch;
  const pivotY = mix(368, 227, close) + 113 * launch;
  const sweep = 1191 * (1 - wipe);
  const windowStyle: CSSProperties = {
    position: 'absolute', width: 1256, height: 736, left: cameraX, top: y,
    transformOrigin: '0 0', transformStyle: 'preserve-3d',
    transform: `scale(${zoom}) perspective(2450px) rotateZ(${-5 * tilt + 12 * rail - 4 * launch}deg)
      rotateX(${11 * tilt - 20 * rail + 8 * launch}deg) rotateY(${-37 * tilt + 23 * rail - 13 * launch}deg)
      translate3d(${-pivotX}px,${-pivotY}px,0)`,
  };
  return <AbsoluteFill style={{ opacity: (1 - unfold) * opening }}>
    {wipe < 1 && <Img src={staticFile('img/classic.webp')} style={{
      position: 'absolute', width: size * 0.94, top: y, left: x,
      transformOrigin: '14% 86%',
      transform: `translate(-50%, -50%) scale(${1 + 1.45 * (1 - opening)})`,
      clipPath: `inset(0 ${wipe * 100}% 0 0)`,
    }} />}
    <div style={windowStyle}>
      {wipe > 0 && <Img src={staticFile('img/workbench.webp')} style={{
        position: 'absolute', width: '100%', inset: 0, opacity: 1 - progress(t, 2, 2.29),
        clipPath: `inset(0 0 0 ${100 * (1 - wipe)}%)`,
      }} />}
      {SURFACES.map(({ file, layer, x: px, y: py, w, h }, i) => {
        const isRail = layer === 'rail' || layer === 'account';
        const isInstance = layer === 'instance';
        const depth = partDepth[file];
        const spread = progress(t, 2 + i * 0.012, 2.84 + i * 0.012) - progress(t, 5, 5.74);
        const dz = depth * spread * (1 - close) + (isInstance ? 12 * launch : isRail ? 10 * rail : -90 * close);
        const dx = isRail ? sweep - 60 * tilt : (isInstance ? 342 : layer === 'secondary' ? 132 : layer === 'recent' ? 255 : 0) * tilt;
        const op = isRail ? progress(t, 1, 1.12) : progress(t, 2, 2.18);
        const dim = isInstance ? 1 - rail : isRail ? 1 - launch : 1 - close * 0.76;
        const style: CSSProperties = {
          position: 'absolute', left: px, top: py, width: w, height: h,
          transform: `translate3d(${dx}px, ${layer === 'recent' ? 60 * tilt : 0}px, ${dz}px)`,
          opacity: op * dim,
          clipPath: layer === 'sheet' ? SHEET_CLIP : undefined,
        };
        if (layer !== 'rail') return <Still key={file} file={file} style={style} />;
        return <div key={file} style={{ ...style, transformStyle: 'preserve-3d' }}>
          <Still file="rail" />
          {[89.6, 142.4, 193.6, 246.4, 297.6, 350.4].map((top, n) => {
            const focus = Math.exp(-Math.pow((t - 3.33 - n * 0.116) / 0.12, 2));
            return <Still file={`glyph${n}`} key={n} style={{ left: 20.8, top, width: 22.4,
              transform: `translateZ(${rail * (4 + focus * 19)}px) scale(${1 + focus * 0.36})` }} />;
          })}
        </div>;
      })}
    </div>
    {t > 1.98 && t < 5.8 && <AbsoluteFill style={{ pointerEvents: 'none',
      background: 'linear-gradient(90deg,transparent 34%,#080b12e8 80%)', opacity: portrait ? 0 : close }} />}
  </AbsoluteFill>;
}

function Gallery({ t, layout }: { t: number; layout: Layout }) {
  const { width, height, portrait, size, y } = layout;
  const wall = progress(t, 5.55, 6);
  const deck = progress(t, 6, 7);
  const closet = progress(t, 7, 8);
  const exit = progress(t, 8, 9);
  const tile = Math.min(width * (portrait ? 0.455 : 0.32), height * (portrait ? 0.34 : 0.365));
  const tileY = portrait ? y : height * 0.58;
  return <>
    {t < 7 && <AbsoluteFill style={{ opacity: wall * (1 - deck) }}>
      {Array.from({ length: 9 }, (_, i) => {
        const col = i % 3 - 1;
        const row = Math.floor(i / 3) - 1;
        const amount = progress(t, 5.3 + i * 0.022, 6) - deck;
        const offset = row === 0 ? 1 : -1;
        const cx = width / 2 + col * tile * 1.075 + offset * (1 - amount) * width * 0.54;
        const cy = (portrait ? tileY : height * 0.611) + row * tile * 0.641 - Math.sin(amount * Math.PI) * 90;
        return <div key={i} style={{
          ...align, left: cx, top: cy, width: tile,
          transform: `translate(-50%, -50%) perspective(1800px) rotateY(${-col * 9}deg) rotateX(${-8 + row * 2}deg) rotateZ(-5deg)`,
        }}>
          <Img src={i === 4 ? staticFile('img/workbench.webp') : capture('wall' + (i < 4 ? i : i - 1))} style={{ width: '100%' }} />
        </div>;
      })}
    </AbsoluteFill>}
    {t > 6 && t < 8 && <AbsoluteFill style={{ opacity: progress(t, 6.1, 6.7) * (1 - closet) }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const pos = i - 2 + 1.55 * (1 - deck) - 1.2 * closet;
        const d = Math.abs(pos);
        const w = Math.min(size * 0.34, height * 0.38, width * 0.27);
        return <Still key={i} file={`card${i}`} style={{
          ...align, left: width / 2 + pos * w * 0.83, top: tileY + (1 - deck) * height * 0.44 - closet * height * 0.68,
          width: w, zIndex: 10 - Math.round(2 * d), opacity: Math.max(0, 1 - d * 0.22),
          transform: `translate(-50%, -50%) perspective(1900px) rotateY(${-pos * 19}deg) scale(${1 - d * 0.115})`,
        }} />;
      })}
    </AbsoluteFill>}
    {t > 7 && <Panel file="skin" x={layout.x} y={y + height * (1 - closet) - height * exit}
      width={size} opacity={closet * (1 - exit)} angle={-17 * (1 - closet)}>
      <Still file="wardrobe" style={{ inset: 0, opacity: progress(t, 7.6, 7.94) }} />
    </Panel>}
  </>;
}

function Worlds({ t, layout }: { t: number; layout: Layout }) {
  const { width, height, x, y, size, portrait } = layout;
  const enter = progress(t, 8, 9);
  const push = progress(t, 9, 9.72);
  const fly = progress(t, 9.56, 10);
  const pull = progress(t, 10, 10.7);
  const cut = progress(t, 10.65, 11);
  const exit = progress(t, 11, 12);
  const panorama = Math.max(width, height * 16 / 9);
  const scale = mix(size, panorama * 1.37, push);
  return <>
    {t < 9.8 && <Panel file="map" x={mix(x, width / 2 - scale * 0.1, push)}
      y={mix(y + height * (1 - enter), height / 2 - scale * 0.045, push)} width={scale}
      opacity={enter * (1 - progress(t, 9.51, 9.78))}>
      <Still file="save" style={{ inset: 0, clipPath: `circle(${progress(t,9,9.44) * 83}% at 60% 57%)` }} />
    </Panel>}
    {t > 9.35 && t < 10.8 && <Panel file="aerial"
      x={mix(width * 0.5, x - size * 0.11, pull)} y={mix(height / 2, y, pull)}
      width={mix(panorama * (1.22 - 0.22 * fly), size * 0.78, pull)}
      angle={-8 * (1 - fly)} opacity={progress(t, 9.37, 9.69) * (1 - progress(t, 10.4, 10.76))}>
      <Still file="flight" style={{ inset: 0, opacity: fly }} />
    </Panel>}
    {t > 10 && <Panel file="tower" x={mix(width / 2, x, pull) - exit * width} y={y}
      width={mix(panorama * 1.2, size, pull)} angle={exit * 37}
      opacity={progress(t, 10.28, 10.72) * (1 - exit)}>
      <Still file="cut" style={{ inset: 0, clipPath: `inset(0 0 ${100 - 100 * cut}% 0)` }} />
    </Panel>}
    {t > 9.5 && t < 10.6 && <AbsoluteFill style={{
      background: portrait ? 'linear-gradient(#060914b8,transparent 55%)' : 'linear-gradient(90deg,#040c1ac9,transparent 60%)',
      opacity: fly * (1 - progress(t, 10, 10.6)),
    }} />}
  </>;
}

function Assistant({ t, layout }: { t: number; layout: Layout }) {
  const { x, y, size, width, height, portrait } = layout;
  const enter = progress(t, 11, 12);
  const zoom = progress(t, 12, 12.62);
  const answer = progress(t, 12.59, 13);
  const exit = progress(t, 13, 13.85);
  return <>
    <Panel file="agent" x={x + width * (1 - enter) - zoom * size * 0.24} y={y + zoom * size * 0.17}
      width={size * (1 + zoom * 0.67)} angle={-32 * (1 - enter)} opacity={enter * (1 - zoom)} />
    {t > 12 && <AbsoluteFill style={{ opacity: zoom * (1 - exit), transform: `translateX(${exit * width}px)` }}>
      <Panel file="ask" x={x + size * 0.26} y={y - size * 0.157} width={size * 0.406} />
      <Panel file="inspect" x={x} y={y + size * 0.043} width={size * 0.93} opacity={1 - answer} />
      <Panel file="reply" x={x} y={y + size * 0.043} width={size * 0.93} opacity={answer}
        style={{ clipPath: `inset(0 ${(1 - answer) * 100}% 0 0)` }} />
      <span style={{ ...align, left: x, top: y + size * 0.21, color: '#b3bed0', fontSize: portrait ? 43 : 19 }}>LivingAgent · 示例对话</span>
    </AbsoluteFill>}
    {t < 12.55 && <Still file="agent-icon" style={{ ...align, width: portrait ? 140 : 105, borderRadius: '50%',
      left: portrait ? width / 2 : width * 0.18, top: portrait ? height * 0.064 : height * 0.28,
      opacity: enter * (1 - zoom) }} />}
  </>;
}

function Cards({ t, layout }: { t: number; layout: Layout }) {
  return <>{PANEL_SHOTS.map((shot, i) => {
    const age = t - (panelStart + i + 1);
    if (Math.abs(age) >= 1) return null;

    // Reach the viewing plane early so a second WPF state has time to appear.
    // The star map opens around its central node as the camera pulls back.
    const enter = 1 - progress(age, -1, -0.26);
    const exit = progress(age, 0, 0.86);
    const travel = exit - enter;
    const stars = shot.id === 'graph';
    const focus = 1 - progress(age, -0.58, 0);
    const reveal = progress(age, -0.43, -0.03);
    const arc = stars ? exit : travel;
    const x = layout.x + arc * layout.width * 1.08;
    const y = layout.y - Math.abs(arc) * layout.height * 0.34;
    // The login and Java captures are taller than the other WPF panels.
    const size = shot.id === 'login' || shot.id === 'java'
      ? Math.min(layout.size, layout.height * 1.19)
      : layout.size;
    const scale = stars ? 1 + 0.38 * focus - 0.32 * exit : 1 - 0.32 * Math.abs(travel);
    const style = {
      transform: `translate(-50%, -50%) perspective(2100px) rotateY(${-54 * arc}deg) rotateZ(${-10 * arc}deg)`,
      clipPath: stars && enter > 0 ? `circle(${76 * (1 - enter)}% at 50% 58%)` : undefined,
    };
    return <Panel key={shot.id} file={shot.file} x={x} y={y} width={size * scale}
      opacity={1 - progress(Math.abs(age), 0.61, 0.98)} style={style}>
      {'from' in shot && reveal < 1 && <Still file={shot.from} style={{
        inset: 0,
        clipPath: stars ? undefined : `inset(${reveal * 100}% 0 0)`,
        opacity: stars ? 1 - reveal : 1,
      }} />}
    </Panel>;
  })}</>;
}

function Captions({ t, layout }: { t: number; layout: Layout }) {
  const { width, height, portrait } = layout;
  return <>{SHOTS.map((shot, i) => {
    const age = t - (i + 1);
    if (Math.abs(age) >= 0.68) return null;
    const center = portrait || shot.id === 'wall' || shot.id === 'account';
    const right = shot.id === 'rail' || shot.id === 'launch';
    const cx = width * (center ? 0.5 : right ? 0.73 : 0.18);
    const cy = height * (portrait ? 0.205 : center ? 0.135 : 0.5);
    const opacity = progress(age, -0.63, -0.12) * (1 - progress(age, 0, 0.43));
    const second = progress(age, -0.42, 0);
    const fontSize = Math.min(portrait ? 110 : center ? 56 : 63, height * (center && !portrait ? 0.078 : 0.118));
    return <div key={shot.id} style={{ ...align, left: cx, top: cy, textAlign: 'center',
      color: '#f6f9ff', fontWeight: 700, fontSize, lineHeight: 1.26, whiteSpace: 'nowrap',
      letterSpacing: '-0.035em', textShadow: '0 4px 22px #040b1ea8', opacity,
      transform: `translate(-50%, -50%) translateY(${(1 - opacity) * (age < 0 ? 36 : -26)}px)`,
    }}>
      {shot.title}
      <div style={{ color: '#b4d4ff', fontSize: '0.8em', marginTop: '0.14em', opacity: second, transform: `translateY(${(1 - second) * 22}px)` }}>{shot.line}</div>
    </div>;
  })}</>;
}

export function TourComposition() {
  const t = useCurrentFrame() / FRAMES_PER_STEP;
  const layout = useLayout();
  return <AbsoluteFill style={{ overflow: 'hidden', fontFamily: 'var(--font-sans)' }}>
    {t < 6 && <Workbench t={t} layout={layout} />}
    {t > 5 && t < 9 && <Gallery t={t} layout={layout} />}
    {t > 8 && t < 12 && <Worlds t={t} layout={layout} />}
    {t > 11 && t < 14 && <Assistant t={t} layout={layout} />}
    {t > panelStart && <Cards t={t} layout={layout} />}
    <Captions t={t} layout={layout} />
  </AbsoluteFill>;
}
