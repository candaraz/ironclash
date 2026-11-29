import { initInput, getPlayerState, attachInput } from './input.js'
import { createFighter, updateFighter } from './fighters.js'
import { resolveAttack, HitSpark, MuzzleFlash, Projectile } from './combat.js'
import { initRender, render } from './render.js'
import { initAudio as initAudioObj, enableAudioOnInteraction, playHitSound, playBlockSound, playKOSound, playClickSound, playRoundStartSound, playDashSound, playFireballSound } from './audio.js'
import {
  STAGE_W, ROUND_SECONDS, WINS_NEEDED,
  KO_SLOWMO_TIME, KO_SLOWMO_SCALE, ROUND_BANNER_TIME, ROUND_END_PAUSE,
  SHAKE_HEAVY, SHAKE_KO
} from './config.js'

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

// Neutral input used while the round is being decided
const NO_INPUT = {
  moveLeft: { pressed: false, justPressed: false, doubleTap: false },
  moveRight: { pressed: false, justPressed: false, doubleTap: false },
  jump: { pressed: false, justPressed: false },
  block: { pressed: false, justPressed: false },
  lightAttack: { pressed: false, justPressed: false },
  heavyAttack: { pressed: false, justPressed: false },
  special: { pressed: false, justPressed: false }
}

const FIREBALL_COLOR = { BRUNO: '#ff8c40', VEKTOR: '#3fd6f0' }

// Initialize game objects
let gameState = GAME_STATE.TITLE
let roundState = ROUND_STATE.INTRO
let roundTime = ROUND_SECONDS
let roundNumber = 0
let matchWinsP1 = 0
let matchWinsP2 = 0
let lastTime = 0
let accumulatedTime = 0
const fixedDelta = 1000 / 60 // 60 Hz

// Fighters
let fighter1 = null
let fighter2 = null

// Effects
let sparkParticles = []
let projectiles = []

// Round presentation
let introTimer = 0         // seconds left in the round intro
let fightBannerShown = false
let koTimer = 0            // seconds of KO slow motion left
let roundEndTimer = 0      // ms of round-end pause left
let roundOver = false
let roundWinner = 0
let banner = null          // { text, life, duration }
let shakeTimer = 0         // seconds left
let shakeDuration = 0
let shakeStrength = 0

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

// --- Round flow -------------------------------------------------------------

function showBanner(text, duration) {
  banner = { text, life: duration, duration }
}

function addShake(strength, time) {
  // Replace the current shake only when the new one is at least as strong
  const currentAmplitude = shakeDuration > 0 ? shakeStrength * (shakeTimer / shakeDuration) : 0
  if (strength < currentAmplitude) return
  shakeStrength = strength
  shakeDuration = time
  shakeTimer = time
}

function getShakeOffset() {
  if (shakeTimer <= 0 || shakeDuration <= 0) return { x: 0, y: 0 }
  const amplitude = shakeStrength * (shakeTimer / shakeDuration)
  const phase = shakeTimer * 60
  return {
    x: Math.sin(phase * 1.9) * amplitude,
    y: Math.cos(phase * 2.7) * amplitude * 0.7
  }
}

function resetFighterForRound(fighter) {
  fighter.health = fighter.maxHealth
  fighter.state = 'idle'
  fighter.vx = 0
  fighter.vy = 0
  fighter.knockback = 0
  fighter.isBlocking = false
  fighter.hitstopTimer = 0
  fighter.attackFrame = 0
  fighter.attackActive = false
  fighter.hasHit = false
  fighter.specialFired = false
  fighter.projectileActive = false
  fighter.justDashed = false
  fighter.dashTimer = 0
  fighter.dashCooldown = 0
}

// Start a new round: fighters are frozen behind the ROUND / FIGHT banners
function startRound() {
  // Create fighters if not existing
  if (!fighter1 || !fighter2) {
    fighter1 = createFighter('BRUNO', 1, 200) // left side
    fighter2 = createFighter('VEKTOR', 2, STAGE_W - 200) // right side
  }

  roundNumber++
  resetFighterForRound(fighter1)
  resetFighterForRound(fighter2)

  roundTime = ROUND_SECONDS
  sparkParticles = []
  projectiles = []
  roundWinner = 0
  roundOver = false
  koTimer = 0
  accumulatedTime = 0
  introTimer = ROUND_BANNER_TIME * 2
  fightBannerShown = false

  roundState = ROUND_STATE.INTRO
  gameState = GAME_STATE.ROUND_INTRO
  showBanner(`ROUND ${roundNumber}`, ROUND_BANNER_TIME)
  playRoundStartSound()
}

// Start the match
function startMatch() {
  matchWinsP1 = 0
  matchWinsP2 = 0
  roundNumber = 0
  if (fighter1 && fighter2) {
    fighter1.meter = 0
    fighter2.meter = 0
  }
  startRound()
}

// Decide the round: the winner takes the victory pose, the result is tallied
function endRound(winner) {
  if (roundState === ROUND_STATE.END) return

  roundState = ROUND_STATE.END
  gameState = GAME_STATE.ROUND_END
  roundEndTimer = ROUND_END_PAUSE
  roundOver = true
  koTimer = 0
  projectiles = []
  fighter1.projectileActive = false
  fighter2.projectileActive = false

  if (winner === 1) {
    matchWinsP1++
    fighter1.state = 'victory'
  } else if (winner === 2) {
    matchWinsP2++
    fighter2.state = 'victory'
  }
}

function handleKO(loser, winner) {
  if (roundOver) return

  roundOver = true
  roundWinner = winner
  loser.state = 'ko'
  loser.vx = 0
  loser.attackActive = false
  loser.isBlocking = false

  koTimer = KO_SLOWMO_TIME
  addShake(SHAKE_KO.strength, SHAKE_KO.time)
  showBanner('K.O.', KO_SLOWMO_TIME)
  playKOSound()
}

function checkKO() {
  if (roundOver) return
  if (fighter1.health <= 0) handleKO(fighter1, 2)
  else if (fighter2.health <= 0) handleKO(fighter2, 1)
}

// Fire the special projectile once the cast reaches its muzzle frame
function fireProjectile(fighter) {
  if (!fighter.specialFired) return
  fighter.specialFired = false

  // One active projectile per fighter
  if (projectiles.some(p => p.owner === fighter)) return

  const color = FIREBALL_COLOR[fighter.type] || '#ffd36b'
  const orb = new Projectile(fighter, color)
  projectiles.push(orb)
  fighter.projectileActive = true
  sparkParticles.push(new MuzzleFlash(orb.x, orb.y, color))
  playFireballSound()
}

// --- Simulation -------------------------------------------------------------

function simulateStep() {
  const dt = fixedDelta / 1000
  const p1Input = roundOver ? NO_INPUT : getPlayerState(1)
  const p2Input = roundOver ? NO_INPUT : getPlayerState(2)

  // Fighters always face each other
  fighter1.facing = fighter2.x >= fighter1.x ? 1 : -1
  fighter2.facing = fighter1.x >= fighter2.x ? 1 : -1

  updateFighter(fighter1, p1Input, dt)
  updateFighter(fighter2, p2Input, dt)

  // Dash sounds (the dash itself is started inside updateFighter)
  if (fighter1.justDashed) { fighter1.justDashed = false; playDashSound() }
  if (fighter2.justDashed) { fighter2.justDashed = false; playDashSound() }

  fireProjectile(fighter1)
  fireProjectile(fighter2)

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

  // Resolve melee attacks during their active frames
  if (!roundOver) {
    const pairs = [[fighter1, fighter2], [fighter2, fighter1]]
    for (const [attacker, defender] of pairs) {
      if ((attacker.state === 'attack_light' || attacker.state === 'attack_heavy') && attacker.attackActive) {
        const isHeavy = attacker.state === 'attack_heavy'
        const result = resolveAttack(attacker, defender, isHeavy)
        if (result.hit) {
          sparkParticles.push(new HitSpark(defender.x, defender.y - 90, '#ffeecc', { vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10 }))
          if (result.blocked) {
            playBlockSound()
          } else {
            playHitSound()
            if (isHeavy) addShake(SHAKE_HEAVY.strength, SHAKE_HEAVY.time)
          }
        }
      }
    }
  }

  // Projectiles travel in simulation time, so they slow down with the KO.
  // Once the round is decided they freeze instead of hurting the winner.
  for (const orb of projectiles) {
    if (roundOver) break
    const defender = orb.owner === fighter1 ? fighter2 : fighter1
    const event = orb.update(dt, defender)
    if (event) {
      sparkParticles.push(new HitSpark(event.x, event.y, event.color, { vx: (Math.random() - 0.5) * 12, vy: (Math.random() - 0.5) * 12 }))
      if (event.blocked) playBlockSound()
      else playHitSound()
    }
  }
  projectiles = projectiles.filter(orb => !orb.dead)

  // The owner may cast again once their orb is gone
  for (const fighter of [fighter1, fighter2]) {
    if (fighter.projectileActive && !projectiles.some(orb => orb.owner === fighter)) {
      fighter.projectileActive = false
    }
  }

  // Round timer
  if (!roundOver) {
    roundTime -= dt
    if (roundTime <= 0) {
      roundTime = 0
      const winner = fighter1.health > fighter2.health ? 1 : fighter2.health > fighter1.health ? 2 : 0
      endRound(winner)
      return
    }
  }

  checkKO()
}

function updateIntro(delta) {
  introTimer -= delta / 1000

  if (!fightBannerShown && introTimer <= ROUND_BANNER_TIME) {
    fightBannerShown = true
    showBanner('FIGHT!', ROUND_BANNER_TIME)
    playClickSound()
  }

  if (introTimer <= 0) {
    accumulatedTime = 0
    roundState = ROUND_STATE.FIGHTING
    gameState = GAME_STATE.FIGHTING
  }
}

function updateFighting(delta) {
  let timeScale = 1

  // KO slow motion, measured in real time
  if (koTimer > 0) {
    koTimer = Math.max(0, koTimer - delta / 1000)
    timeScale = KO_SLOWMO_SCALE
    if (koTimer <= 0) {
      endRound(roundWinner)
      return
    }
  }

  accumulatedTime += delta * timeScale
  while (accumulatedTime >= fixedDelta) {
    simulateStep()
    accumulatedTime -= fixedDelta
  }
}

function updateRoundEnd(delta) {
  roundEndTimer -= delta
  if (roundEndTimer > 0) return

  if (matchWinsP1 >= WINS_NEEDED || matchWinsP2 >= WINS_NEEDED) {
    gameState = GAME_STATE.MATCH_END
  } else {
    startRound()
  }
}

// Update game logic per frame
function update(delta) {
  const dtSeconds = delta / 1000

  // Banners and screen shake run on real time
  if (banner) {
    banner.life -= dtSeconds
    if (banner.life <= 0) banner = null
  }
  if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dtSeconds)

  if (gameState === GAME_STATE.ROUND_INTRO) {
    updateIntro(delta)
  } else if (gameState === GAME_STATE.FIGHTING) {
    updateFighting(delta)
  } else if (gameState === GAME_STATE.ROUND_END) {
    updateRoundEnd(delta)
  } else {
    accumulatedTime = 0
  }

  // Update spark / flash particles
  sparkParticles = sparkParticles.filter(s => {
    s.update(delta)
    return s.life > 0
  })
}

// Main game loop
function gameLoop(timestamp) {
  const delta = timestamp - (lastTime || timestamp)
  lastTime = timestamp

  update(delta)

  const displayState = gameState === GAME_STATE.FIGHTING ? 'fighting' : gameState
  render(fighter1, fighter2, roundTime, displayState, sparkParticles, { p1: matchWinsP1, p2: matchWinsP2 }, {
    projectiles,
    shake: getShakeOffset(),
    banner: banner ? { text: banner.text, t: 1 - banner.life / banner.duration } : null
  })

  // State machine transitions
  switch (gameState) {
    case GAME_STATE.TITLE: {
      const t1 = getPlayerState(1)
      const t2 = getPlayerState(2)
      if (t1.lightAttack.justPressed || t1.heavyAttack.justPressed || t1.special.justPressed || t1.moveLeft.justPressed || t1.moveRight.justPressed ||
          t2.lightAttack.justPressed || t2.heavyAttack.justPressed || t2.special.justPressed || t2.moveLeft.justPressed || t2.moveRight.justPressed) {
        startMatch()
      }
      break
    }

    case GAME_STATE.ROUND_END:
      // The pause timer in updateRoundEnd() decides what comes next
      break

    case GAME_STATE.MATCH_END: {
      const t3 = getPlayerState(1)
      const t4 = getPlayerState(2)
      if (t3.lightAttack.justPressed || t3.heavyAttack.justPressed || t3.moveLeft.justPressed || t3.moveRight.justPressed ||
          t4.lightAttack.justPressed || t4.heavyAttack.justPressed || t4.moveLeft.justPressed || t4.moveRight.justPressed) {
        startMatch()
      }
      break
    }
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
