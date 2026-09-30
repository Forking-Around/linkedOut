export class GentleRoar {
  private context?: AudioContext;

  arm(): void {
    this.context ??= new AudioContext();
    if (this.context.state === "suspended") void this.context.resume();
  }

  play(intensity: number, volume: number): void {
    if (!this.context || this.context.state !== "running") return;
    const duration = 0.35 + intensity * 0.35;
    const sampleRate = this.context.sampleRate;
    const buffer = this.context.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      const fade = Math.sin((Math.PI * i) / data.length);
      data[i] = (Math.random() * 2 - 1) * fade;
    }
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    source.buffer = buffer;
    filter.type = "lowpass";
    filter.frequency.value = 220 + intensity * 100;
    gain.gain.value = Math.min(0.25, volume * (0.4 + intensity * 0.6));
    source.connect(filter).connect(gain).connect(this.context.destination);
    source.start();
  }
}
