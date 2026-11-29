// WebAudio sound effects generator for IRONCLASH
// All sounds generated in code, no external audio files

let audioContext = null
let isInitialized = false
let isMuted = true

// Initialize audio context on first user interaction
export function initAudio() {
  if (isInitialized) return
  
  try {
    window.AudioContext = window.AudioContext || window.webkitAudioContext
    audioContext = new AudioContext()
    isInitialized = true
    isMuted = false
    // Unmute after first interaction
    resumeAudioContext()
  } catch (e) {
    console.warn('Web Audio API not supported')
  }
}

function resumeAudioContext() {
  if (!audioContext) return
  if (audioContext.state === 'suspended') {
    audioContext.resume().then(() => {
      isMuted = false
    })
  }
}

// Play sound on first key press to satisfy browser autoplay policy
export function enableAudioOnInteraction() {
  if (isMuted) {
    const handleFirstInteraction = () => {
      resumeAudioContext()
      isMuted = false
      // Remove listeners once unmuted
      window.removeEventListener('keydown', handleFirstInteraction)
      window.removeEventListener('mousedown', handleFirstInteraction)
      window.removeEventListener('touchstart', handleFirstInteraction)
    }
    window.addEventListener('keydown', handleFirstInteraction)
    window.addEventListener('mousedown', handleFirstInteraction)
    window.addEventListener('touchstart', handleFirstInteraction)
  }
}

// --- Sound generation helpers ---

function playOscillator(type, frequency, duration, volume = 0.3, envelope = 'sine') {
  if (!audioContext || isMuted) return
  
  const oscillator = audioContext.createOscillator()
  const gainNode = audioContext.createGain()
  
  oscillator.type = type
  oscillator.frequency.value = frequency
  
  gainNode.gain.value = volume
  
  // Apply envelope
  if (envelope === 'percussive') {
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration)
  } else if (envelope === 'decay') {
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration)
  }
  
  oscillator.connect(gainNode)
  gainNode.connect(audioContext.destination)
  oscillator.start(audioContext.currentTime)
  oscillator.stop(audioContext.currentTime + duration)
}

function playNoise(duration, volume = 0.3) {
  if (!audioContext || isMuted) return
  
  const bufferSize = audioContext.sampleRate * duration
  const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate)
  const output = buffer.getChannelData(0)
  
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1 // white noise
  }
  
  const sound = audioContext.createBufferSource()
  sound.buffer = buffer
  
  const gainNode = audioContext.createGain()
  gainNode.gain.value = volume
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration)
  
  sound.connect(gainNode)
  gainNode.connect(audioContext.destination)
  sound.start(audioContext.currentTime)
  sound.stop(audioContext.currentTime + duration)
}

// --- IRONCLASH specific sounds ---

export function playHitSound() {
  // Thumpy hit sound - fundamental + harmonics
  playOscillator('sine', 120, 0.15, 0.4, 'percussive')
  // Add short click
  playOscillator('triangle', 400, 0.08, 0.3, 'percussive')
}

export function playBlockSound() {
  // Tick/block sound
  playOscillator('sine', 200, 0.1, 0.2, 'decay')
}

export function playKOSound() {
  // Low booming KO sound
  // Fundamental
  playOscillator('sine', 80, 0.4, 0.3, 'percussive')
  // Fifth
  playOscillator('sine', 120, 0.4, 0.2, 'percussive')
  // Octave
  playOscillator('sine', 160, 0.3, 0.15, 'percussive')
}

export function playDashSound() {
  // Quick air whoosh
  playNoise(0.12, 0.16)
  playOscillator('triangle', 240, 0.09, 0.1, 'decay')
}

export function playFireballSound() {
  // Charged orb launch: swept high tone over a low body
  playOscillator('sawtooth', 430, 0.26, 0.1, 'decay')
  playOscillator('sine', 130, 0.3, 0.16, 'decay')
}

export function playClickSound() {
  // Short click for round start
  playOscillator('sine', 500, 0.05, 0.2, 'percussive')
}

// Round start fanfare (simple)
export function playRoundStartSound() {
  playClickSound()
  // Small interval later
  setTimeout(() => {
    playClickSound()
  }, 80)
}