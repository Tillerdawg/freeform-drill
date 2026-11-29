import { useEffect, useRef } from 'react';
import { countAt, timeAt } from '../engine/music';
import { playPlan } from '../engine/show';
import { audioTime, clickAt, countsToClick, wakeClick } from './click';

/**
 * Real-time playback: while `playing`, moves `t` (in counts) forward from where it is (see `playPlan`): at the tempos
 * (`tempo`: the second each count falls on, from tempoMap), or, with `music` (an audio element and its tapped counts),
 * following the recording, which plays along. `click`: at the tempos, a metronome click on every count, higher on these
 * counts (where sets land); null for none.
 */
export function usePlayback(
  playing: boolean, setPlaying: (p: boolean) => void, t: number, setT: (t: number) => void,
  tempo: number[], range: [number, number], loopRange: boolean, total: number,
  music?: { audio: HTMLAudioElement; taps: number[] } | null, click?: number[] | null,
) {
  const tRef = useRef(t);
  tRef.current = t;
  useEffect(() => {
    if (!playing) return;
    const plan = playPlan(tRef.current, range, total, loopRange);
    if (!plan) { setPlaying(false); return; }
    const { span, loop } = plan;
    let cur = plan.from, last = performance.now(), raf = 0;
    if (music) {
      const { audio, taps } = music;
      const seek = (c: number) => { audio.currentTime = Math.max(0, timeAt(taps, c)); };
      seek(cur);
      audio.play().catch(() => setPlaying(false)); // e.g. the browser blocked sound
      const tick = () => {
        cur = countAt(taps, audio.currentTime);
        if (cur >= span[1] || audio.ended) {
          if (loop && span[1] > span[0]) { seek(span[0]); cur = span[0]; } else { setT(span[1]); setPlaying(false); return; }
        }
        setT(Math.max(span[0], cur));
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => { cancelAnimationFrame(raf); audio.pause(); };
    }
    // At the tempos: keep time in seconds on the tempo map, so a tempo change lands exactly on its count.
    const accents = new Set(click ?? []);
    let sec = timeAt(tempo, cur), next = Math.ceil(cur);
    if (click) wakeClick();
    let origin = { audio: audioTime(), sec }; // second `sec` on the map is at audio time `audio`; every click is timed from here, so they're even
    const clicks = () => { // schedule the counts coming up in the next tenth of a second
      if (!click) return;
      const r = countsToClick(next, cur, countAt(tempo, sec + 0.1) - cur, span[1]);
      next = r.next;
      for (const { c } of r.counts) clickAt(origin.audio + timeAt(tempo, c) - origin.sec, accents.has(c));
    };
    clicks();
    const tick = (now: number) => {
      const dt = Math.max(0, now - last) / 1000; // a frame timestamp can precede the start time; never step backward
      last = now;
      sec += dt;
      cur = countAt(tempo, sec);
      if (cur >= span[1]) {
        if (!loop || span[1] <= span[0]) { setT(span[1]); setPlaying(false); return; }
        cur = span[0]; sec = timeAt(tempo, cur); next = Math.ceil(cur);
        origin = { audio: audioTime(), sec }; // looped back: start the timing over
      }
      clicks();
      setT(cur);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, tempo, range, loopRange, total, music, click]); // eslint-disable-line react-hooks/exhaustive-deps
}
