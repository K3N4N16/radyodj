// Lightweight browser PCM audio utilities for Gemini Live (16kHz in / 24kHz out)
// and SHOUTcast live mix output (44.1kHz stereo s16le).

export function computeRmsLevel(samples: Float32Array): number {
  if (!samples || samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    sum += s * s;
  }
  const rms = Math.sqrt(sum / samples.length);
  return Math.min(1, rms * 2.4);
}

export function resampleFloat32ToInt16Pcm(
  input: Float32Array,
  inputRate: number,
  targetRate = 16000
): Int16Array {
  if (!input || input.length === 0) return new Int16Array(0);
  if (inputRate === targetRate) {
    const out = new Int16Array(input.length);
    for (let i = 0; i < input.length; i++) {
      const s = Math.max(-1, Math.min(1, input[i]));
      out[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
    }
    return out;
  }

  const ratio = inputRate / targetRate;
  const outLength = Math.max(1, Math.floor(input.length / ratio));
  const out = new Int16Array(outLength);

  for (let i = 0; i < outLength; i++) {
    const srcPos = i * ratio;
    const idx = Math.floor(srcPos);
    const frac = srcPos - idx;
    const s0 = input[idx] ?? 0;
    const s1 = input[Math.min(input.length - 1, idx + 1)] ?? s0;
    const interpolated = s0 + (s1 - s0) * frac;
    const clamped = Math.max(-1, Math.min(1, interpolated));
    out[i] = clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
  }
  return out;
}

export function interleaveStereoToInt16Pcm(
  left: Float32Array,
  right: Float32Array,
  inputRate: number,
  targetRate = 44100
): ArrayBuffer {
  const framesIn = left.length;
  if (framesIn === 0) return new ArrayBuffer(0);

  const ratio = inputRate / targetRate;
  const framesOut = Math.max(1, Math.floor(framesIn / ratio));
  const buffer = new ArrayBuffer(framesOut * 4);
  const view = new DataView(buffer);

  for (let i = 0; i < framesOut; i++) {
    const srcPos = i * ratio;
    const idx = Math.floor(srcPos);
    const nextIdx = Math.min(framesIn - 1, idx + 1);
    const frac = srcPos - idx;

    const lSample = (left[idx] ?? 0) + ((left[nextIdx] ?? left[idx] ?? 0) - (left[idx] ?? 0)) * frac;
    const rSample =
      (right[idx] ?? left[idx] ?? 0) +
      ((right[nextIdx] ?? right[idx] ?? left[nextIdx] ?? 0) - (right[idx] ?? left[idx] ?? 0)) * frac;

    const lc = Math.max(-1, Math.min(1, lSample));
    const rc = Math.max(-1, Math.min(1, rSample));

    const lInt = lc < 0 ? Math.round(lc * 0x8000) : Math.round(lc * 0x7fff);
    const rInt = rc < 0 ? Math.round(rc * 0x8000) : Math.round(rc * 0x7fff);

    view.setInt16(i * 4, lInt, true);
    view.setInt16(i * 4 + 2, rInt, true);
  }

  return buffer;
}

export function int16ToBase64(samples: Int16Array): string {
  const bytes = new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, Math.min(bytes.length, i + chunkSize));
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary);
}

export function pcm24kBase64ToAudioBuffer(
  ctx: AudioContext,
  base64: string,
  sourceRate = 24000
): AudioBuffer | null {
  if (!base64) return null;
  try {
    const binary = atob(base64);
    const byteLen = binary.length - (binary.length % 2);
    if (byteLen <= 0) return null;
    const bytes = new Uint8Array(byteLen);
    for (let i = 0; i < byteLen; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const view = new DataView(bytes.buffer);
    const sampleCount = byteLen / 2;
    const audioBuffer = ctx.createBuffer(1, sampleCount, sourceRate);
    const channel = audioBuffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      channel[i] = view.getInt16(i * 2, true) / 32768;
    }
    return audioBuffer;
  } catch {
    return null;
  }
}

export function formatAudioClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
