import React from 'react';
import './SplashScreen.css';

const emotions = [
  { key: 'angry', emoji: '😡', label: 'Angry', desc: 'Intense release' },
  { key: 'frustrated', emoji: '😣', label: 'Frustrated', desc: 'Steady relief' },
  { key: 'sad', emoji: '😞', label: 'Sad', desc: 'Gentle healing' },
  { key: 'focus', emoji: '🎯', label: 'Focus Mode', desc: '30s challenge' },
];

export default function SplashScreen({ onSelectEmotion }) {
  return (
    <div className="splash-screen" role="main">
      <div className="splash-content">
        <div className="splash-glow" />
        <h1 className="splash-title" aria-label="Stress Smash">
          <span className="title-stress">Stress</span>
          <span className="title-smash">Smash</span>
        </h1>
        <p className="splash-subtitle">A safe space to release and reset</p>

        <div className="emotion-grid" role="group" aria-label="Choose your emotion">
          {emotions.map(({ key, emoji, label, desc }) => (
            <button
              key={key}
              className={`emotion-btn emotion-${key}`}
              onClick={() => onSelectEmotion(key)}
              aria-label={`${label}: ${desc}`}
              id={`emotion-${key}`}
            >
              <span className="emotion-emoji">{emoji}</span>
              <span className="emotion-label">{label}</span>
              <span className="emotion-desc">{desc}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="splash-particles" aria-hidden="true">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="splash-particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
              width: `${2 + Math.random() * 4}px`,
              height: `${2 + Math.random() * 4}px`,
              opacity: 0.2 + Math.random() * 0.3,
            }}
          />
        ))}
      </div>
    </div>
  );
}
