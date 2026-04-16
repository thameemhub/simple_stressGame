import React from 'react';

export default function DisclaimerModal({ onAccept }) {
  return (
    <div className="disclaimer-overlay" role="dialog" aria-modal="true" aria-labelledby="disclaimer-title">
      <div className="disclaimer-modal">
        <div className="disclaimer-icon" aria-hidden="true">🛡️</div>
        <h2 id="disclaimer-title" className="disclaimer-title">Before you begin</h2>
        <p className="disclaimer-text">
          This app uses virtual object destruction for stress relief.
          No humans or animals are depicted.
        </p>
        <p className="disclaimer-subtext">
          This is a safe, therapeutic tool designed to help you release tension.
        </p>
        <button
          className="disclaimer-btn"
          onClick={onAccept}
          id="disclaimer-ok"
          aria-label="Accept and continue"
        >
          I understand — let's go
        </button>
      </div>
    </div>
  );
}
