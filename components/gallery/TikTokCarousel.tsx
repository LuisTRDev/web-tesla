"use client";

import { useEffect, useRef, useState } from "react";
import SocialIcon from "@/components/ui/SocialIcon";
import type { TikTokDesign } from "@/data/tiktok";
import type { TikTokStats } from "@/types";

type Video = { id: string; url: string };

export default function TikTokCarousel({ videos, stats, profile, design }: { videos: Video[]; stats: TikTokStats; profile: string; design: TikTokDesign }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; scroll: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [overflow, setOverflow] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => setOverflow(element.scrollWidth > element.clientWidth + 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [videos.length]);

  useEffect(() => {
    if (!overflow || paused || dragging || keyboardFocus || reducedMotion) return;
    const timer = window.setInterval(() => {
      const element = track.current;
      if (!element || document.hidden) return;
      const max = element.scrollWidth - element.clientWidth;
      const card = element.firstElementChild as HTMLElement | null;
      const step = (card?.offsetWidth ?? 250) + 16;
      element.scrollTo({ left: element.scrollLeft >= max - 2 ? 0 : Math.min(max, element.scrollLeft + step), behavior: "smooth" });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [overflow, paused, dragging, keyboardFocus, reducedMotion]);

  if (!videos.length) return null;

  function move(direction: number) {
    const element = track.current;
    if (!element) return;
    const max = element.scrollWidth - element.clientWidth;
    const card = element.firstElementChild as HTMLElement | null;
    const step = (card?.offsetWidth ?? 250) + 16;
    const target = direction > 0 && element.scrollLeft >= max - 2 ? 0 : direction < 0 && element.scrollLeft <= 2 ? max : element.scrollLeft + direction * step;
    element.scrollTo({ left: target, behavior: reducedMotion ? "auto" : "smooth" });
  }

  return (
    <section className="mb-20" aria-labelledby="tiktok-title" onFocusCapture={(event) => setKeyboardFocus(event.target.matches(":focus-visible"))} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false); }}>
      <div className={`tiktok-design tiktok-design--${design} relative overflow-hidden rounded-panel border border-white/10 bg-gradient-to-br from-noche-700 via-noche-800 to-noche-900 p-5 sm:p-7 lg:p-8`}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rojo via-filamento to-arco" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-filamento/10 blur-3xl" />
        <div className="tiktok-header relative flex flex-wrap items-center justify-between gap-5 border-b border-white/10 pb-6">
          <div className="tiktok-identity flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-filamento/30 bg-white p-2 shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo-escudo.png" alt="" className="h-full w-full object-contain" />
            </div>
            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-filamento">Nuestra comunidad · Cañete</p><h2 id="tiktok-title" className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">La vida Tesla en TikTok</h2><p className="mt-1 text-sm text-white/65">@colegio.tesla.canete</p></div>
          </div>
          <div className="tiktok-stats flex flex-wrap items-center gap-5 sm:gap-7">
            {stats.followers !== null && <div><p className="font-display text-xl font-bold text-white">{stats.followers.toLocaleString("es-PE")}</p><p className="text-xs text-white/65">Seguidores</p></div>}
            {stats.likes !== null && <div><p className="font-display text-xl font-bold text-white">{stats.likes.toLocaleString("es-PE")}</p><p className="text-xs text-white/65">Me gusta</p></div>}
            <a href={profile} target="_blank" rel="noopener noreferrer" className="tiktok-follow inline-flex min-h-[44px] items-center gap-2 rounded-full bg-filamento px-5 text-sm font-bold text-noche transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-filamento">Seguir en TikTok <SocialIcon name="tiktok" className="h-4 w-4" /></a>
          </div>
        </div>
        <div className="tiktok-content relative pt-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-filamento">Momentos que nos unen</p><p className="mt-1 text-sm text-white/70">Descubre las experiencias de nuestra comunidad.</p></div>
            {overflow && <p className="text-xs font-medium text-white/60">Desliza para explorar <span aria-hidden="true">↔</span></p>}
          </div>
          <div ref={track} className="tiktok-track no-scrollbar flex gap-4 overflow-x-auto pb-2" aria-label="Videos de TikTok" onPointerDown={(event) => { if (overflow) setDragging(true); if (event.pointerType === "mouse" && event.button === 0 && overflow) { drag.current = { x: event.clientX, scroll: event.currentTarget.scrollLeft, moved: false }; suppressClick.current = false; } }} onPointerMove={(event) => { const start = drag.current; if (!start) return; const delta = event.clientX - start.x; if (Math.abs(delta) > 6) { start.moved = true; suppressClick.current = true; event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.scrollLeft = start.scroll - delta; } }} onPointerUp={() => { drag.current = null; setDragging(false); }} onPointerCancel={() => { drag.current = null; setDragging(false); }} onPointerLeave={(event) => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) { drag.current = null; setDragging(false); } }} onClickCapture={(event) => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; } }}>
            {videos.map((video, index) => (
              <div key={`${video.id}-${index}`} className="tiktok-card group relative aspect-[9/16] w-[67vw] max-w-[250px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-noche-900 shadow-xl">
                <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/70"><SocialIcon name="tiktok" className="h-12 w-12" /><span>Ver video en TikTok</span></div>
                <iframe title={`Vista previa del video ${index + 1} de TikTok`} src={`https://www.tiktok.com/player/v1/${video.id}?controls=0&description=0&music_info=0`} loading="lazy" tabIndex={-1} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full border-0" />
                <a href={video.url} target="_blank" rel="noopener noreferrer" draggable={false} aria-label={`Ver video ${index + 1} del colegio en TikTok (abre otra pestaña)`} className="absolute inset-0 flex items-center justify-center focus-visible:outline focus-visible:outline-4 focus-visible:outline-filamento focus-visible:outline-offset-[-4px]">
                  <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-black/60 pl-1 text-2xl text-white transition-transform group-hover:scale-110">▶</span>
                  <span aria-hidden="true" className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-noche-900/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">Ver en TikTok ↗</span>
                </a>
              </div>
            ))}
          </div>
          {overflow && <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-white/60">Explora los videos a tu ritmo</p><div className="flex items-center gap-2">{!reducedMotion && <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Reanudar desplazamiento automático" : "Pausar desplazamiento automático"} className="min-h-[44px] rounded-full px-3 text-xs font-semibold text-white/80 hover:bg-white/10">{paused ? "▶ Reanudar" : "Ⅱ Pausar"}</button>}<button type="button" onClick={() => move(-1)} aria-label="Videos anteriores" className="h-11 w-11 rounded-full border border-white/25 text-xl text-white hover:border-filamento hover:text-filamento">←</button><button type="button" onClick={() => move(1)} aria-label="Videos siguientes" className="h-11 w-11 rounded-full border border-white/25 text-xl text-white hover:border-filamento hover:text-filamento">→</button></div></div>}
        </div>
      </div>
    </section>
  );
}
