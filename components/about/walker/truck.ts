// The truck scene's journey. While it drives, the scene's "sc-travel" animations run at full speed;
// stopping slows them to a halt and starting speeds them back up (via playbackRate). The scene
// wrapper's data-mode (idle | driving | stopping | parked) drives the CSS: signposts and the Delhi sign.

export type TruckState = "idle" | "driving" | "stopping" | "parked";

const STOP_MS = 2200; // slowing to a halt
const DOOR_MS = 900; // pause after the halt before he gets out
const START_MS = 1000; // speeding back up

export function createTruck(scene: HTMLElement, onParked: () => void) {
  let state: TruckState = "parked";
  let rampTimer: ReturnType<typeof setInterval>;
  let stopTimer: ReturnType<typeof setTimeout>;

  const travel = () =>
    document.getAnimations().filter((a) => {
      const el = (a.effect as KeyframeEffect | null)?.target;
      return el instanceof Element && scene.contains(el) && !!el.closest(".sc-travel");
    });
  const setRate = (r: number) => travel().forEach((a) => (a.playbackRate = r));

  const ramp = (from: number, to: number, ms: number) => {
    clearInterval(rampTimer);
    const t0 = performance.now();
    rampTimer = setInterval(() => {
      const x = Math.min(1, (performance.now() - t0) / ms);
      setRate(from + (to - from) * x);
      if (x === 1) clearInterval(rampTimer);
    }, 50);
  };

  /** Jump straight to a state, with no ramp. */
  const set = (next: TruckState) => {
    state = next;
    scene.dataset.mode = next;
    if (next === "idle") travel().forEach((a) => (a.currentTime = 0)); // the first signpost always enters first
    setRate(next === "driving" ? 1 : 0);
  };

  return {
    get state() {
      return state;
    },
    set,
    /** About 90% of the scene is on screen: time for the truck to pull away. */
    inView: () => scene.getBoundingClientRect().bottom <= innerHeight + 30,
    startDriving() {
      state = "driving";
      scene.dataset.mode = "driving";
      ramp(0, 1, START_MS);
    },
    startStop() {
      state = "stopping";
      scene.dataset.mode = "stopping";
      ramp(1, 0, STOP_MS);
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => {
        set("parked");
        onParked();
      }, STOP_MS + DOOR_MS);
    },
    destroy() {
      clearInterval(rampTimer);
      clearTimeout(stopTimer);
    },
  };
}
