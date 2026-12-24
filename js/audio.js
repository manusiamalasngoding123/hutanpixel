// ============================================================================
// RPG Background Music (snowfall.wav)
// ============================================================================

const MusicSystem = (() => {
  const audio = new Audio('snowfall.wav');
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0.16;
  audio.load();

  let enabled = true;
  let isPlaying = false;

  function start() {
    if (!enabled || isPlaying) return;

    isPlaying = true;
    audio.play().catch((error) => {
      isPlaying = false;
      console.error('Tidak dapat memutar snowfall.wav:', error);
    });
  }

  function stop() {
    isPlaying = false;
    audio.pause();
  }

  function toggle() {
    enabled = !enabled;
    if (enabled) {
      start();
    } else {
      stop();
    }
    return enabled;
  }

  function unlockOnGesture() {
    if (enabled && !isPlaying) {
      start();
    }
  }

  return {
    start,
    stop,
    toggle,
    unlockOnGesture,
    isEnabled: () => enabled,
  };
})();
