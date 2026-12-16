import { random } from '../../data'

// Original instrumental for the four players. A beat is the unit of time for
// both the musical arrangement and the lighting desk, including when muted.
export const secondsPerBeat = 60 / 112
const tau = Math.PI * 2
const tones = [
  // Bass root, three upper voices and colour note.
  [40, 55, 59, 62, 66],
  [36, 55, 59, 64, 67],
  [43, 55, 59, 62, 69],
  [38, 54, 57, 62, 64],
  [35, 54, 59, 62, 69],
  [45, 55, 60, 64, 71],
  [47, 54, 59, 63, 66],
]
const changes = [0, 1, 2, 3, 0, 4, 1, 3, 0, 1, 2, 3, 0, 4, 1, 3, 5, 0, 1, 3, 5, 0, 1, 6, 1, 2, 3, 0, 1, 2, 6, 6]
const tune = [
  [71, 74, 76, 79, 78, 74, 71, 69],
  [67, 71, 74, 76, 74, 71, 67, 66],
  [67, 71, 74, 79, 81, 79, 74, 71],
  [69, 74, 78, 76, 74, 69, 66, 62],
  [66, 71, 74, 78, 76, 74, 71, 66],
  [69, 72, 76, 79, 81, 76, 72, 71],
  [71, 75, 78, 81, 78, 75, 71, 66],
]

function samples(ctx: BaseAudioContext) {
  const rand = random(80821)
  const rate = 32000
  function sample(duration: number, wave: (t: number, i: number) => number) {
    const b = ctx.createBuffer(1, Math.ceil(duration * rate), rate)
    const a = b.getChannelData(0)
    for (let i = 0; i < a.length; i++) {
      const t = i / rate
      a[i] = wave(t, i) * Math.min(1, t * 2500, (duration - t) * 247)
    }
    return b
  }
  // Pitch drop from the beater, the tone of two snare heads and filtered noise.
  const kick = sample(0.54, (t) => {
    const skin = Math.sin(tau * (51 * t + 1.84 * (1 - Math.exp(-66 * t))))
    return Math.tanh(1.94 * skin) * Math.exp(-7.9 * t) + 0.19 * (rand() - 0.5) * Math.exp(-184 * t)
  })
  let low = 0
  const snare = sample(0.39, (t) => {
    const white = 2 * rand() - 1
    low += 0.28 * (white - low)
    const head = 0.59 * Math.sin(tau * (174 * t + 0.37 * (1 - Math.exp(-99 * t)))) + 0.23 * Math.sin(321 * tau * t)
    const noise = (white - 0.63 * low) * Math.exp(-14 * t)
    return head * Math.exp(-29 * t) + noise * 0.68
  })
  let last = 0
  const metal = sample(1.06, (t) => {
    const white = rand() * 2 - 1
    const hiss = white - last
    last = white
    const bells = Math.sin(5321 * tau * t) + Math.sin(6273 * tau * t) * 0.52 + Math.sin(7221 * tau * t) * 0.38
    return (0.28 * hiss + 0.11 * bells) * Math.exp(-3.8 * t)
  })
  const bass = sample(0.91, (t) => {
    const a = tau * 82.4069 * t + 0.088 * (1 - Math.exp(-89 * t))
    const pick = Math.exp(-15 * t) * (0.43 * Math.sin(5 * a) + 0.26 * Math.sin(8 * a))
    return (
      Math.tanh(1.71 * (Math.sin(a) + 0.34 * Math.sin(2 * a) + 0.13 * Math.sin(3 * a) + pick)) * Math.exp(-2 * t)
    )
  })
  // A plucked string with progressively damped upper partials. Two pickups hear
  // the attack a fraction of a cycle apart. The amp adds gentle saturation.
  const guitar = sample(1.91, (t) => {
    const a = tau * 329.628 * t + 0.088 * Math.sin(tau * 5.1 * t)
    const b = a * 1.0026
    const damping = Math.exp(-3.2 * t)
    const body = Math.sin(a) + 0.46 * Math.sin(b) + 0.343 * Math.sin(2 * a + 0.4)
    const attack =
      (0.44 * Math.sin(3 * a) + 0.25 * Math.sin(4 * b + 0.8) + 0.23 * Math.sin(7 * a) + 0.16 * Math.sin(11 * b)) *
      damping
    return Math.tanh(1.24 * (body + attack)) * Math.exp(-2.14 * t) * Math.min(1, t * 229)
  })
  const keys = sample(4.38, (t) => {
    const a = tau * 261.626 * t
    const f = 0.34 * Math.sin(2 * a + 0.2 * Math.sin(t * 5.3)) + 0.12 * Math.sin(3 * a)
    const body = 0.52 * Math.sin(a) + 0.37 * Math.sin(a * 0.9956) + 0.27 * Math.sin(a * 1.0066)
    return (body + f * Math.exp(-1.42 * t)) * Math.min(1, t * 17) * Math.exp(-0.68 * t)
  })
  return { kick, snare, metal, bass, guitar, keys }
}

function rig(ctx: BaseAudioContext) {
  const sounds = samples(ctx)
  const mix = ctx.createGain(),
    master = ctx.createGain(),
    filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = Math.min(14400, ctx.sampleRate * 0.47)
  filter.Q.value = 0.37
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -14
  limiter.knee.value = 12
  limiter.ratio.value = 4
  limiter.attack.value = 0.005
  limiter.release.value = 0.176
  master.gain.value = 0.001
  mix.connect(filter).connect(limiter).connect(master).connect(ctx.destination)
  const pan = (p: number) => {
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = p
    stereo.connect(mix)
    return stereo
  }
  const center = pan(0),
    sideL = pan(-0.51),
    sideR = pan(0.46),
    lead = pan(-0.17)
  const delay = ctx.createDelay(),
    feedback = ctx.createGain(),
    cut = ctx.createBiquadFilter()
  delay.delayTime.value = secondsPerBeat * 0.75
  feedback.gain.value = 0.24
  cut.frequency.value = 3260
  lead.connect(delay).connect(cut).connect(feedback)
  feedback.connect(sideR)
  feedback.connect(delay)
  // Short stereo room response. Local synthesis keeps the venue working offline.
  const hall = ctx.createConvolver(),
    wet = ctx.createGain(),
    rand = random(2137)
  const impulse = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 1.21), ctx.sampleRate)
  for (let i = 0; i < 2; i++) {
    const a = impulse.getChannelData(i)
    for (let k = 0; k < a.length; k++) {
      const t = k / ctx.sampleRate
      a[k] = t < 0.026 ? 0 : (rand() * 2 - 1) * Math.exp(-5.71 * t)
    }
  }
  hall.buffer = impulse
  wet.gain.value = 0.179
  mix.connect(hall).connect(wet).connect(filter)
  function play(
    out: AudioNode,
    buffer: AudioBuffer,
    at: number,
    volume: number,
    semitones = 0,
    length = 3,
    release = 0.04,
  ) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain()
    source.buffer = buffer
    const speed = 2 ** (semitones / 12)
    source.playbackRate.value = speed
    const end = at + Math.min(buffer.duration / speed, length)
    gain.gain.setValueAtTime(volume, at)
    gain.gain.setValueAtTime(volume, Math.max(at, end - release))
    gain.gain.exponentialRampToValueAtTime(0.00001, end)
    source.connect(gain).connect(out)
    source.start(at)
    source.stop(end + 0.002)
  }
  function pulse(step: number, at: number) {
    const bar = Math.floor(step / 16) % 32,
      i = step % 16
    const id = changes[bar],
      [root, a, b, c, d] = tones[id]
    const bridge = bar >= 16 && bar < 20
    const chorus = (bar >= 8 && bar < 16) || bar >= 24
    const fill = bar % 8 === 7
    const kick = i === 0 || (!bridge && (i === 6 || i === 10 || (i === 8 && chorus) || (i === 15 && bar % 2 === 1)))
    if (kick) play(center, sounds.kick, at, 0.52)
    if ((i === 4 && !bridge) || i === 12 || (bridge && i === 8) || (fill && i >= 14))
      play(center, sounds.snare, at + 0.007, i >= 14 ? 0.13 : 0.314, i === 14 ? 1 : 0)
    if (bar % 8 === 0 && i === 0) play(sideR, sounds.metal, at, 0.164, -4, 1.12, 0.277)
    if (i % 2 === 0 || (chorus && i % 4 === 3)) {
      const off = i % 4 === 2
      play(
        sideL,
        sounds.metal,
        at + (off ? 0.009 : 0),
        bridge ? 0.037 : off ? 0.115 : 0.068,
        (step % 5) * 0.31,
        off && chorus ? 0.183 : 0.074,
        0.052,
      )
    }
    const bass = [0, 3, 6, 8, 11, 14].indexOf(i)
    if (bass >= 0 && (!bridge || i % 8 === 0)) {
      const notes = [0, 12, 0, 7, 12, 7]
      const note = i === 14 && fill ? tones[changes[(bar + 1) % 32]][0] - 1 : root + notes[bass]
      play(center, sounds.bass, at + 0.002, 0.242, note - 40, bridge ? 0.88 : i % 8 === 0 ? 0.358 : 0.222, 0.048)
    }
    if (i === 0 || (i === 7 && chorus)) {
      for (const [j, note] of [a, b, c, d].entries()) {
        play(
          j % 2 ? sideR : sideL,
          sounds.keys,
          at + 0.008 * j,
          bridge ? 0.103 : 0.074,
          note - 60,
          i === 7 ? 1.15 : secondsPerBeat * 4,
          0.173,
        )
      }
    }
    if (i % 2 === 0 && !bridge) {
      const p = [a, b, c, a, d, c, b, c][i / 2]
      play(sideL, sounds.guitar, at, 0.062, p - 64, chorus ? 0.28 : 0.172, 0.067)
    }
    const phrase = tune[id]
    const onset = (chorus ? [0, 2, 3, 6, 8, 11, 12, 14] : bridge ? [0, 3, 9, 12] : [0, 3, 6, 10, 12, 14]).indexOf(i)
    if (onset >= 0) {
      const key = phrase[(onset + (bar % 4 === 3 ? 2 : 0)) % 8]
      const note = key + (bridge ? -12 : 0)
      play(lead, sounds.guitar, at + 0.012, 0.177, note - 64, i === 6 || bridge ? 0.47 : 0.293, 0.071)
      if (chorus && i % 4 === 0) play(sideR, sounds.guitar, at + 0.023, 0.077, note - 76, 0.34, 0.096)
    }
  }
  return { master, filter, pulse }
}

export function soundtrack() {
  let voice: { ctx: AudioContext; desk: ReturnType<typeof rig>; origin: number; next: number } | undefined
  let beat = 0
  const stop = () => {
    if (!voice) return
    const { ctx, desk } = voice
    voice = undefined
    desk.master.gain.cancelScheduledValues(ctx.currentTime)
    desk.master.gain.setTargetAtTime(0, ctx.currentTime, 0.014)
    window.setTimeout(() => {
      void ctx.close()
    }, 90)
  }
  function setAudio(enable: boolean) {
    if (!enable) {
      stop()
      return
    }
    if (voice || !window.AudioContext) return
    const ctx = new AudioContext()
    const desk = rig(ctx)
    voice = { ctx, desk, origin: ctx.currentTime - beat * secondsPerBeat, next: Math.ceil(beat * 4) }
    void ctx.resume().catch(() => {
      if (voice?.ctx === ctx) stop()
    })
  }
  function advance(dt: number, x: number, z: number) {
    if (!voice || voice.ctx.state !== 'running') {
      beat += dt / secondsPerBeat
      return beat
    }
    const v = voice,
      now = v.ctx.currentTime
    beat = Math.max(0, (now - v.origin) / secondsPerBeat)
    const lobby = taper((z - 28) / 6)
    const far = taper((Math.hypot(x, z) - 3) / 31)
    v.desk.master.gain.setTargetAtTime((0.44 - 0.171 * far) * (1 - 0.53 * lobby), now, 0.143)
    v.desk.filter.frequency.setTargetAtTime(
      Math.min(v.ctx.sampleRate * 0.47, 14800 - far * 7310 - lobby * 6100),
      now,
      0.15,
    )
    v.next = Math.max(v.next, Math.ceil(beat * 4))
    while (v.next < 4 * (beat + 0.348)) {
      v.desk.pulse(v.next, v.origin + (v.next * secondsPerBeat) / 4)
      v.next++
    }
    return beat
  }
  return { setAudio, advance, stop }
}
function taper(t: number) {
  return Math.min(1, Math.max(0, t))
}
