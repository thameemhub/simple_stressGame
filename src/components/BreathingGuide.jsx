import React from 'react';

export default function BreathingGuide({ visible, onComplete }) {
  const [phase, setPhase] = React.useState('inhale');
  const [showText, setShowText] = React.useState(false);
  const [cycles, setCycles] = React.useState(0);
  const maxCycles = 2;

  React.useEffect(() => {
    if (!visible) {
      setPhase('inhale');
      setShowText(false);
      setCycles(0);
      return;
    }

    const timer = setInterval(() => {
      setPhase(prev => {
        if (prev === 'inhale') return 'exhale';
        // One full cycle completed
        setCycles(c => {
          const next = c + 1;
          if (next >= maxCycles) {
            setShowText(true);
            setTimeout(() => {
              if (onComplete) onComplete();
            }, 3000);
          }
          return next;
        });
        return 'inhale';
      });
    }, 4000);

    return () => clearInterval(timer);
  }, [visible, onComplete]);

  if (!visible) return null;

  return (
    <div className="breathing-guide" aria-label="Breathing guide">
      <div className={`breathing-circle ${phase}`} aria-hidden="true">
        <div className="breathing-inner-glow" />
      </div>
      <div className="breathing-label">{phase === 'inhale' ? 'Inhale...' : 'Exhale...'}</div>
      {showText && (
        <div className="breathing-message">
          You did it. Take a breath.
        </div>
      )}
    </div>
  );
}
