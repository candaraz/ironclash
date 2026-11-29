import {
  STAGE_W, FLOOR_Y, GRAVITY, MAX_HEALTH,
  METER_MAX, SPECIAL_COST, DASH_SPEED, DASH_TIME, DASH_COOLDOWN
} from './config.js'

// Fighter states
export const FIGHTER_STATE = {
  IDLE: 'idle',
  WALK: 'walk',
  JUMP: 'jump',
  ATTACK_LIGHT: 'attack_light',
  ATTACK_HEAVY: 'attack_heavy',
  BLOCK: 'block',
  HITSTUN: 'hitstun',
  DASH: 'dash',
  SPECIAL: 'special_cast',
  VICTORY: 'victory',
  KO: 'ko'
}

// Fighter data: reach, damage, recovery, etc.
export const FIGHTER_DATA = {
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
    specialStartup: 12,
    specialRecovery: 20,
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
    specialStartup: 10,
    specialRecovery: 18,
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
    hasHit: false,
    attackActive: false,
    knockback: 0,
    // special meter (0-100) and dash state
    meter: 0,
    specialFired: false,
    projectileActive: false,
    justDashed: false,
    dashTimer: 0,
    dashCooldown: 0,
    dashDir: 1,
    // hit box dimensions
    hitBox: { x: 0, y: 0, w: 40, h: 60 },
    // attack box dimensions (extends from center based on facing)
    attackBoxLight: { w: 80, h: 60 },
    attackBoxHeavy: { w: 120, h: 60 }
  }
}

// Update fighter position and state
export function updateFighter(fighter, input, delta) {
  const data = FIGHTER_DATA[fighter.type]

  // Dash cooldown ticks down even while recovering from other actions
  if (fighter.dashCooldown > 0) fighter.dashCooldown = Math.max(0, fighter.dashCooldown - delta)

  // Hitstop freeze (timers are milliseconds; delta is seconds)
  if (fighter.hitstopTimer > 0 && fighter.state !== FIGHTER_STATE.KO) {
    fighter.hitstopTimer -= delta * 1000
    if (fighter.state === FIGHTER_STATE.HITSTUN) {
      fighter.x += fighter.knockback * delta
      fighter.knockback *= 0.9
      fighter.x = Math.max(20, Math.min(STAGE_W - 20, fighter.x))
    }
    if (fighter.hitstopTimer <= 0 && fighter.state === FIGHTER_STATE.HITSTUN) {
      fighter.state = fighter.isBlocking ? FIGHTER_STATE.BLOCK : FIGHTER_STATE.IDLE
    }
    return fighter
  }

  if (fighter.state === FIGHTER_STATE.KO) {
    fighter.x += fighter.knockback * delta
    fighter.knockback *= 0.9
    fighter.x = Math.max(20, Math.min(STAGE_W - 20, fighter.x))
    return fighter
  }

  const grounded = fighter.y >= data.floorY
  const busy = fighter.state === FIGHTER_STATE.ATTACK_LIGHT || fighter.state === FIGHTER_STATE.ATTACK_HEAVY || fighter.state === FIGHTER_STATE.HITSTUN || fighter.state === FIGHTER_STATE.SPECIAL

  // --- Dash: a double-tapped direction bursts forward on the ground ---
  if (!busy && grounded && fighter.dashCooldown <= 0) {
    const dir = input.moveLeft.doubleTap ? -1 : input.moveRight.doubleTap ? 1 : 0
    if (dir !== 0) {
      fighter.state = FIGHTER_STATE.DASH
      fighter.dashDir = dir
      fighter.dashTimer = DASH_TIME
      fighter.dashCooldown = DASH_COOLDOWN
      fighter.vx = dir * DASH_SPEED
      fighter.isBlocking = false
      fighter.justDashed = true
    }
  }
  if (fighter.state === FIGHTER_STATE.DASH) {
    // Move no further than the dash has left, so the burst covers DASH_DISTANCE
    const step = Math.min(delta, fighter.dashTimer)
    fighter.x += fighter.dashDir * DASH_SPEED * step
    fighter.dashTimer -= delta
    fighter.x = Math.max(20, Math.min(STAGE_W - 20, fighter.x))
    if (fighter.dashTimer <= 0) {
      fighter.state = FIGHTER_STATE.IDLE
      fighter.vx = 0
    }
    return fighter
  }

  // Block is held, not pressed
  if (!busy && grounded) {
    if (input.block.pressed) {
      fighter.state = FIGHTER_STATE.BLOCK
      fighter.isBlocking = true
      fighter.vx = 0
    } else if (fighter.state === FIGHTER_STATE.BLOCK) {
      fighter.state = FIGHTER_STATE.IDLE
      fighter.isBlocking = false
    }
  }
  if (fighter.state !== FIGHTER_STATE.BLOCK) fighter.isBlocking = false

  // Walking uses held keys
  if (!busy && fighter.state !== FIGHTER_STATE.BLOCK && grounded) {
    if (input.moveLeft.pressed) {
      fighter.vx = -data.walkSpeed
      fighter.state = FIGHTER_STATE.WALK
    } else if (input.moveRight.pressed) {
      fighter.vx = data.walkSpeed
      fighter.state = FIGHTER_STATE.WALK
    } else {
      fighter.vx = 0
      if (fighter.state === FIGHTER_STATE.WALK) fighter.state = FIGHTER_STATE.IDLE
    }
    fighter.x += fighter.vx * delta
  }

  // Jump
  if (!busy && fighter.state !== FIGHTER_STATE.BLOCK && grounded && input.jump.justPressed) {
    fighter.vy = -Math.sqrt(2 * data.gravity * data.jumpHeight)
    fighter.state = FIGHTER_STATE.JUMP
  }

  // Gravity and floor
  fighter.vy += data.gravity * delta
  fighter.y += fighter.vy * delta
  if (fighter.y >= data.floorY) {
    fighter.y = data.floorY
    fighter.vy = 0
    if (fighter.state === FIGHTER_STATE.JUMP) fighter.state = FIGHTER_STATE.IDLE
  }

  fighter.x = Math.max(20, Math.min(STAGE_W - 20, fighter.x))

  // Attacks start from idle or walk
  if (input.lightAttack.justPressed && canAct(fighter)) {
    fighter.state = FIGHTER_STATE.ATTACK_LIGHT
    fighter.attackFrame = 0
    fighter.hasHit = false
    fighter.vx = 0
  }
  if (input.heavyAttack.justPressed && canAct(fighter)) {
    fighter.state = FIGHTER_STATE.ATTACK_HEAVY
    fighter.attackFrame = 0
    fighter.hasHit = false
    fighter.vx = 0
  }

  // Special: costs half the meter and casts the projectile (one orb at a time)
  if (input.special.justPressed && canAct(fighter) && fighter.meter >= SPECIAL_COST && !fighter.projectileActive) {
    fighter.meter -= SPECIAL_COST
    fighter.state = FIGHTER_STATE.SPECIAL
    fighter.attackFrame = 0
    fighter.specialFired = false
    fighter.vx = 0
    fighter.isBlocking = false
  }

  // Cast progression: startup, muzzle frame, recovery
  if (fighter.state === FIGHTER_STATE.SPECIAL) {
    fighter.attackFrame++
    if (fighter.attackFrame === data.specialStartup) fighter.specialFired = true
    if (fighter.attackFrame >= data.specialStartup + data.specialRecovery) {
      fighter.state = FIGHTER_STATE.IDLE
      fighter.attackFrame = 0
    }
  }

  // Attack progression: startup, 8 active frames, recovery, back to idle
  if (fighter.state === FIGHTER_STATE.ATTACK_LIGHT || fighter.state === FIGHTER_STATE.ATTACK_HEAVY) {
    fighter.attackFrame++
    const isHeavy = fighter.state === FIGHTER_STATE.ATTACK_HEAVY
    const startup = isHeavy ? data.heavyStartup : data.lightStartup
    const recovery = isHeavy ? data.heavyRecovery : data.lightRecovery
    fighter.attackActive = fighter.attackFrame >= startup && fighter.attackFrame < startup + 8
    if (fighter.attackFrame >= startup + 8 + recovery) {
      fighter.state = FIGHTER_STATE.IDLE
      fighter.attackFrame = 0
      fighter.attackActive = false
    }
  } else {
    fighter.attackActive = false
  }

  return fighter
}

// Check if fighter can act
export function canAct(fighter) {
  return fighter.state === FIGHTER_STATE.IDLE || fighter.state === FIGHTER_STATE.WALK
}

// Add meter, clamped to the maximum
export function addMeter(fighter, amount) {
  fighter.meter = Math.max(0, Math.min(METER_MAX, fighter.meter + amount))
}

// Get opponent reach based on fighter type and facing
export function getOpponentReach(fighter, isHeavy) {
  const data = FIGHTER_DATA[fighter.type]
  return isHeavy ? data.reachHeavy : data.reachLight
}