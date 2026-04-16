import React from 'react';

export default function DebugPanel({ visible, stressLevel, onStressChange, behaviorData }) {
  if (!visible) return null;

  return (
    <div className="debug-panel" aria-label="Debug panel">
      <div className="debug-header">Debug (D to hide)</div>
      <div className="debug-row">
        <label htmlFor="debug-stress-slider">Stress</label>
        <input
          id="debug-stress-slider"
          type="range"
          min="0"
          max="100"
          value={stressLevel}
          onChange={(e) => onStressChange(Number(e.target.value))}
        />
        <span>{Math.round(stressLevel)}</span>
      </div>
      {behaviorData && (
        <>
          <div className="debug-section">Behavior</div>
          <div className="debug-row">
            <span>Velocity:</span>
            <span>{behaviorData.velocity}px/s</span>
          </div>
          <div className="debug-row">
            <span>Click rate:</span>
            <span>{behaviorData.clickRate}/s</span>
          </div>
          <div className="debug-row">
            <span>Idle:</span>
            <span>{behaviorData.idleTime}s</span>
          </div>
          <div className="debug-row">
            <span>Score:</span>
            <span>{behaviorData.score}</span>
          </div>
        </>
      )}
    </div>
  );
}
