import React, { useState, useRef, useCallback, useEffect } from 'react';
import SplashScreen from './components/SplashScreen';
import GameCanvas from './components/GameCanvas';
import SessionSummary from './components/SessionSummary';
import DisclaimerModal from './components/DisclaimerModal';
import { EMOTION_PRESETS } from './utils/objectConfigs';
import './App.css';

function App() {
  const [screen, setScreen] = useState('disclaimer'); // disclaimer | splash | game | summary
  const [emotion, setEmotion] = useState(null);
  const [stressLevel, setStressLevel] = useState(80);
  const [sessionStats, setSessionStats] = useState(null);
  const sessionDataRef = useRef({
    objectsSmashed: 0,
    stressHistory: [],
  });

  // Check if disclaimer was already accepted
  useEffect(() => {
    if (localStorage.getItem('stress_smash_disclaimer') === 'accepted') {
      setScreen('splash');
    }
  }, []);

  const handleDisclaimer = useCallback(() => {
    localStorage.setItem('stress_smash_disclaimer', 'accepted');
    setScreen('splash');
  }, []);

  const handleSelectEmotion = useCallback((emotionKey) => {
    const preset = EMOTION_PRESETS[emotionKey];
    setEmotion(emotionKey);
    setStressLevel(preset.startingStress);
    sessionDataRef.current = {
      objectsSmashed: 0,
      stressHistory: [{ time: 0, stress: preset.startingStress, _time: Date.now() }],
    };
    setScreen('game');
  }, []);

  const handleSessionEnd = useCallback((data) => {
    setSessionStats({
      ...data,
      stressHistory: sessionDataRef.current.stressHistory,
      objectsSmashed: sessionDataRef.current.objectsSmashed,
    });
    setScreen('summary');
  }, []);

  const handleGoAgain = useCallback(() => {
    if (emotion) {
      handleSelectEmotion(emotion);
    }
  }, [emotion, handleSelectEmotion]);

  const handleChangeMood = useCallback(() => {
    setScreen('splash');
    setEmotion(null);
    setStressLevel(80);
  }, []);

  return (
    <div className="app-root">
      {screen === 'disclaimer' && (
        <DisclaimerModal onAccept={handleDisclaimer} />
      )}

      {screen === 'splash' && (
        <SplashScreen onSelectEmotion={handleSelectEmotion} />
      )}

      {screen === 'game' && emotion && (
        <GameCanvas
          emotion={emotion}
          stressLevel={stressLevel}
          setStressLevel={setStressLevel}
          onSessionEnd={handleSessionEnd}
          sessionDataRef={sessionDataRef}
        />
      )}

      {screen === 'summary' && (
        <SessionSummary
          stats={sessionStats}
          onGoAgain={handleGoAgain}
          onChangeMood={handleChangeMood}
        />
      )}
    </div>
  );
}

export default App;
