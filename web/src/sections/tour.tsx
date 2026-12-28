import { Player, type PlayerRef } from '@remotion/player';
import { createRef } from 'react';
import { createRoot } from 'react-dom/client';
import { FRAMES_PER_STEP, SHOTS } from '../data/tour.ts';
import { CHAPTERS } from '../data/features.ts';
import { h, prefersReducedMotion } from '../lib/dom.ts';
import { pad2 } from '../lib/format.ts';
import { icon } from '../lib/icons.ts';
import { TourComposition, warmNextShot } from './composition.tsx';
import type { Navigator, SectionView } from './types.ts';

const LAST_FRAME = SHOTS.length * FRAMES_PER_STEP;

export function createTour(nav: Navigator): SectionView {
  const screen = h('div.tour-screen', { 'aria-hidden': 'true' });
  const player = createRef<PlayerRef>();
  const root = createRoot(screen);
  const previous = h('button.icon-btn', { type: 'button', 'aria-label': '上一镜' }, icon('back', 17));
  const next = h('button.icon-btn.is-flip', { type: 'button', 'aria-label': '下一镜' }, icon('back', 17));
  const status = h('span.tour-status', { 'aria-live': 'polite' });
  const motion = h('button.icon-btn.wall-toggle', { type: 'button', hidden: true });
  const details = h('button.tour-details', { type: 'button', 'aria-haspopup': 'dialog' });
  const track = SHOTS.map((shot, index) => {
    const button = h('button', { type: 'button', title: shot.title, 'aria-label': shot.title });
    button.addEventListener('click', () => nav.goTo('tour', index));
    return button;
  });
  const el = h('section.section.section-tour', { id: 'section-tour', 'aria-label': '滚动漫游' },
    screen,
    h('div.tour-controls.pe', {}, previous, status,
      h('nav.tour-track', { 'aria-label': '漫游镜头' }, ...track), motion, details, next),
  );

  let current = -1;
  let frame = 0;
  let raf = 0;
  let active = false;
  let renderedHeight = 0;
  let paused = false;

  function syncMotion() {
    const visible = SHOTS[current]?.id === 'wall' && !prefersReducedMotion();
    el.toggleAttribute('data-moving', visible && !paused && !document.hidden);
    motion.hidden = !visible;
    if (!visible) return;
    motion.title = paused ? '继续滚动壁纸墙' : '暂停滚动壁纸墙';
    motion.setAttribute('aria-label', motion.title);
    motion.replaceChildren(paused ? icon('play', 16) : h('i.wall-pause', { 'aria-hidden': true }));
  }
  motion.addEventListener('click', () => { paused = !paused; syncMotion(); });
  document.addEventListener('visibilitychange', syncMotion);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', syncMotion);

  function renderPlayer(): void {
    const { clientWidth, clientHeight } = screen;
    if (!clientWidth || !clientHeight) return;
    const height = Math.round(1600 * clientHeight / clientWidth);
    if (height === renderedHeight) return;
    renderedHeight = height;
    root.render(<Player ref={player} component={TourComposition}
      durationInFrames={LAST_FRAME + 1} fps={60} compositionWidth={1600} compositionHeight={height}
      style={{ width: '100%', height: '100%' }} initialFrame={frame}
      controls={false} autoPlay={false} clickToPlay={false} doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false} numberOfSharedAudioTags={0} />);
  }
  const resize = new ResizeObserver(() => { if (active) renderPlayer(); });
  resize.observe(screen);

  // Only the pager changes the destination. Keep the player paused and seek
  // over the distance still left, including mid-transition direction changes.
  function moveTo(target: number, snap: boolean): void {
    cancelAnimationFrame(raf);
    if (snap || prefersReducedMotion()) {
      frame = target;
      player.current?.seekTo(frame);
      return;
    }
    const start = frame;
    const duration = Math.max(160, Math.min(1050, Math.abs(target - start) * 15));
    let began: number | undefined;
    function advance(now: number): void {
      if (!player.current) {
        raf = requestAnimationFrame(advance);
        return;
      }
      began ??= now;
      const fraction = Math.min(1, (now - began) / duration);
      frame = Math.round(start + (target - start) * fraction);
      player.current.seekTo(frame);
      if (fraction < 1) raf = requestAnimationFrame(advance);
    }
    raf = requestAnimationFrame(advance);
  }

  previous.addEventListener('click', () => current === 0 ? nav.goTo('home') : nav.goTo('tour', current - 1));
  next.addEventListener('click', () => current === SHOTS.length - 1 ? nav.goTo('timeline') : nav.goTo('tour', current + 1));
  details.addEventListener('click', () => {
    const id = SHOTS[current]?.id;
    if (id === 'layers') return nav.goTo('anatomy');
    if (id === 'rail') return nav.goTo('anatomy', 3);
    if (!id) return;
    for (const [chapter, group] of CHAPTERS.entries()) {
      const item = group.items.findIndex((entry) => entry.scenes?.includes(id));
      if (item >= 0) return nav.goTo('features', chapter, item);
    }
    nav.goTo('features');
  });
  return {
    el,
    enter(index, direction) {
      const target = (index + 1) * FRAMES_PER_STEP;
      const startFromHome = !active && direction > 0 && index === 0;
      const jump = active ? Math.abs(index - current) > 1 : !startFromHome;
      if (startFromHome) {
        frame = 0;
        player.current?.seekTo(frame);
      }
      if (jump || prefersReducedMotion()) frame = target;
      active = true;
      current = index;
      syncMotion();
      renderPlayer();
      warmNextShot(index);
      moveTo(target, jump);
      const shot = SHOTS[index];
      status.textContent = `${pad2(index + 1)} / ${SHOTS.length}`;
      status.setAttribute('aria-label', `第 ${index + 1} 镜，${shot?.title}，${shot?.line}`);
      details.textContent = shot?.id === 'layers' || shot?.id === 'rail' ? '查看图层' : '功能详情';
      previous.setAttribute('aria-label', index === 0 ? '回到首页' : '上一镜');
      next.setAttribute('aria-label', index === SHOTS.length - 1 ? '查看更新' : '下一镜');
      track.forEach((button, i) => {
        button.classList.toggle('passed', i < index);
        button.setAttribute('aria-current', i === index ? 'step' : 'false');
      });
    },
    leave() {
      active = false;
      cancelAnimationFrame(raf);
    },
  };
}
