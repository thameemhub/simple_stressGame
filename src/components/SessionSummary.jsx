import React, { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot
} from 'recharts';
import { AFFIRMATIONS } from '../utils/objectConfigs';
import './SessionSummary.css';

export default function SessionSummary({ stats, onGoAgain, onChangeMood }) {
  const {
    objectsSmashed = 0,
    timeToCalmMs = 0,
    peakStress = 100,
    calmReached = true,
    stressHistory = [],
    score = null,
  } = stats || {};

  const affirmation = useMemo(
    () => AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)],
    []
  );

  // Format time
  const minutes = Math.floor(timeToCalmMs / 60000);
  const seconds = Math.floor((timeToCalmMs % 60000) / 1000);
  const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  // Find calm point in history
  const calmIndex = stressHistory.findIndex(d => d.stress <= 10);

  // Session history from localStorage
  const [sessionHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('stress_smash_sessions') || '[]');
    } catch { return []; }
  });

  // Sparkline data
  const sparkData = sessionHistory.slice(-5).map((s, i) => ({
    i,
    stress: s.peakStress,
    time: s.timeToCalmMs / 1000,
  }));

  return (
    <div className="summary-screen" role="main" aria-label="Session summary">
      <div className="summary-content">
        <div className="summary-header">
          <div className="summary-check" aria-hidden="true">
            <svg width="48" height="48" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="22" fill="none" stroke="rgba(124,107,255,0.3)" strokeWidth="2" />
              <circle cx="24" cy="24" r="22" fill="none" stroke="#7c6bff" strokeWidth="2"
                strokeDasharray="138" strokeDashoffset="0"
                style={{ animation: 'drawCircle 1s ease forwards' }} />
              <path d="M16 24 L22 30 L32 18" fill="none" stroke="#7c6bff" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round"
                style={{ animation: 'drawCheck 0.5s 0.5s ease forwards', strokeDasharray: 30, strokeDashoffset: 30 }} />
            </svg>
          </div>
          <h1 className="summary-title">Session Complete</h1>
        </div>

        {score !== null && (
          <div className="focus-score">
            <span className="focus-score-label">Final Score</span>
            <span className="focus-score-value">{score}</span>
          </div>
        )}

        <div className="stat-cards">
          <div className="stat-card">
            <div className="stat-value">{objectsSmashed}</div>
            <div className="stat-label">Objects smashed</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{timeStr}</div>
            <div className="stat-label">Time to calm</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{peakStress}</div>
            <div className="stat-label">Peak stress</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{calmReached ? '✓' : `${Math.round(100 - peakStress)}%`}</div>
            <div className="stat-label">Calm reached</div>
          </div>
        </div>

        {stressHistory.length > 2 && (
          <div className="chart-container">
            <h3 className="chart-title">Your stress journey</h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={stressHistory} margin={{ top: 10, right: 20, bottom: 5, left: -10 }}>
                <defs>
                  <linearGradient id="stressGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ff4444" />
                    <stop offset="100%" stopColor="#7c6bff" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff', fontSize: 12 }}
                />
                <Line type="monotone" dataKey="stress" stroke="url(#stressGrad)" strokeWidth={2.5} dot={false} />
                {calmIndex >= 0 && (
                  <ReferenceDot x={stressHistory[calmIndex]?.time} y={stressHistory[calmIndex]?.stress}
                    r={5} fill="#7c6bff" stroke="#fff" strokeWidth={2} label={{ value: 'calm', fill: '#7c6bff', fontSize: 11, position: 'top' }} />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="affirmation">
          <p>{affirmation}</p>
        </div>

        {sparkData.length > 1 && (
          <div className="sparkline-section">
            <span className="sparkline-label">Recent sessions</span>
            <div className="sparkline">
              <ResponsiveContainer width={120} height={30}>
                <LineChart data={sparkData}>
                  <Line type="monotone" dataKey="time" stroke="#7c6bff" strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="summary-actions">
          <button className="summary-btn primary" onClick={onGoAgain} id="go-again" aria-label="Go again">
            Go again
          </button>
          <button className="summary-btn secondary" onClick={onChangeMood} id="change-mood" aria-label="Try a different emotion">
            Try a different emotion
          </button>
        </div>
      </div>
    </div>
  );
}
