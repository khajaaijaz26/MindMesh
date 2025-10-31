# Audio Files

The .mp3 and .ogg files should be generated from the .wav files using a tool like ffmpeg.

To convert manually:
```bash
cd public/assets/audio
for f in *.wav; do
  ffmpeg -i "$f" -acodec libvorbis -q:a 4 "${f%.wav}.ogg"
  ffmpeg -i "$f" -acodec libmp3lame -q:a 4 "${f%.wav}.mp3"
done
```

For web deployment, you can use the WAV files directly or convert them during build.
Phaser 3 supports WAV, MP3, and OGG formats.

Note: For GitHub Pages deployment, we'll use a simpler approach and create
minimal audio files that work across browsers.
