import { FIGHTER_STATE } from './fighters.js'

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
  const defenderData = FIGHTER_DATA[defender.type]

  // Determine attack box position based on fighter position and facing
  const attackBox = isHeavy
    ? { ...attacker.attackBoxHeavy, x: attacker.x + (attacker.facing * 60), y: attacker.y + 10 }
    : { ...attacker.attackBoxLight, x: attacker.x + (attacker.facing * 40), y: attacker.y + 10 }

  // Check if attack box overlaps defender's body box
  // Defender body box: centered on defender.x with some offset
  const defenderBox = {
    x: defender.x - 20 * defender.facing,
    y: defender.y,
    w: 40,
    h: 60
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
    defender.isBlocking = false // block uses up the block state
    // Push defender back slightly
    defender.knockback = -defender.facing * knockback * 0.8
    return { hit: true, damage, knockback, blocked: true }
  }

  // Regular hit - reduce health
  defender.health = Math.max(0, defender.health - damage)

  // Apply knockback based on direction faced
  // Determine knockback direction: opposite to attacker's facing if hit from front
  const hitDirection = defender.x > attacker.x ? 1 : -1 // hit from right or left
  defender.knockback = hitDirection * knockback

  // Hitstop for both fighters
  const hitstopDuration = isHeavy ? 120 : 70 // ms
  attacker.hitstopTimer = hitstopDuration
  defender.hitstopTimer = hitstopDuration

  return { hit: true, damage, knockback, blocked: false }
}

// Reset block states at start of frame
export function resetBlocks(fighter1, fighter2) {
  // Block state is consumed on successful block, reset passively
  // The isBlocking flag is set by input, combat just processes it
}