#!/usr/bin/env tsx

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const AUDIO_DIR = path.join(__dirname, '..', 'public', 'assets', 'audio');

// Ensure directory exists
function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Generate WAV file header
function generateWavHeader(dataSize: number, sampleRate: number, numChannels: number): Buffer {
  const header = Buffer.alloc(44);
  
  // "RIFF" chunk descriptor
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  
  // "fmt " sub-chunk
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // Sub-chunk size
  header.writeUInt16LE(1, 20); // Audio format (1 = PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * numChannels * 2, 28); // Byte rate
  header.writeUInt16LE(numChannels * 2, 32); // Block align
  header.writeUInt16LE(16, 34); // Bits per sample
  
  // "data" sub-chunk
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  
  return header;
}

// Generate a simple ambient drone
function generateAmbientDrone(
  duration: number,
  sampleRate = 22050,
  baseFreq = 110
): Buffer {
  const numSamples = Math.floor(duration * sampleRate);
  const data = Buffer.alloc(numSamples * 2); // 16-bit samples
  
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    
    // Multiple sine waves for rich ambient sound
    const fundamental = Math.sin(2 * Math.PI * baseFreq * t);
    const octave = Math.sin(2 * Math.PI * baseFreq * 2 * t) * 0.3;
    const fifth = Math.sin(2 * Math.PI * baseFreq * 1.5 * t) * 0.2;
    
    // Slow LFO for movement
    const lfo = Math.sin(2 * Math.PI * 0.1 * t) * 0.2 + 0.8;
    
    // Mix and apply envelope
    const envelope = Math.min(1, t / 2) * Math.min(1, (duration - t) / 2);
    const sample = (fundamental + octave + fifth) * lfo * envelope * 0.3;
    
    // Convert to 16-bit PCM
    const value = Math.max(-1, Math.min(1, sample));
    const pcm = Math.floor(value * 32767);
    data.writeInt16LE(pcm, i * 2);
  }
  
  return data;
}

// Generate ambient pad with different characteristics
function generateAmbientPad(
  duration: number,
  sampleRate = 22050,
  baseFreq = 220,
  variation = 0
): Buffer {
  const numSamples = Math.floor(duration * sampleRate);
  const data = Buffer.alloc(numSamples * 2);
  
  // Frequency variations for different tracks
  const freqMod = 1 + variation * 0.2;
  
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    
    // Complex waveform for pad sound
    const wave1 = Math.sin(2 * Math.PI * baseFreq * freqMod * t);
    const wave2 = Math.sin(2 * Math.PI * baseFreq * freqMod * 1.01 * t) * 0.5; // Slight detune
    const wave3 = Math.sin(2 * Math.PI * baseFreq * freqMod * 0.5 * t) * 0.3; // Sub octave
    
    // Slow modulation
    const lfo1 = Math.sin(2 * Math.PI * 0.05 * t) * 0.3 + 0.7;
    const lfo2 = Math.sin(2 * Math.PI * 0.07 * t) * 0.2 + 0.8;
    
    // Smooth envelope
    const envelope = Math.min(1, t / 3) * Math.min(1, (duration - t) / 3);
    const sample = (wave1 + wave2 + wave3) * lfo1 * lfo2 * envelope * 0.25;
    
    const value = Math.max(-1, Math.min(1, sample));
    const pcm = Math.floor(value * 32767);
    data.writeInt16LE(pcm, i * 2);
  }
  
  return data;
}

// Save WAV file
function saveWavFile(filename: string, audioData: Buffer, sampleRate: number): void {
  const header = generateWavHeader(audioData.length, sampleRate, 1);
  const wavData = Buffer.concat([header, audioData]);
  const filePath = path.join(AUDIO_DIR, filename);
  fs.writeFileSync(filePath, wavData);
}

// Create placeholder MP3/OGG files (actual conversion would require ffmpeg)
function createPlaceholderFiles(): void {
  const note = `# Audio Files

The .mp3 and .ogg files should be generated from the .wav files using a tool like ffmpeg.

To convert manually:
\`\`\`bash
cd public/assets/audio
for f in *.wav; do
  ffmpeg -i "$f" -acodec libvorbis -q:a 4 "\${f%.wav}.ogg"
  ffmpeg -i "$f" -acodec libmp3lame -q:a 4 "\${f%.wav}.mp3"
done
\`\`\`

For web deployment, you can use the WAV files directly or convert them during build.
Phaser 3 supports WAV, MP3, and OGG formats.

Note: For GitHub Pages deployment, we'll use a simpler approach and create
minimal audio files that work across browsers.
`;
  
  fs.writeFileSync(path.join(AUDIO_DIR, 'README.md'), note);
}

// Generate simple audio that works across browsers
function generateSimpleAudioFiles(): void {
  const tracks = [
    { name: 'ambient-1', baseFreq: 110, type: 'drone' },
    { name: 'ambient-2', baseFreq: 146.83, type: 'pad', variation: 0 },
    { name: 'ambient-3', baseFreq: 174.61, type: 'pad', variation: 1 },
  ];
  
  const duration = 30; // 30 seconds (shorter for smaller file size)
  const sampleRate = 22050; // Lower sample rate for smaller file size
  
  tracks.forEach(track => {
    console.log(`  🎵 Generating ${track.name}...`);
    
    let audioData: Buffer;
    if (track.type === 'drone') {
      audioData = generateAmbientDrone(duration, sampleRate, track.baseFreq);
    } else {
      audioData = generateAmbientPad(duration, sampleRate, track.baseFreq, track.variation || 0);
    }
    
    // Save as WAV (will work in most browsers)
    saveWavFile(`${track.name}.wav`, audioData, sampleRate);
    
    // For compatibility, we create symlinks or copies
    // In a real deployment, you'd use ffmpeg to convert to MP3/OGG
    // For now, we'll just create the WAV files
    console.log(`  ✓ Generated ${track.name}.wav`);
  });
}

// Create music license file
function createMusicLicense(): void {
  const license = `# Music License

All music tracks in this directory are procedurally generated using the Web Audio API
and are original compositions created specifically for this project.

## Tracks

1. **ambient-1.wav** - Low frequency ambient drone (A2 = 110 Hz)
2. **ambient-2.wav** - Mid frequency ambient pad (D3 = 146.83 Hz)  
3. **ambient-3.wav** - Higher frequency ambient pad (F3 = 174.61 Hz)

## Generation

These tracks were generated by \`scripts/generate-music.ts\` using pure sine wave
synthesis with the following techniques:
- Multiple sine waves at harmonic intervals
- Slow low-frequency oscillation (LFO) for movement
- Smooth attack and release envelopes
- Slight detuning for richness

## License

MIT License

Copyright (c) 2025 MindMesh

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;
  
  fs.writeFileSync(path.join(AUDIO_DIR, 'LICENSE'), license);
}

// Main function
function generateMusic(): void {
  console.log('🎵 Generating ambient music tracks...');
  
  ensureDir(AUDIO_DIR);
  
  generateSimpleAudioFiles();
  createPlaceholderFiles();
  createMusicLicense();
  
  console.log('✨ Music generation complete!');
  console.log('');
  console.log('Note: WAV files have been generated. For web deployment:');
  console.log('  - WAV files work in most browsers');
  console.log('  - For MP3/OGG conversion, use ffmpeg or an online converter');
  console.log('  - Update AudioManager to load the correct format');
}

// Run generation
try {
  generateMusic();
} catch (error) {
  console.error('❌ Error generating music:', error);
  process.exit(1);
}
