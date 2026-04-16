# Stress Smash 🎮

A interactive stress relief game built with React and Vite. Smash virtual objects to release stress and experience emotional relief through a physics-based gameplay experience.

## 📋 Project Overview

**Stress Smash** is a browser-based stress relief application designed to provide a safe, engaging way to release tension and anxiety. Users select their current emotional state and then interact with breakable objects in a physics-simulated environment. The game features real-time stress level tracking, particle effects, audio feedback, and multiple gameplay modes tailored to different emotional states.

### Key Features

- **Multi-Emotion Modes**: Choose from 4 emotional presets (Angry, Frustrated, Sad, Focus)
- **Physics-Based Gameplay**: Realistic object destruction using Matter.js physics engine
- **Real-Time Stress Tracking**: Visual stress bar that decreases as you smash objects
- **Dynamic Audio Feedback**: Context-aware sound effects for different object types
- **Particle System**: Visual feedback with dynamic particle effects
- **Breathing Guide**: Guided breathing exercises during calm phases
- **Session Analytics**: Track smashing statistics and stress reduction over time
- **Accessibility**: Respects prefers-reduced-motion, keyboard support, proper ARIA labels
- **Focus Challenge**: 30-second intense challenge mode
- **Progressive Web App (PWA)**: Works offline with service worker support

## 🏗️ Project Structure

```
stress-smash/
├── public/                      # Static assets
│   ├── manifest.json           # PWA manifest
│   ├── sw.js                   # Service worker
│   └── sounds/                 # Audio assets (not included in repo)
├── src/
│   ├── App.jsx                 # Main app component
│   ├── App.css                 # App styles
│   ├── main.jsx                # React entry point
│   ├── index.css               # Global styles
│   ├── components/
│   │   ├── BreathingGuide.jsx  # Guided breathing component
│   │   ├── DebugPanel.jsx      # Developer debug panel
│   │   ├── DisclaimerModal.jsx # Legal disclaimer
│   │   ├── GameCanvas.jsx      # Main game canvas
│   │   ├── MuteButton.jsx      # Audio toggle
│   │   ├── SessionSummary.jsx  # Post-game analytics
│   │   ├── SplashScreen.jsx    # Emotion selection screen
│   │   ├── StressBar.jsx       # Visual stress indicator
│   │   └── SessionSummary.css  # Summary styles
│   ├── hooks/
│   │   ├── useAudio.js         # Audio management hook
│   │   ├── useBehaviorDetection.js  # Interaction detection
│   │   ├── useGameLoop.js      # Core game loop
│   │   └── usePhysicsEngine.js # Matter.js physics wrapper
│   └── utils/
│       ├── objectConfigs.js    # Object definitions & presets
│       ├── particleSystem.js   # Particle effects system
│       └── stressColors.js     # Color theming logic
├── package.json                # Project dependencies
├── vite.config.js              # Vite configuration
├── eslint.config.js            # ESLint rules
├── vercel.json                 # Vercel deployment config
└── index.html                  # HTML entry point
```

## 🛠️ Technologies Used

- **React 19.2.4** - UI framework
- **Vite 8.0.4** - Build tool & dev server
- **Matter.js 0.20.0** - Physics engine
- **Howler.js 2.2.4** - Audio management
- **Recharts 3.8.1** - Data visualization
- **ESLint 9.39.4** - Code quality

## 📦 Installation

### Prerequisites
- Node.js 16+ and npm/yarn installed

### Setup Steps

```bash
# Clone the repository
git clone <repository-url>
cd stress-smash

# Install dependencies
npm install

# Verify installation
npm list
```

## 🚀 Running the Project

### Development Mode
```bash
npm run dev
```
Starts Vite dev server with hot module replacement (HMR) at `http://localhost:5173`

### Production Build
```bash
npm run build
```
Generates optimized build in `dist/` directory

### Preview Built Version
```bash
npm run preview
```
Serves the production build locally for testing

### Code Linting
```bash
npm run lint
```
Runs ESLint on all project files

## 🎮 How to Play

### 1. **Disclaimer**
   - Accept the legal disclaimer on first launch
   - Stored in localStorage for future visits

### 2. **Select Your Emotion**
   - **😡 Angry** - Intense release with aggressive gameplay
   - **😣 Frustrated** - Steady relief with moderate intensity
   - **😞 Sad** - Gentle healing with slower stress reduction
   - **🎯 Focus Mode** - 30-second high-intensity challenge

### 3. **Gameplay**
   - Objects appear on the canvas continuously
   - **Click/Tap** objects to smash them
   - Each smash:
     - Reduces stress level
     - Creates particle effects
     - Triggers sound feedback
     - Increments smash counter
   - Stress bar depletes gradually
   - When stress reaches 0, game ends

### 4. **Special Features**
   - **Breathing Guide** - Appears during calm phases
   - **Mute Button** - Toggle audio (top-right)
   - **Stress Bar** - Visual stress indicator (top-left)
   - **Debug Panel** - Press 'D' to toggle (development only)

### 5. **Session Summary**
   - View total objects smashed
   - See stress reduction chart
   - Review session timeline
   - Return to start screen to play again

## 🧩 Component Overview

| Component | Purpose |
|-----------|---------|
| **App.jsx** | Main router managing screen states (disclaimer → splash → game → summary) |
| **GameCanvas.jsx** | Core gameplay canvas with physics, rendering, and interaction |
| **SplashScreen.jsx** | Emotion selection UI with visual appeal |
| **DisclaimerModal.jsx** | Legal/wellness disclaimer with localStorage tracking |
| **SessionSummary.jsx** | Post-game analytics and statistics display |
| **StressBar.jsx** | Real-time stress level visualization |
| **MuteButton.jsx** | Audio toggle control |
| **BreathingGuide.jsx** | Guided breathing exercise during calm phases |
| **DebugPanel.jsx** | Developer tools for testing (toggled with 'D' key) |

## 🎣 Custom Hooks

### `usePhysicsEngine(canvasSize)`
Wraps Matter.js physics engine for object simulation, collision detection, and physics rules.

### `useGameLoop(canvasSize, physics, audio, behavior, emotion, stressLevel)`
Manages the core game loop: updates objects, handles rendering, calculates stress changes, and triggers events.

### `useAudio()`
Handles audio playback with Howler.js, manages sound queuing, volume control, and audio state.

### `useBehaviorDetection(enabled)`
Tracks user interactions (clicks/taps), identifies click patterns, and triggers behavior-based events.

## 🎨 Utilities

### `objectConfigs.js`
- **EMOTION_PRESETS** - Configuration for each emotion mode (stress levels, object types, difficulty)
- **BASE_OBJECTS** - Definitions for all smashable objects (glass, monitor, mug, chair, bottle, cushion)
- **FRAGMENT_CONFIGS** - Particle generation rules for each object type
- **getObjectsForEmotion()** - Returns emotion-specific object mix

### `particleSystem.js`
- Manages particle generation and animation
- Pool-based system for performance
- Configurable particle properties per object type

### `stressColors.js`
- Dynamic color theming based on stress level
- Provides background colors, particle configs, and glow effects
- Creates visual feedback correlated with stress state

## 🔧 Development

### Debug Panel
Press **D** to toggle developer debug panel showing:
- Real-time physics metrics
- Stress level and history
- Active objects count
- Performance stats

### Key Concepts

1. **Screen States**: `disclaimer` → `splash` → `game` → `summary`
2. **Session Data**: Tracked via `sessionDataRef` for objects smashed and stress history
3. **Physics**: Matter.js handles collisions, gravity, and object dynamics
4. **Audio**: Howler.js manages sound effects and queuing
5. **Particles**: Custom pool-based system for visual effects
6. **Stress Calculation**: Stress decreases on smash, increases over time based on emotion preset

### localStorage Keys
- `stress_smash_disclaimer` - Disclaimer acceptance tracking

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Android)

## ♿️ Accessibility

- ✅ ARIA labels on all interactive elements
- ✅ Keyboard navigation support
- ✅ Respects `prefers-reduced-motion` setting
- ✅ Touch event support for mobile
- ✅ High contrast color combinations

## 🌐 Deployment

Configured for Vercel deployment via `vercel.json` with SPA routing. Service worker enables PWA functionality.

### Deploy to Vercel
```bash
vercel deploy
```

## 📝 Future Enhancement Ideas

- Leaderboard system
- Sound effect customization
- Additional emotion modes
- Multiplayer challenges
- Difficulty levels
- Achievement system
- Custom object creation
- Social sharing of session stats

## 📄 License

[Add your license information here]

## 🤝 Contributing

[Add contribution guidelines here]

## ❓ Troubleshooting

**Audio not playing**: Check browser permissions and mute state in top-right corner

**Performance issues**: Try disabling particles in DebugPanel or reduce object spawn rate

**Stress not decreasing**: Ensure objects are being successfully smashed (look for particles)

**Service Worker issues**: Clear browser cache and re-register PWA from install prompt

---

**Made with ❤️ for stress relief and mental wellness**
