import { FIGHTER_STATE, FIGHTER_DATA, addMeter } from './fighters.js'
import {
  STAGE_W, METER_ON_LAND_LIGHT, METER_ON_LAND_HEAVY, METER_ON_TAKE,
  FIREBALL_SPEED, FIREBALL_DAMAGE, FIREBALL_CHIP
} from './config.js'

// Hit spark particle
export class HitSpark {
  constructor(x, y, color, velocity) {
    this.x = x
    this.y = y
    this.color = color
    this.vx = velocity.vx || 0
    this.vy = velocity.vy || 0
    this.life = 200  // ms
    this.maxLife = 200
    this.size = 8
  }

  update(delta) {
    this.life -= delta
    this.x += this.vx * (delta / 16.67)
    this.y += this.vy * (delta / 16.67)
    this.vy += 200 * (delta / 16.67) // gravity on spark
    this.size *= 0.98 // fade out size
  }

  draw(ctx) {
    if (this.life <= 0) return
    ctx.save()
    ctx.globalAlpha = Math.max(0, this.life / this.maxLife)
    ctx.fillStyle = this.color
    ctx.beginPath()
    ctx.arc(this.x, this.y, Math.max(1, this.size), 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

// Attack resolution
export function resolveAttack(attacker, defender, isHeavy) {
  const attackerData = FIGHTER_DATA[attacker.type]
  if (attacker.hasHit) return { hit: false, damage: 0, knockback: 0 }
  // A downed fighter cannot be hit again until the next round
  if (defender.state === FIGHTER_STATE.KO) return { hit: false, damage: 0, knockback: 0 }

  const reach = isHeavy ? attackerData.reachHeavy : attackerData.reachLight
  const attackBox = {
    x: attacker.facing > 0 ? attacker.x + 20 : attacker.x - 20 - reach,
    y: attacker.y - 100,
    w: reach,
    h: 50
  }
  const defenderBox = {
    x: defender.x - 22,
    y: defender.y - 130,
    w: 44,
    h: 130
  }

  // Simple AABB collision
  const overlapX = attackBox.x < defenderBox.x + defenderBox.w &&
                   attackBox.x + attackBox.w > defenderBox.x

  const overlapY = attackBox.y < defenderBox.y + defenderBox.h &&
                   attackBox.y + attackBox.h > defenderBox.y

  if (!overlapX || !overlapY) {
    // Miss
    return { hit: false, damage: 0, knockback: 0 }
  }

  // Hit! Apply damage and knockback
  let damage = isHeavy ? attackerData.heavyDamage : attackerData.lightDamage
  let knockback = isHeavy ? 300 : 150

  // Blocking reduces damage and knockback
  if (defender.isBlocking) {
    damage = 1
    knockback = 50
    defender.health = Math.max(0, defender.health - damage)
    defender.state = FIGHTER_STATE.HITSTUN
    defender.hitstopTimer = 90
    attacker.hitstopTimer = 40
    const blockDir = defender.x > attacker.x ? 1 : -1
    defender.knockback = blockDir * knockback
    attacker.hasHit = true
    addMeter(defender, METER_ON_TAKE)
    return { hit: true, damage, knockback, blocked: true }
  }

  // Regular hit - reduce health
  defender.health = Math.max(0, defender.health - damage)
  defender.state = FIGHTER_STATE.HITSTUN

  // Apply knockback based on direction faced
  // Determine knockback direction: opposite to attacker's facing if hit from front
  const hitDirection = defender.x > attacker.x ? 1 : -1 // hit from right or left
  defender.knockback = hitDirection * knockback

  // Hitstop for both fighters
  const hitstopDuration = isHeavy ? 120 : 70 // ms
  attacker.hitstopTimer = hitstopDuration
  defender.hitstopTimer = hitstopDuration
  attacker.hasHit = true

  // Meter: the attacker builds on a clean hit, the defender builds on taking one
  addMeter(attacker, isHeavy ? METER_ON_LAND_HEAVY : METER_ON_LAND_LIGHT)
  addMeter(defender, METER_ON_TAKE)

  return { hit: true, damage, knockback, blocked: false }
}

// A meter-burn projectile: travels flat, one per fighter, dies on contact or offscreen
export class Projectile {
  constructor(owner, color) {
    this.owner = owner
    this.color = color
    this.x = owner.x + owner.facing * 54
    this.y = owner.y - 104
    this.vx = owner.facing * FIREBALL_SPEED
    this.radius = 17
    this.age = 0
    this.life = 2.4 // seconds before it fizzles out
    this.dead = false
  }

  update(delta, defender) {
    this.age += delta
    this.life -= delta
    this.x += this.vx * delta

    if (this.life <= 0 || this.x < -80 || this.x > STAGE_W + 80) {
      this.dead = true
      return null
    }

    if (defender.state === FIGHTER_STATE.KO) return null

    const closeX = Math.abs(this.x - defender.x) < this.radius + 22
    const closeY = Math.abs(this.y - (defender.y - 70)) < 70 + this.radius
    if (!closeX || !closeY) return null

    this.dead = true
    return this.hitFighter(defender)
  }

  hitFighter(defender) {
    const blocked = defender.isBlocking
    const damage = blocked ? FIREBALL_CHIP : FIREBALL_DAMAGE
    const dir = this.vx > 0 ? 1 : -1

    defender.health = Math.max(0, defender.health - damage)
    defender.state = FIGHTER_STATE.HITSTUN
    defender.knockback = dir * (blocked ? 90 : 260)
    defender.hitstopTimer = blocked ? 70 : 110
    addMeter(defender, METER_ON_TAKE)

    return { hit: true, blocked, damage, x: this.x, y: this.y, color: this.color }
  }
}

// Short muzzle-flash bloom at the casting hands
export class MuzzleFlash {
  constructor(x, y, color) {
    this.kind = 'flash'
    this.x = x
    this.y = y
    this.color = color
    this.size = 26
    this.life = 160
    this.maxLife = 160
  }

  update(delta) {
    this.life -= delta
    this.size += delta * 0.22
  }
}

// Reset block states at start of frame
export function resetBlocks(fighter1, fighter2) {
  // Block state is consumed on successful block, reset passively
  // The isBlocking flag is set by input, combat just processes it
}