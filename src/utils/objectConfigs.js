// Breakable object definitions and emotion presets

export const BASE_OBJECTS = [
  {
    id: 'glass',
    label: 'Glass Panel',
    width: 120,
    height: 80,
    color: '#a8d8ea',
    borderColor: '#7bc0d8',
    mass: 0.8,
    restitution: 0.6,
    fragmentType: 'glass',
    smashSound: 'glass',
  },
  {
    id: 'monitor',
    label: 'Monitor',
    width: 100,
    height: 70,
    color: '#3a3a4a',
    borderColor: '#2a2a3a',
    mass: 3.0,
    restitution: 0.2,
    fragmentType: 'metal',
    smashSound: 'metal',
  },
  {
    id: 'mug',
    label: 'Ceramic Mug',
    width: 60,
    height: 60,
    color: '#f5e6ca',
    borderColor: '#d4c4a8',
    mass: 0.5,
    restitution: 0.3,
    fragmentType: 'ceramic',
    smashSound: 'glass',
  },
  {
    id: 'chair',
    label: 'Wooden Chair',
    width: 80,
    height: 100,
    color: '#8B5E3C',
    borderColor: '#6B4226',
    mass: 2.5,
    restitution: 0.15,
    fragmentType: 'wood',
    smashSound: 'wood',
  },
  {
    id: 'vase',
    label: 'Flower Vase',
    width: 50,
    height: 90,
    color: '#7dcea0',
    borderColor: '#5dae80',
    mass: 0.7,
    restitution: 0.35,
    fragmentType: 'ceramic',
    smashSound: 'glass',
  },
];

// Fragment configs by material type
export const FRAGMENT_CONFIGS = {
  glass: {
    count: { min: 10, max: 12 },
    sizeRange: { min: 4, max: 10 },
    restitution: 0.6,
    friction: 0.1,
    shape: 'triangle',
    colors: ['#a8d8ea', '#c8e8f8', '#88c8e0', '#d0f0ff'],
    driftSpeed: 'slow',
    fadeTime: 1000,
  },
  wood: {
    count: { min: 8, max: 10 },
    sizeRange: { min: 6, max: 14 },
    restitution: 0.15,
    friction: 0.6,
    shape: 'rectangle',
    colors: ['#8B5E3C', '#A0724B', '#6B4226', '#c09060'],
    driftSpeed: 'fast',
    fadeTime: 1200,
  },
  ceramic: {
    count: { min: 8, max: 11 },
    sizeRange: { min: 5, max: 11 },
    restitution: 0.3,
    friction: 0.3,
    shape: 'shard',
    colors: ['#f5e6ca', '#e8d8b8', '#7dcea0', '#d4c4a8'],
    driftSpeed: 'medium',
    fadeTime: 1000,
  },
  metal: {
    count: { min: 8, max: 12 },
    sizeRange: { min: 5, max: 12 },
    restitution: 0.4,
    friction: 0.2,
    shape: 'rectangle',
    colors: ['#3a3a4a', '#5a5a6a', '#4a4a5a', '#6a6a7a'],
    driftSpeed: 'medium',
    fadeTime: 1100,
  },
};

// Emotion mode presets
export const EMOTION_PRESETS = {
  angry: {
    label: '😡 Angry',
    emoji: '😡',
    title: 'Angry',
    startingStress: 100,
    objectCount: 9,
    screenShake: { intensity: 3, duration: 150 },
    musicRate: 1.15,
    stressDecrement: 6,
    respawnDelay: 1000,
    feedbackMessages: [
      'Release it.',
      'Let it out.',
      "That's it.",
      'Destroy it all.',
      'Feel the power.',
      'Break free.',
    ],
    physicsScale: 1.2,
    bgIntensity: 1.3,
  },
  frustrated: {
    label: '😣 Frustrated',
    emoji: '😣',
    title: 'Frustrated',
    startingStress: 75,
    objectCount: 6,
    screenShake: { intensity: 2, duration: 120 },
    musicRate: 1.0,
    stressDecrement: 8,
    respawnDelay: 1300,
    feedbackMessages: [
      'One at a time.',
      "You're doing great.",
      'Almost there.',
      'Keep going.',
      'Breathe and break.',
      'Piece by piece.',
    ],
    physicsScale: 1.0,
    bgIntensity: 1.0,
  },
  sad: {
    label: '😞 Sad',
    emoji: '😞',
    title: 'Sad',
    startingStress: 50,
    objectCount: 4,
    screenShake: { intensity: 1, duration: 80 },
    musicRate: 0.85,
    stressDecrement: 10,
    respawnDelay: 2000,
    feedbackMessages: [
      "It's okay.",
      'Let it go.',
      "You're safe here.",
      'Gently now.',
      'Take your time.',
      'Be kind to yourself.',
    ],
    physicsScale: 0.6,
    bgIntensity: 0.7,
  },
  focus: {
    label: '🎯 Focus Mode',
    emoji: '🎯',
    title: 'Focus Mode',
    startingStress: 80,
    objectCount: 5,
    screenShake: { intensity: 2, duration: 100 },
    musicRate: 1.0,
    stressDecrement: 8,
    respawnDelay: 800,
    timerDuration: 30,
    feedbackMessages: [],
    physicsScale: 1.0,
    bgIntensity: 1.0,
  },
};

// Affirmation messages for session summary
export const AFFIRMATIONS = [
  'You handled that. Now breathe.',
  'Releasing is strength, not weakness.',
  'Every smash was a step toward calm.',
  'You showed up for yourself today.',
  "The storm has passed. You're still here.",
  'Tension released. Peace restored.',
  'You chose to let go. That takes courage.',
  "Calm isn't given — you built it.",
];

// Get a random subset of objects for a given emotion
export function getObjectsForEmotion(emotion) {
  const preset = EMOTION_PRESETS[emotion];
  if (!preset) return BASE_OBJECTS;
  const count = Math.min(preset.objectCount, BASE_OBJECTS.length);
  const shuffled = [...BASE_OBJECTS].sort(() => Math.random() - 0.5);
  
  // For higher counts, duplicate some objects with unique IDs
  const result = [];
  for (let i = 0; i < count; i++) {
    const base = shuffled[i % shuffled.length];
    result.push({
      ...base,
      id: `${base.id}_${i}`,
      originalId: base.id,
    });
  }
  return result;
}
