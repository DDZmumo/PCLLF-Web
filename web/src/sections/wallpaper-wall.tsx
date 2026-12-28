import { memo } from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { WALL_ROWS } from '../data/tour.ts';
import '../styles/wallpaper-wall.css';

// Repeat the surrounding rows outside the frame so the camera can bank freely.
const Ribbon = memo(function Ribbon({ row }: { row: number }) {
  const files = WALL_ROWS[(row + WALL_ROWS.length) % WALL_ROWS.length]!;
  return <>{files.map((id, index) => {
    const col = index - 3;
    const src = id === 'workbench' ? 'img/workbench.webp' : `wpf/${id}.webp`;
    return <div key={id} className="wall-slot" style={{
      transform: `translateX(${col * 105.5}%)`,
      animationDelay: `${(col - 3.5) * 3.2}s`,
    }}>
      <Img alt="" src={staticFile(src)} className="wall-window"
        style={{ animationDelay: `${-(col * 0.94 + row * 0.67 + 9)}s` }} />
    </div>;
  })}</>;
});

interface WallProps {
  width: number;
  height: number;
  size: number;
  portrait: boolean;
  x: number;
  y: number;
  fade: number;
  pull: number;
  leave: number;
  settled: boolean;
}

/** Remotion owns the reversible pullback and exit. Only the idle dolly loops. */
export function WallpaperWall({ width, height, size, portrait, x, y, fade, pull, leave, settled }: WallProps) {
  const tile = Math.max(width * .3, Math.min(width * (portrait ? .74 : .35), height * .62));
  const radius = portrait ? 4 : 3;
  const zoom = 1 + (size / tile - 1) * (1 - pull) + leave * .47;
  const focal = Math.max(width * 1.06, height * 1.5);
  return <AbsoluteFill className="wall-stage" data-settled={settled} style={{ opacity: fade }}>
    <div className="wall-camera" style={{
      width: tile, height: tile * 736 / 1256,
      left: x + (width / 2 - x) * pull - leave * width * .23,
      top: y + (height / 2 - y) * pull - leave * height * .25,
      transform: `translate(-50%, -50%) perspective(${focal}px) rotateZ(${-7 * pull + 15 * leave}deg)
        rotateX(${(portrait ? 12 : 23) * pull - 12 * leave}deg) rotateY(${-9 * pull + 17 * leave}deg) scale(${zoom})`,
    }}>
      <div className="wall-flight">
        {Array.from({ length: radius * 2 + 1 }, (_, i) => {
          const row = i - radius;
          const direction = row % 2 === 0 ? 1 : -1;
          const open = Math.max(0, (pull - Math.abs(row) * .08) / (1 - Math.abs(row) * .08));
          const slide = row === 0 ? 0 : direction * (1 - open) * width * .68;
          return <div key={row} className="wall-lane" style={{
            opacity: row === 0 ? 1 : open,
            transform: `translate3d(${slide + direction * leave * tile * .55}px, ${row * 107.5}%, ${-120 * (1 - open)}px)`,
          }}>
            <Ribbon row={row} />
          </div>;
        })}
      </div>
    </div>
  </AbsoluteFill>;
}
