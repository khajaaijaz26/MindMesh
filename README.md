# MindMesh - Block Puzzle Game

A peaceful, relaxing block puzzle game built with Phaser 3 and TypeScript. Place shapes on a 10x10 grid and clear rows and columns to score points.

## Features

- 🎮 Smooth gameplay optimized for mobile and desktop
- 🎵 Peaceful ambient music with volume controls
- 🎨 Procedurally generated, minimalist graphics
- 📱 Portrait-first responsive design
- 💾 Persistent high score and settings
- 🎓 Built-in tutorial for first-time players

## Quick Start

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Development

```bash
# Install dependencies
npm install

# Generate game assets
npm run generate-assets

# Generate ambient music tracks
npm run generate-music

# Start development server
npm run dev
```

The game will open in your browser at `http://localhost:3000`.

### Building

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

The build output will be in the `dist/` directory.

### Testing

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch
```

## Gameplay

- Drag and drop shapes onto the 10x10 grid
- Complete rows or columns to clear them and score points
- Chain clears together for combo multipliers
- Game ends when no more shapes can be placed

## Audio System

The game includes a peaceful ambient music system:

- **Music Tracks**: 3 procedurally generated ambient loops
- **Volume Controls**: Master volume, music volume, and SFX volume
- **Music Selection**: Choose between different tracks or disable music
- **Persistence**: Audio settings are saved to localStorage

### Music Licensing

All music in this game is procedurally generated using WebAudio API and is licensed under MIT License (same as the game code). The music generation code can be found in `scripts/generate-music.ts`.

To swap or add new music tracks:
1. Place `.ogg` and `.mp3` files in `public/assets/audio/`
2. Update `src/managers/AudioManager.ts` to load the new tracks
3. Add licensing information to `CREDITS.md`

## Project Structure

```
MindMesh/
├── src/
│   ├── main.ts              # Entry point
│   ├── Game.ts              # Main game configuration
│   ├── scenes/              # Phaser scenes
│   │   ├── BootScene.ts
│   │   ├── MenuScene.ts
│   │   ├── PlayScene.ts
│   │   ├── SettingsScene.ts
│   │   └── CreditsScene.ts
│   ├── entities/            # Game entities
│   │   ├── Board.ts
│   │   └── Shape.ts
│   ├── managers/            # Game systems
│   │   ├── AudioManager.ts
│   │   └── SaveManager.ts
│   └── utils/               # Utilities
│       ├── UI.ts
│       └── Config.ts
├── public/
│   └── assets/
│       ├── audio/           # Music and SFX
│       ├── images/          # UI graphics
│       └── sprites/         # Game sprites
├── scripts/
│   ├── generate-assets.ts   # Asset generation
│   └── generate-music.ts    # Music generation
├── tests/                   # Unit tests
├── Docs/                    # Documentation
└── .github/
    └── workflows/
        └── deploy.yml       # CI/CD pipeline
```

## Deployment

The game automatically deploys to GitHub Pages when changes are pushed to the main branch:

1. Tests are run
2. Production build is created
3. Build is deployed to `gh-pages` branch
4. Game is available at: `https://khajaaijaz26.github.io/MindMesh/`

## Documentation

- [Privacy Policy](PRIVACY_POLICY.md)
- [Credits & Attributions](CREDITS.md)
- [Release Notes](Docs/RELEASE_NOTES.md)

## Contributing

This is an autonomous agent-generated project. For issues or suggestions, please open a GitHub issue.

## License

MIT License - see [LICENSE](LICENSE) file for details.

All game music is procedurally generated and licensed under MIT License.
