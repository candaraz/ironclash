import { STAGE_W, STAGE_H, FLOOR_Y, GRAVITY, MAX_HEALTH, WINS_NEEDED } from './config.js'

// Fighter states
export const FIGHTER_STATE = {
  IDLE: 'idle',
  WALK: 'walk',
  JUMP: 'jump',
  ATTACK_LIGHT: 'attack_light',
  ATTACK_HEAVY: 'attack_heavy',
  BLOCK: 'block',
  HITSTUN: 'hitstun',
  KO: 'ko'
}

// Fighter data: reach, damage, recovery, etc.
const FIGHTER_DATA = {
  BRUNO: {
    color: 'orange',
    reachLight: 100,
    reachHeavy: 140,
    lightDamage: 4,
    heavyDamage: 9,
    lightStartup: 5,
    heavyStartup: 18,
    lightRecovery: 8,
    heavyRecovery: 22,
    walkSpeed: 120,
    jumpHeight: 150,
    gravity: GRAVITY,
    floorY: FLOOR_Y,
    maxHealth: MAX_HEALTH
  },
  VEKTOR: {
    color: 'teal',
    reachLight: 80,
    reachHeavy: 110,
    lightDamage: 4,
    heavyDamage: 9,
    lightStartup: 3,
    heavyStartup: 15,
    lightRecovery: 5,
    heavyRecovery: 16,
    walkSpeed: 150,
    jumpHeight: 180,
    gravity: GRAVITY,
    floorY: FLOOR_Y,
    maxHealth: MAX_HEALTH
  }
}

// Create a fighter
export function createFighter(type, playerIndex, startX) {
  const data = FIGHTER_DATA[type]
  return {
    type,
    playerIndex,
    x: startX,
    y: data.floorY,
    vx: 0,
    vy: 0,
    facing: playerIndex === 1 ? 1 : -1, // facing right for p1, left for p2
    health: data.maxHealth,
    maxHealth: data.maxHealth,
    state: FIGHTER_STATE.IDLE,
    previousState: null,
    attackTimer: 0,
    attackFrame: 0,
    recoveryTimer: 0,
    hitstopTimer: 0,
    isBlocking: false,
    isHit: false,
    knockback: 0,
    // hit box dimensions
    hitBox: { x: 0, y: 0, w: 40, h: 60 },
    // attack box dimensions (extends from center based on facing)
    attackBoxLight: { w: 80, h: 60 },
    attackBoxHeavy: { w: 120, h: 60 }
  }
}

// Update fighter position and state
export function updateFighter(fighter, input, delta) {
  if (fighter.state === FIGHTER_STATE.KO || fighter.state === FIGHTER_STATE.HITSTUN) {
    // Apply knockback during hitstun
    if (fighter.knockback !== 0) {
      fighter.x += fighter.knockback * delta
      fighter.knockback *= 0.9  // dampen
    }
    fighter.hitstopTimer -= delta
    if (fighter.hitstopTimer <= 0) {
      if (fighter.state === FIGHTER_STATE.KO) {
        // Stay KO
        fighter.x = Math.max(0, Math.min(STAGE_W - 50, fighter.x))
        return fighter
      }
      // Exit hitstun to idle or block
      if (fighter.isBlocking) {
        fighter.state = FIGHTER_STATE.BLOCK
      } else {
        fighter.state = FIGHTER_STATE.IDLE
      }
    }
    return fighter
  }

  // Movement
  if (fighter.state !== FIGHTER_STATE.ATTACK_LIGHT && fighter.state !== FIGHTER_STATE.ATTACK_HEAVY && fighter.state !== FIGHTER_STATE.BLOCK) {
    if (input.moveLeft.pressed && input.moveLeft.justPressed) {
      fighter.vx = -fighter.walkSpeed
      fighter.facing = -1
      fighter.state = FIGHTER_STATE.WALK
    } else if (input.moveRight.pressed && input.moveRight.justPressed) {
      fighter.vx = fighter.walkSpeed
      fighter.facing = 1
      fighter.state = FIGHTER_STATE.WALK
    } else if (!input.moveLeft.pressed && !input.moveRight.pressed) {
      fighter.vx = 0
      if (fighter.state === FIGHTER_STATE.WALK) {
        fighter.state = FIGHTER_STATE.IDLE
      }
    }
    fighter.x += fighter.vx * delta
  }

  // Keep fighters on stage
  fighter.x = Math.max(20, Math.min(STAGE_W - 20, fighter.x))

  // Gravity and floor
  if (fighter.state !== FIGHTER_STATE.JUMP || fighter.y < fighter.floorY) {
    fighter.vy += fighter.gravity * delta
  }
  fighter.y += fighter.vy * delta

  if (fighter.y >= fighter.floorY) {
    fighter.y = fighter.floorY
    fighter.vy = 0
    if (fighter.state === FIGHTER_STATE.JUMP) {
      fighter.state = FIGHTER_STATE.IDLE
    }
  }

  // Input handling for attacks
  const now = performance.now()

  // Player light attack
  if (input.lightAttack.justPressed && fighter.state === FIGHTER_STATE.IDLE) {
    fighter.state = FIGHTER_STATE.ATTACK_LIGHT
    fighter.attackFrame = 0
    fighter.attackTimer = data.lightStartup
    fighter.vy = 0 // stop gravity during attack
    fighter.vx = 0 // stop movement during attack
  }

  // Player heavy attack
  if (input.heavyAttack.justPressed && fighter.state === FIGHTER_STATE.IDLE) {
    fighter.state = FIGHTER_STATE.ATTACK_HEAVY
    fighter.attackFrame = 0
    fighter.attackTimer = data.heavyStartup
    fighter.vy = 0
    fighter.vx = 0
  }

  // Attack frame advancement
  if (fighter.state === FIGHTER_STATE.ATTACK_LIGHT || fighter.state === FIGHTER_STATE.ATTACK_HEAVY) {
    fighter.attackTimer -= delta
    fighter.attackFrame++

    // Attack active frames
    const data = FIGHTER_DATA[fighter.type]
    const isHeavy = fighter.state === FIGHTER_STATE.ATTACK_HEAVY
    const reach = isHeavy ? data.reachHeavy : data.reachLight
    const damage = isHeavy ? data.heavyDamage : data.lightDamage
    const startup = isHeavy ? data.heavyStartup : data.lightStartup
    const recovery = isHeavy ? data.heavyRecovery : data.lightRecovery

    // When attack is active (after startup, before recovery)
    if (fighter.attackFrame >= startup && fighter.attackFrame < startup + 8) {
      // Attack is active - check collision in combat.js
    }

    // Recovery
    if (fighter.attackFrame >= startup + 8) {
      fighter.state = FIGHTER_STATE.IDLE
      fighter.attackTimer = 0
      fighter.attackFrame = 0
    }
  }

  return fighter
}

// Check if fighter can act
export function canAct(fighter) {
  return fighter.state === FIGHTER_STATE.IDLE || fighter.state === FIGHTER_STATE.WALK
}

// Get opponent reach based on fighter type and facing
export function getOpponentReach(fighter, isHeavy) {
  const data = FIGHTER_DATA[fighter.type]
  return isHeavy ? data.reachHeavy : data.reachLight
}