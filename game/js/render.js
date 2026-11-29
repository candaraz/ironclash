import { STAGE_W, STAGE_H, FLOOR_Y } from './config.js'

// Canvas context reference
let ctx = null
let canvas = null

// Color palette - dark stage with bright fighters
const COLORS = {
  skyTop: '#0a0a1a',      // dark blue-purple top
  skyBottom: '#1a0a2e',   // darker bottom
  furnaceGlow: '#ff4400', // bright orange furnace
  chimney: '#2a1a0a',     // dark chimney
  floorLine: '#ffddaa',   // lit floor
  fighter1Color: '#ff6b35', // Bruno orange
  fighter2Color: '#3ddavd', // Vektor teal
  text: '#f0e6d2',        // off-white text
  healthBarBack: '#2a1a0a', // dark health bar background
  healthBarFill1: '#ff4400',
  healthBarFill2: '#3ddavd',
  spark: '#ffeecs'        // hit spark color
}

// Initialize render with canvas context
export function initRender(canvasElement) {
  canvas = canvasElement
  ctx = canvas.getContext('2d')
  canvas.width = STAGE_W
  canvas.height = STAGE_H
}

// Clear the canvas
function clear() {
  if (!ctx) return
  ctx.fillStyle = COLORS.skyTop
  ctx.fillRect(0, 0, STAGE_W, STAGE_H)
}

// Draw the dusk forge-yard stage
function drawStage() {
  const ctxLocal = ctx
  
  // Sky gradient
  const gradient = ctxLocal.createLinearGradient(0, 0, 0, STAGE_H)
  gradient.addColorStop(0, COLORS.skyTop)
  gradient.addColorStop(1, COLORS.skyBottom)
  
  // Sky fill
  ctxLocal.fillStyle = gradient
  ctxLocal.fillRect(0, 0, STAGE_W, STAGE_H)
  
  // Ground area (before floor)
  ctxLocal.fillStyle = '#0d0a15'
  ctxLocal.fillRect(0, FLOOR_Y, STAGE_W, STAGE_H - FLOOR_Y)
  
  // Floor line - lit
  ctxLocal.strokeStyle = COLORS.floorLine
  ctxLocal.lineWidth = 4
  ctxLocal.beginPath()
  ctxLocal.moveTo(0, FLOOR_Y)
  ctxLocal.lineTo(STAGE_W, FLOOR_Y)
  ctxLocal.stroke()
  
  // Left furnace
  ctxLocal.fillStyle = '#5a3a0a'
  ctxLocal.fillRect(40, FLOOR_Y - 120, 80, 100)
  // Furnace glow
  ctxLocal.fillStyle = COLORS.furnaceGlow
  ctxLocal.globalAlpha = 0.6
  ctxLocal.beginPath()
  ctxLocal.arc(80, FLOOR_Y - 80, 30, 0, Math.PI * 2)
  ctxLocal.fill()
  ctxLocal.globalAlpha = 1
  
  // Chimney on left
  ctxLocal.fillStyle = COLORS.chimney
  ctxLocal.fillRect(20, FLOOR_Y - 200, 30, 120)
  ctxLocal.fillStyle = '#4a350a'
  ctxLocal.fillRect(15, FLOOR_Y - 220, 40, 30)
  
  // Right furnace (mirrored but asymmetrical)
  ctxLocal.fillStyle = '#5a3a0a'
  ctxLocal.fillRect(STAGE_W - 120, FLOOR_Y - 120, 80, 100)
  // Furnace glow
  ctxLocal.fillStyle = COLORS.furnaceGlow
  ctxLocal.globalAlpha = 0.5
  ctxLocal.beginPath()
  ctxLocal.arc(STAGE_W - 80, FLOOR_Y - 80, 30, 0, Math.PI * 2)
  ctxLocal.fill()
  ctxLocal.globalAlpha = 1
  
  // Right chimney
  ctxLocal.fillStyle = COLORS.chimney
  ctxLocal.fillRect(STAGE_W - 50, FLOOR_Y - 200, 30, 120)
  ctxLocal.fillStyle = '#4a350a'
  ctxLocal.fillRect(STAGE_W - 65, FLOOR_Y - 220, 40, 30)
  
  // Small decorative orange/teal particles for ambience
  ctxLocal.fillStyle = '#ff6b35'
  for (let i = 0; i < 3; i++) {
    const x = 100 + (i * 80)
    const y = FLOOR_Y - 60 + (Math.random() - 0.5) * 40
    ctxLocal.beginPath()
    ctxLocal.arc(x, y, 3, 0, Math.PI * 2)
    ctxLocal.fill()
  }
}

// Draw a fighter chunky silhouette
function drawFighter(fighter, color, isBruno) {
  if (!ctx) return
  
  const x = Math.round(fighter.x)
  const y = Math.round(fighter.y)
  const facing = fighter.facing // 1 = right, -1 = left
  const state = fighter.state
  
  ctx.save()
  ctx.translate(x, y)
  
  // Flip if facing left
  if (facing < 0) {
    ctx.scale(-1, 1)
    ctx.translate(-x, 0) // adjust after scale
  }
  
  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.lineWidth = 3
  
  // Body dimensions
  const bodyWidth = 70
  const bodyHeight = 90
  const armLength = 40
  const legLength = 50
  
  // Body torso
  ctx.beginPath()
  const torsoX = facing * 20 // offset based on facing
  ctx.rect(torsoX, 20, bodyWidth, bodyHeight)
  ctx.fill()
  
  // Head
  ctx.beginPath()
  ctx.arc(torsoX + bodyWidth / 2, 5, 14, 0, Math.PI * 2)
  ctx.fill()
  
  // Eyes - bright dots
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(torsoX + bodyWidth / 2 - 5, 5, 4, 0, Math.PI * 2) // left eye
  ctx.arc(torsoX + bodyWidth / 2 + 5, 5, 4, 0, Math.PI * 2) // right eye
  ctx.fill()
  
  // Arms based on state
  if (state === 'attack_light' || state === 'attack_heavy') {
    // Attack pose: arm extended
    const attackArmLen = state === 'attack_heavy' ? 80 : 60
    
    ctx.beginPath()
    if (facing > 0) {
      ctx.moveTo(torsoX + bodyWidth, 40)
      ctx.lineTo(torsoX + bodyWidth + attackArmLen, 40)
    } else {
      ctx.moveTo(torsoX - bodyWidth, 40)
      ctx.lineTo(torsoX - bodyWidth - attackArmLen, 40)
    }
    ctx.stroke()
  } else if (state === 'jump') {
    // Jump pose: arms up
    ctx.beginPath()
    ctx.moveTo(torsoX + bodyWidth, 30)
    ctx.lineTo(torsoX + bodyWidth + 30, 5)
    ctx.moveTo(torsoX - bodyWidth, 30)
    ctx.lineTo(torsoX - bodyWidth - 30, 5)
    ctx.stroke()
  } else {
    // Idle/walk: arms at sides
    ctx.beginPath()
    // Left arm
    ctx.moveTo(torsoX - bodyWidth, 50)
    ctx.lineTo(torsoX - bodyWidth - armLength, 50)
    // Right arm
    ctx.moveTo(torsoX + bodyWidth, 50)
    ctx.lineTo(torsoX + bodyWidth + armLength, 50)
    ctx.stroke()
  }
  
  // Legs
  ctx.beginPath()
  // Left leg
  ctx.moveTo(torsoX + 10, bodyHeight + 20)
  ctx.lineTo(torsoX + 15, bodyHeight + 20 + legLength)
  // Right leg
  ctx.moveTo(torsoX + bodyWidth - 10, bodyHeight + 20)
  ctx.lineTo(torsoX + bodyWidth - 15, bodyHeight + 20 + legLength)
  ctx.stroke()
  
  // Highlight/shine on top of head
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.beginPath()
  ctx.arc(torsoX + bodyWidth / 2, 5, 6, 0, Math.PI * 2)
  ctx.fill()
  
  ctx.restore()
}

// Draw hit sparks
function drawSparks(sparks) {
  if (!ctx) return
  
  sparks.forEach(spark => {
    if (spark.life <= 0) return
    
    ctx.save()
    ctx.globalAlpha = Math.max(0.1, spark.life / spark.maxLife)
    ctx.fillStyle = COLORS.spark
    ctx.beginPath()
    ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  })
}

// Draw HUD: health bars, timer, round info
function drawHUD(fighter1, fighter2, roundTime, roundState, sparkParticles) {
  if (!ctx) return
  
  // Health bars background
  const barHeight = 25
  const barWidth = 200
  const barY = 20
  
  // Player 1 health bar
  ctx.fillStyle = COLORS.healthBarBack
  ctx.fillRect(20, barY, barWidth, barHeight)
  
  // Player 1 health fill
  const p1HealthPercent = Math.max(0, fighter1.health / fighter1.maxHealth)
  ctx.fillStyle = fighter1.type === 'BRUNO' ? COLORS.healthBarFill1 : COLORS.healthBarFill2
  ctx.fillRect(20, barY, barWidth * p1HealthPercent, barHeight)
  
  // Player 1 name
  ctx.fillStyle = COLORS.text
  ctx.font = 'bold 16px sans-serif'
  ctx.fillText('BRUNO', 20, barY - 5)
  
  // Player 2 health bar
  ctx.fillStyle = '#2a1a0a'
  ctx.fillRect(STAGE_W - 20 - barWidth, barY, barWidth, barHeight)
  
  // Player 2 health fill (draw from right to left for p2)
  const p2HealthPercent = Math.max(0, fighter2.health / fighter2.maxHealth)
  ctx.fillStyle = fighter2.type === 'BRUNO' ? COLORS.healthBarFill1 : COLORS.healthBarFill2
  ctx.fillRect(STAGE_W - 20, barY, barWidth * (1 - p2HealthPercent), barHeight)
  
  // Player 2 name
  ctx.fillStyle = COLORS.text
  ctx.font = 'bold 16px sans-serif'
  ctx.fillText('VEKTOR', STAGE_W - 20 - ctx.measureText('VEKTOR').width, barY - 5)
  
  // Round timer
  const minutes = Math.floor(roundTime / 60)
  const seconds = Math.round(roundTime % 60)
  const timerText = `${minutes}:${seconds.toString().padStart(2, '0')}`
  
  ctx.fillStyle = COLORS.text
  ctx.font = 'bold 24px sans-serif'
  const timerWidth = ctx.measureText(timerText).width
  ctx.fillText(timerText, STAGE_W / 2 - timerWidth / 2, barY + 35)
  
  // Round state text
  let roundText = ''
  let centerY = STAGE_H / 2
  
  if (roundState === 'intro') {
    roundText = 'FIGHT'
    centerY = STAGE_H / 2 - 20
  } else if (roundState === 'round_end') {
    // Check who won
    if (fighter1.health <= 0 && fighter2.health > 0) {
      roundText = 'VEKTOR WINS ROUND'
    } else if (fighter2.health <= 0 && fighter1.health > 0) {
      roundText = 'BRUNO WINS ROUND'
    } else if (fighter1.health <= 0 && fighter2.health <= 0) {
      roundText = 'DOUBLE KO'
    } else {
      roundText = 'TIME OUT'
    }
  }
  
  if (roundText) {
    ctx.fillStyle = COLORS.text
    ctx.font = 'bold 20px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(roundText, STAGE_W / 2, centerY)
    ctx.textAlign = 'left'
  }
  
  // Control hints at bottom
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
  ctx.font = '11px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('P1: A/D move, W jump, S block, F/G attack | P2: Arrows move, Up jump, Down block, K/L attack', STAGE_W / 2, STAGE_H - 10)
  ctx.textAlign = 'left'
}

// Main render function - called each frame
export function render(fighter1, fighter2, roundTime, roundState, sparkParticles = []) {
  if (!ctx) return
  
  // Get fighter colors based on type
  const color1 = fighter1.type === 'BRUNO' ? COLORS.fighter1Color : COLORS.fighter2Color
  const color2 = fighter2.type === 'BRUNO' ? COLORS.fighter1Color : COLORS.fighter2Color
  
  drawStage()
  drawFighter(fighter1, color1, true) // isBruno = true for p1
  drawFighter(fighter2, color2, false) // isBruno = false for p2
  drawSparks(sparkParticles)
  drawHUD(fighter1, fighter2, roundTime, roundState, sparkParticles)
}