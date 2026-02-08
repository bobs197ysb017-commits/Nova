// Utility to convert Base64 string to ArrayBuffer
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function decodeAudioData(
  base64Data: string,
  sampleRate: number = 24000
): Promise<AudioBuffer> {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
    sampleRate,
  });
  const arrayBuffer = base64ToArrayBuffer(base64Data);
  
  // Note: The raw PCM from Gemini is often raw float32 or int16 without headers.
  // However, the TTS model `gemini-2.5-flash-preview-tts` typically returns audio data 
  // that can be decoded by standard Web Audio API if it has headers, OR we might need raw PCM decoding.
  // Based on the docs provided, it uses `decodeAudioData` on the context which expects a format browser understands, 
  // OR manual PCM decoding if raw. The TTS example uses `decodeAudioData` with a manual `decode` helper 
  // implying raw PCM.
  
  // Let's implement the manual PCM decode for safety as per instructions for Live API/TTS.
  // Assuming 1 channel, 24kHz for TTS.
  
  const dataView = new DataView(arrayBuffer);
  const numChannels = 1;
  // If it's 16-bit PCM
  const frameCount = arrayBuffer.byteLength / 2 / numChannels; 
  
  const buffer = audioContext.createBuffer(numChannels, frameCount, sampleRate);
  const channelData = buffer.getChannelData(0);
  
  for (let i = 0; i < frameCount; i++) {
    // Convert int16 to float32
    const int16 = dataView.getInt16(i * 2, true); // little-endian
    channelData[i] = int16 / 32768.0;
  }
  
  return buffer;
}

export async function playAudioBuffer(buffer: AudioBuffer) {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.connect(audioContext.destination);
  source.start(0);
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
