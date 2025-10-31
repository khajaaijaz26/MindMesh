# Audio Files Note

## Current Status

The procedurally generated WAV files in this directory may not decode properly in all browsers due to specific WAV format requirements. The game handles this gracefully by disabling music if files cannot be loaded.

## Options for Production

### Option 1: Use Web Audio API (Recommended)
Instead of pre-generated files, the game could generate music dynamically using the Web Audio API directly in the browser. This would:
- Eliminate file size concerns
- Work across all browsers
- Allow real-time music generation
- Reduce repository size

### Option 2: Convert to MP3/OGG
Use ffmpeg to convert the WAV files to more compatible formats:

```bash
cd public/assets/audio
for f in *.wav; do
  ffmpeg -i "$f" -acodec libvorbis -q:a 4 "${f%.wav}.ogg"
  ffmpeg -i "$f" -acodec libmp3lame -q:a 4 "${f%.wav}.mp3"
done
```

### Option 3: Use Third-Party Music
Download CC0/public domain music from sources like:
- FreePD (https://freepd.com/)
- ccMixter (http://ccmixter.org/)
- Incompetech (https://incompetech.com/)

Ensure to document licenses in CREDITS.md.

## Current Implementation

The game currently:
- Attempts to load WAV files
- Gracefully handles decode failures
- Continues to function without music
- Logs warnings to console (not errors)

The AudioManager is designed to work with or without music, so the game remains fully playable.
