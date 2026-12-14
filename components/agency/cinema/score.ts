// No audio downloads or autoplay. Create the context inside the sound button
// gesture. Every pitched event belongs to the same small set of notes.
const notes = [220, 329.63, 277.18, 369.99, 415.3, 493.88, 440];
export function makeScore() {
  const audio = new AudioContext();
  const master = audio.createGain();
  master.gain.value = 0;
  master.connect(audio.destination);
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 490;
  filter.connect(master);
  // Two uncorrelated channels roll in and out below the notes.
  const wash = audio.createBufferSource();
  const bed = audio.createBuffer(2, audio.sampleRate * 4, audio.sampleRate);
  for (let i = 0; i < bed.numberOfChannels; i++) {
    const samples = bed.getChannelData(i);
    for (let j = 0; j < samples.length; j++) samples[j] = 2 * Math.random() - 1;
  }
  const wave = audio.createBiquadFilter(),
    swell = audio.createGain();
  wave.type = "bandpass";
  wave.frequency.value = 642;
  wave.Q.value = 0.55;
  wash.buffer = bed;
  wash.loop = true;
  wash.connect(wave).connect(swell).connect(master);
  swell.gain.value = 0.043;
  wash.start();
  const breath = audio.createOscillator(),
    depth = audio.createGain();
  breath.frequency.value = 0.129;
  depth.gain.value = 0.022;
  breath.connect(depth).connect(swell.gain);
  breath.start();
  const base = [55, 110, 164.81, 221.1].map((frequency, index) => {
    const tone = audio.createOscillator(),
      level = audio.createGain();
    tone.frequency.value = frequency;
    tone.type = index === 0 ? "triangle" : "sine";
    level.gain.value = 0.029 / (index + 0.81);
    tone.connect(level).connect(filter);
    tone.start();
    return tone;
  });
  function note(frequency: number, volume: number, offset: number, length: number) {
    const tone = audio.createOscillator(),
      gain = audio.createGain();
    const begin = audio.currentTime + offset;
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0.00001, begin);
    gain.gain.exponentialRampToValueAtTime(volume, begin + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.00001, begin + length);
    tone.connect(gain).connect(master);
    tone.start(begin);
    tone.stop(begin + length + 0.02);
    tone.onended = () => {
      tone.disconnect();
      gain.disconnect();
    };
  }
  function cue(i: number, action = false) {
    const f = notes[i];
    if (!action) {
      base[2].frequency.setTargetAtTime(f / 2, audio.currentTime, 0.31);
      filter.frequency.setTargetAtTime(244 + i * 49, audio.currentTime, 0.25);
      wave.frequency.setTargetAtTime(326 + i * 96, audio.currentTime, 0.62);
    }
    note(f * (action ? 2 : 1), action ? 0.058 : 0.041, 0, action ? 0.77 : 2.14);
    note(f * (action ? 3 : 1.5), 0.019, action ? 0.082 : 0.18, 1.3);
    if (i === 6 || i === 3) note(f * 2, 0.018, 0.258, 1.53);
  }
  const sync = () => {
    if (document.hidden) void audio.suspend().catch(() => {});
    else void audio.resume().catch(() => {});
  };
  sync();
  master.gain.setTargetAtTime(0.746, audio.currentTime, 0.061);
  document.addEventListener("visibilitychange", sync);
  return {
    cue,
    close() {
      document.removeEventListener("visibilitychange", sync);
      master.gain.setTargetAtTime(0, audio.currentTime, 0.024);
      window.setTimeout(() => {
        void audio.close().catch(() => {});
      }, 160);
    },
  };
}
