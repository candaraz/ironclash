import { initInput, getPlayerState, attachInput } from './input.js'
import { createFighter, updateFighter, canAct } from './fighters.js'
import { resolveAttack, HitSpark, resetBlocks } from './combat.js'
import { initRender, render } from './render.js'
import { initAudio as initAudioObj, enableAudioOnInteraction, playHitSound, playBlockSound, playKOSound, playClickSound, playRoundStartSound } from './audio.js'
import { STAGE_W, STAGE_H, FLOOR_Y, GRAVITY, ROUND_SECONDS, WINS_NEEDED } from './config.js'

// Game states
export const GAME_STATE = {
  TITLE: 'title',
  ROUND_INTRO: 'round_intro',
  FIGHTING: 'fighting',
  ROUND_END: 'round_end',
  MATCH_END: 'match_end'
}

// Round state
export const ROUND_STATE = {
  INTRO: 'intro',
  FIGHTING: 'fighting',
  END: 'end'
}

// Initialize game objects
let gameState = GAME_STATE.TITLE
let roundState = ROUND_STATE.INTRO
let roundTime = ROUND_SECONDS
let matchWinsP1 = 0
let matchWinsP2 = 0
let lastTime = 0
let accumulatedTime = 0
const fixedDelta = 1000 / 60 // 60 Hz

// Fighters
let fighter1 = null
let fighter2 = null

// Spark particles
let sparkParticles = []

// Input init
function initInputSystem() {
  initInput()
  attachInput()
}

// Audio init
function initAudioSystem() {
  initAudioObj()
  enableAudioOnInteraction()
}

// Render init
function initRenderSystem(canvasElement) {
  initRender(canvasElement)
}

// Start a new round
function startRound() {
  // Create fighters if not existing
  if (!fighter1 || !fighter2) {
    fighter1 = createFighter('BRUNO', 1, 200) // left side
    fighter2 = createFighter('VEKTOR', 2, STAGE_W - 200) // right side
  }
  
  // Reset fighter states
  fighter1.health = fighter1.maxHealth
  fighter2.health = fighter2.maxHealth
  fighter1.state = 'idle'
  fighter2.state = 'idle'
  fighter1.vx = 0
  fighter2.vx = 0
  fighter1.vy = 0
  fighter2.vy = 0
  fighter1.knockback = 0
  fighter2.knockback = 0
  fighter1.isBlocking = false
  fighter2.isBlocking = false
  fighter1.hitstopTimer = 0
  fighter2.hitstopTimer = 0
  
  // Reset round time
  roundTime = ROUND_SECONDS
  sparkParticles = []
  
  roundState = ROUND_STATE.FIGHTING
  gameState = GAME_STATE.FIGHTING
  
  // Play round start sound
  setTimeout(() => {
    playRoundStartSound()
  }, 500)
}

// Start the match
function startMatch() {
  matchWinsP1 = 0
  matchWinsP2 = 0
  startRound()
}

// Update game logic per fixed timestep
function update(delta) {
  // Only simulate while fighting
  if (gameState === GAME_STATE.FIGHTING) {
    accumulatedTime += delta

    // Process fixed-step updates
    while (accumulatedTime >= fixedDelta) {
      const p1State = getPlayerState(1)
      const p2State = getPlayerState(2)

      // Fighters always face each other
      fighter1.facing = fighter2.x >= fighter1.x ? 1 : -1
      fighter2.facing = fighter1.x >= fighter2.x ? 1 : -1

      // Update fighters
      updateFighter(fighter1, p1State, fixedDelta / 1000)
      updateFighter(fighter2, p2State, fixedDelta / 1000)

      // Body separation: fighters cannot overlap
      const minGap = 44
      const dx = fighter2.x - fighter1.x
      if (Math.abs(dx) < minGap) {
        const push = (minGap - Math.abs(dx)) / 2
        const dir = dx >= 0 ? 1 : -1
        fighter1.x -= dir * push
        fighter2.x += dir * push
        fighter1.x = Math.max(20, Math.min(STAGE_W - 20, fighter1.x))
        fighter2.x = Math.max(20, Math.min(STAGE_W - 20, fighter2.x))
      }

      // Resolve attacks during their active frames
      if ((fighter1.state === 'attack_light' || fighter1.state === 'attack_heavy') && fighter1.attackActive) {
        const result = resolveAttack(fighter1, fighter2, fighter1.state === 'attack_heavy')
        if (result.hit) {
          sparkParticles.push(new HitSpark(fighter2.x, fighter2.y - 90, '#ffeecc', { vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10 }))
          if (!result.blocked) { playHitSound() } else { playBlockSound() }
        }
      }
      if ((fighter2.state === 'attack_light' || fighter2.state === 'attack_heavy') && fighter2.attackActive) {
        const result = resolveAttack(fighter2, fighter1, fighter2.state === 'attack_heavy')
        if (result.hit) {
          sparkParticles.push(new HitSpark(fighter1.x, fighter1.y - 90, '#ffeecc', { vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10 }))
          if (!result.blocked) { playHitSound() } else { playBlockSound() }
        }
      }

      // Round timer
      roundTime -= fixedDelta / 1000
      if (roundTime <= 0) {
        roundTime = 0
        if (fighter1.health > fighter2.health) matchWinsP1++
        else if (fighter2.health > fighter1.health) matchWinsP2++
        roundState = ROUND_STATE.END
        gameState = GAME_STATE.ROUND_END
        setTimeout(() => {
          if (matchWinsP1 >= WINS_NEEDED || matchWinsP2 >= WINS_NEEDED) {
            gameState = GAME_STATE.MATCH_END
          } else {
            startRound()
          }
        }, 2000)
      }

      // KO checks
      if (fighter1.health <= 0 && fighter1.state !== 'ko') {
        fighter1.state = 'ko'
        playKOSound()
        gameState = GAME_STATE.ROUND_END
        setTimeout(() => {
          matchWinsP2++
          if (matchWinsP2 >= WINS_NEEDED) {
            gameState = GAME_STATE.MATCH_END
          } else {
            startRound()
          }
        }, 2000)
      }
      if (fighter2.health <= 0 && fighter2.state !== 'ko') {
        fighter2.state = 'ko'
        playKOSound()
        gameState = GAME_STATE.ROUND_END
        setTimeout(() => {
          matchWinsP1++
          if (matchWinsP1 >= WINS_NEEDED) {
            gameState = GAME_STATE.MATCH_END
          } else {
            startRound()
          }
        }, 2000)
      }

      accumulatedTime -= fixedDelta
    }
  } else {
    accumulatedTime = 0
  }

  // Update spark particles
  sparkParticles = sparkParticles.filter(s => {
    s.update(fixedDelta)
    return s.life > 0
  })
}


// Main game loop
function gameLoop(timestamp) {
  const delta = timestamp - (lastTime || timestamp)
  lastTime = timestamp
  
  update(delta)
  
  // Render
  render(fighter1, fighter2, roundTime, gameState === GAME_STATE.FIGHTING ? 'fighting' : gameState, sparkParticles, { p1: matchWinsP1, p2: matchWinsP2 })
  
    // State machine transitions
  switch (gameState) {
    case GAME_STATE.TITLE:
      // Wait for Start
      const t1 = getPlayerState(1)
      const t2 = getPlayerState(2)
      if (t1.lightAttack.justPressed || t1.heavyAttack.justPressed || t1.moveLeft.justPressed || t1.moveRight.justPressed ||
          t2.lightAttack.justPressed || t2.heavyAttack.justPressed || t2.moveLeft.justPressed || t2.moveRight.justPressed) {
        startMatch()
      }
      break
      
    case GAME_STATE.ROUND_END:
      // Wait a moment then either start new round or check match end
      // Handled in update() already
      if (matchWinsP1 >= WINS_NEEDED) {
        gameState = GAME_STATE.MATCH_END
      } else if (matchWinsP2 >= WINS_NEEDED) {
        gameState = GAME_STATE.MATCH_END
      }
      break
      
    case GAME_STATE.MATCH_END:
      // Wait for rematch
      const t3 = getPlayerState(1)
      const t4 = getPlayerState(2)
      if (t3.lightAttack.justPressed || t3.heavyAttack.justPressed || t3.moveLeft.justPressed || t3.moveRight.justPressed ||
          t4.lightAttack.justPressed || t4.heavyAttack.justPressed || t4.moveLeft.justPressed || t4.moveRight.justPressed) {
        startMatch()
      }
      break
  }

  initInput()

  requestAnimationFrame(gameLoop)

}

// Attach input after first interaction
function attachInputSystem() {
  // Already attached in initInputSystem, but ensure it works after unmute
  setTimeout(initInputSystem, 100)
}

// Public init function
export function init(canvasElement) {
  // Initialize all systems
  initAudioSystem()
  initRenderSystem(canvasElement)
  initInputSystem()
  attachInputSystem()
  
  // Start game loop
  lastTime = 0
  fighter1 = createFighter('BRUNO', 1, 200) // left side
  fighter2 = createFighter('VEKTOR', 2, STAGE_W - 200) // right side
  requestAnimationFrame(gameLoop)
  
  // Make game state available for debugging/inspection
  return {
    GAME_STATE,
    ROUND_STATE,
    getFighter1: () => fighter1,
    getFighter2: () => fighter2,
    getRoundTime: () => roundTime,
    getMatchWins: () => ({ p1: matchWinsP1, p2: matchWinsP2 })
  }
}