/**
 * Mutable, render-loop friendly state shared between the DOM layer and the
 * WebGL layer. Written by DOM listeners / ScrollTrigger, read inside useFrame.
 * Never triggers React renders.
 */
export const sceneState = {
  /** continuous section index: 0 = hero, 1 = work, ... */
  camT: 0,
  /** smoothed scroll velocity, px/frame-ish (signed) */
  velocity: 0,
  pointer: { x: 0, y: 0 },
  pointerActive: false,
  /** true while a finger is on the screen (plus a brief settle tail) */
  touching: false,
  /** true when the most recent pointer input came from touch */
  isTouch: false,
  /** hovered project index or -1 */
  hover: -1,
  /** 0..1.4 pulse that decays inside the scene */
  surge: 0,
  /** set by the overlay when a case study is open */
  focus: 0,
  reducedMotion: false,
};

export function pulse(amount = 1) {
  sceneState.surge = Math.min(1.4, sceneState.surge + amount);
}
