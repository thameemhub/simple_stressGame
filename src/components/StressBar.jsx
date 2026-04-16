import React from 'react';
import { getStressBarColor } from '../utils/stressColors';

export default function StressBar({ stressLevel }) {
  const color = getStressBarColor(stressLevel);
  const width = `${Math.max(0, Math.min(100, stressLevel))}%`;

  return (
    <div className="stress-bar-container" role="progressbar" aria-valuenow={stressLevel} aria-valuemin={0} aria-valuemax={100} aria-label="Stress level">
      <span className="stress-bar-label">stress level</span>
      <div className="stress-bar-track">
        <div
          className="stress-bar-fill"
          style={{
            width,
            backgroundColor: color,
            boxShadow: `0 0 12px ${color}44`,
          }}
        />
      </div>
      <span className="stress-bar-value">{Math.round(stressLevel)}</span>
    </div>
  );
}
