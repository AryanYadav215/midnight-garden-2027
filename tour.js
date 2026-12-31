// Camera time is measured in the renderer's scene units. Both renderers take
// the same amount of real time and stop on the same story beats.
window.createGardenClock = function (duration, onCheckpoint) {
  const beats = [0, .33, .62];
  const millisecondsPerUnit = 22000 / duration;
  let next, origin;
  let held = null;
  return {
    reset() {
      next = 0;
      held = null;
      origin = performance.now();
    },
    read(now, reduced) {
      if (held !== null) return held;
      const time = reduced ? duration : Math.max(0, (now - origin) / millisecondsPerUnit);
      if (next < beats.length && time >= beats[next] * duration) {
        held = beats[next] * duration;
        onCheckpoint(next++);
        return held;
      }
      return time;
    },
    get paused() { return held !== null; },
    resume() {
      if (held === null) return false;
      origin = performance.now() - held * millisecondsPerUnit;
      held = null;
      return true;
    },
  };
};
