let ctx: AudioContext | null = null;

export function unlockAudio(): AudioContext {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

export function playChime() {
  const ac = unlockAudio();
  const master = ac.createGain();
  master.gain.value = 0.22;
  master.connect(ac.destination);

  [523.25, 659.25, 783.99].forEach((freq, i) => {
    const at = ac.currentTime + 0.05 + i * 0.2;
    for (const [ratio, level] of [
      [1, 1],
      [2, 0.2],
    ]) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = freq * ratio;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(level, at + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
      osc.connect(gain).connect(master);
      osc.start(at);
      osc.stop(at + 1.5);
    }
  });
}
