import { EffectConfig } from "../types";

/**
 * Decodes a base64 string into a Uint8Array.
 */
export function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Creates a WAV Blob from raw PCM data.
 * Adds the necessary RIFF header.
 */
export function createWavBlob(decodedPcmData: Uint8Array, sampleRate: number, numChannels: number): Blob {
  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const dataSize = decodedPcmData.length;
  const bitsPerSample = 16;
  const blockAlign = numChannels * (bitsPerSample / 8);

  function writeString(view: DataView, offset: number, str: string) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  // Combine header and data
  return new Blob([header, decodedPcmData], { type: 'audio/wav' });
}

function createReverbImpulse(ctx: BaseAudioContext, duration: number = 2.0): AudioBuffer {
    const decay = duration;
    const rate = ctx.sampleRate;
    const length = rate * duration;
    const impulse = ctx.createBuffer(1, length, rate);
    const impulseData = impulse.getChannelData(0);

    for (let i = 0; i < length; i++) {
        // randomized white noise with exponential decay
        impulseData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
    return impulse;
}

/**
 * Applies audio effects using OfflineAudioContext.
 * Returns a Promise that resolves to a Uint8Array (PCM 16-bit)
 */
export async function applyAudioEffect(
    pcmData: Uint8Array, 
    effect: string, 
    config: EffectConfig,
    sampleRate: number
): Promise<Uint8Array> {
    if (effect === 'none') return pcmData;

    // 1. Decode PCM (Int16) to Float32 for Web Audio API
    // We use a dummy context to create the buffer container
    const tempCtx = new OfflineAudioContext(1, 1, sampleRate);
    const numSamples = pcmData.length / 2;
    const inputBuffer = tempCtx.createBuffer(1, numSamples, sampleRate);
    const channelData = inputBuffer.getChannelData(0);
    const dataView = new DataView(pcmData.buffer);

    for (let i = 0; i < numSamples; i++) {
        const int16 = dataView.getInt16(i * 2, true); // Little endian
        // Convert to float [-1.0, 1.0]
        channelData[i] = int16 / 32768.0;
    }

    // 2. Setup processing graph
    // Extend duration for reverb/echo tails
    const tailSeconds = (effect === 'reverb' ? (config.decay || 2.0) : 0) + (effect === 'echo' ? 2.0 : 0.5);
    const outputLength = numSamples + Math.ceil(sampleRate * tailSeconds);
    
    const offlineCtx = new OfflineAudioContext(1, outputLength, sampleRate);
    const source = offlineCtx.createBufferSource();
    source.buffer = inputBuffer;

    if (effect === 'reverb') {
        const convolver = offlineCtx.createConvolver();
        convolver.buffer = createReverbImpulse(offlineCtx, config.decay);
        
        const wetGain = offlineCtx.createGain();
        wetGain.gain.value = config.mix;
        const dryGain = offlineCtx.createGain();
        dryGain.gain.value = 1.0 - config.mix;

        source.connect(dryGain);
        dryGain.connect(offlineCtx.destination);

        source.connect(convolver);
        convolver.connect(wetGain);
        wetGain.connect(offlineCtx.destination);

    } else if (effect === 'echo') {
        const delay = offlineCtx.createDelay();
        delay.delayTime.value = config.delay || 0.3;
        const feedback = offlineCtx.createGain();
        feedback.gain.value = config.feedback || 0.4;
        
        const dryGain = offlineCtx.createGain();
        dryGain.gain.value = 1.0 - (config.mix * 0.5); // Prevent total volume drop
        const wetGain = offlineCtx.createGain();
        wetGain.gain.value = config.mix;

        source.connect(dryGain);
        dryGain.connect(offlineCtx.destination);

        // Feedback loop
        const delayInput = offlineCtx.createGain();
        source.connect(delayInput);
        
        delayInput.connect(delay);
        delay.connect(feedback);
        feedback.connect(delayInput);
        
        delay.connect(wetGain);
        wetGain.connect(offlineCtx.destination);

    } else if (effect === 'chorus') {
        const dryGain = offlineCtx.createGain();
        dryGain.gain.value = 1.0 - (config.mix * 0.3);
        const wetGain = offlineCtx.createGain();
        wetGain.gain.value = config.mix;

        const delay = offlineCtx.createDelay();
        delay.delayTime.value = 0.03; // Base delay 30ms

        const osc = offlineCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = config.speed || 1.5; 
        
        const oscGain = offlineCtx.createGain();
        oscGain.gain.value = config.depth || 0.002;

        osc.connect(oscGain);
        oscGain.connect(delay.delayTime);
        
        source.connect(dryGain);
        dryGain.connect(offlineCtx.destination);
        
        source.connect(delay);
        delay.connect(wetGain);
        wetGain.connect(offlineCtx.destination);
        
        osc.start();
    } else {
        source.connect(offlineCtx.destination);
    }

    source.start();

    // 3. Render and convert back to Int16 PCM
    const renderedBuffer = await offlineCtx.startRendering();
    const renderedData = renderedBuffer.getChannelData(0);
    const outputBuffer = new ArrayBuffer(renderedData.length * 2);
    const outputView = new DataView(outputBuffer);

    for (let i = 0; i < renderedData.length; i++) {
        let s = Math.max(-1, Math.min(1, renderedData[i]));
        s = s < 0 ? s * 0x8000 : s * 0x7FFF;
        outputView.setInt16(i * 2, s, true);
    }

    return new Uint8Array(outputBuffer);
}