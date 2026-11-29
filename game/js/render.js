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
  fighter2Color: '#35e0d0', // Vektor teal
  text: '#f0e6d2',        // off-white text
  healthBarBack: '#2a1a0a', // dark health bar background
  healthBarFill1: '#ff4400',
  healthBarFill2: '#35e0d0',
  spark: '#ffeecc'        // hit spark color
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

function drawFighter(fighter, color, isBruno) {
  if (!ctx) return
  const x = Math.round(fighter.x)
  const y = Math.round(fighter.y)
  const facing = fighter.facing
  const state = fighter.state

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(facing, 1)

  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.lineWidth = 5
  ctx.lineCap = 'round'

  if (state === 'ko') {
    ctx.beginPath()
    ctx.rect(-48, -22, 96, 24)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(60, -12, 13, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    return
  }

  const torsoW = isBruno ? 64 : 44
  const torsoH = isBruno ? 84 : 96
  const hipY = -52
  const shoulderY = hipY - torsoH

  // Legs
  ctx.beginPath()
  if (state === 'jump') {
    ctx.moveTo(-10, hipY); ctx.lineTo(-16, -14)
    ctx.moveTo(10, hipY); ctx.lineTo(20, -24)
  } else if (state === 'walk') {
    ctx.moveTo(-10, hipY); ctx.lineTo(-20, 0)
    ctx.moveTo(10, hipY); ctx.lineTo(22, -6)
  } else {
    ctx.moveTo(-12, hipY); ctx.lineTo(-16, 0)
    ctx.moveTo(12, hipY); ctx.lineTo(16, 0)
  }
  ctx.stroke()

  // Torso
  ctx.beginPath()
  ctx.rect(-torsoW / 2, shoulderY, torsoW, torsoH)
  ctx.fill()

  // Head
  ctx.beginPath()
  ctx.arc(0, shoulderY - 14, 13, 0, Math.PI * 2)
  ctx.fill()

  // Silhouette marker: BRUNO gets a brow band, VEKTOR gets a crest spike
  ctx.beginPath()
  if (isBruno) {
    ctx.rect(-13, shoulderY - 22, 26, 6)
    ctx.fill()
  } else {
    ctx.moveTo(0, shoulderY - 24)
    ctx.lineTo(0, shoulderY - 40)
    ctx.stroke()
  }

  // Eye
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(5, shoulderY - 14, 3, 0, Math.PI * 2)
  ctx.fill()

  // Arms
  ctx.strokeStyle = color
  ctx.beginPath()
  if (state === 'attack_light' || state === 'attack_heavy') {
    const reach = state === 'attack_heavy' ? 118 : 88
    ctx.moveTo(torsoW / 2 - 4, shoulderY + 16)
    ctx.lineTo(reach, shoulderY + 20)
    ctx.moveTo(-torsoW / 2 + 4, shoulderY + 16)
    ctx.lineTo(-18, shoulderY + 44)
  } else if (state === 'block') {
    ctx.moveTo(torsoW / 2 - 4, shoulderY + 14)
    ctx.lineTo(torsoW / 2 + 16, shoulderY + 30)
    ctx.lineTo(torsoW / 2 + 16, shoulderY + 62)
    ctx.moveTo(-torsoW / 2 + 4, shoulderY + 14)
    ctx.lineTo(torsoW / 2 + 10, shoulderY + 52)
  } else if (state === 'hitstun') {
    ctx.moveTo(torsoW / 2 - 4, shoulderY + 16)
    ctx.lineTo(torsoW / 2 + 6, shoulderY + 48)
    ctx.moveTo(-torsoW / 2 + 4, shoulderY + 16)
    ctx.lineTo(-torsoW / 2 - 14, shoulderY + 40)
  } else if (state === 'jump') {
    ctx.moveTo(torsoW / 2 - 4, shoulderY + 16)
    ctx.lineTo(torsoW / 2 + 18, shoulderY - 8)
    ctx.moveTo(-torsoW / 2 + 4, shoulderY + 16)
    ctx.lineTo(-torsoW / 2 - 18, shoulderY - 8)
  } else {
    ctx.moveTo(torsoW / 2 - 4, shoulderY + 16)
    ctx.lineTo(torsoW / 2 + 10, shoulderY + 46)
    ctx.moveTo(-torsoW / 2 + 4, shoulderY + 16)
    ctx.lineTo(-torsoW / 2 - 10, shoulderY + 46)
  }
  ctx.stroke()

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
function drawHUD(fighter1, fighter2, roundTime, displayState, wins) {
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

  // Player 2 health fill (draw from left to right for p2)
  const p2HealthPercent = Math.max(0, fighter2.health / fighter2.maxHealth)
  ctx.fillStyle = fighter2.type === 'BRUNO' ? COLORS.healthBarFill1 : COLORS.healthBarFill2
  ctx.fillRect(STAGE_W - 20 - barWidth * p2HealthPercent, barY, barWidth * p2HealthPercent, barHeight)

  // Player 2 name
  ctx.fillStyle = COLORS.text
  ctx.font = 'bold 16px sans-serif'
  ctx.fillText('VEKTOR', STAGE_W - 20 - ctx.measureText('VEKTOR').width, barY - 5)

  // Round timer
  const minutes = Math.floor(roundTime / 60)
  const seconds = Math.floor(roundTime % 60)
  const timerText = `${minutes}:${seconds.toString().padStart(2, '0')}`

  ctx.fillStyle = COLORS.text
  ctx.font = 'bold 24px sans-serif'
  const timerWidth = ctx.measureText(timerText).width
  ctx.fillText(timerText, STAGE_W / 2 - timerWidth / 2, barY + 35)

  // Round win pips
  ctx.fillStyle = fighter1.type === 'BRUNO' ? COLORS.healthBarFill1 : COLORS.healthBarFill2
  for (let i = 0; i < wins.p1; i++) {
    ctx.beginPath()
    ctx.arc(30 + i * 18, barY + barHeight + 14, 5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = fighter2.type === 'BRUNO' ? COLORS.healthBarFill1 : COLORS.healthBarFill2
  for (let i = 0; i < wins.p2; i++) {
    ctx.beginPath()
    ctx.arc(STAGE_W - 30 - i * 18, barY + barHeight + 14, 5, 0, Math.PI * 2)
    ctx.fill()
  }

  // Display-state banners
  ctx.textAlign = 'center'
  if (displayState === 'title') {
    ctx.fillStyle = COLORS.text
    ctx.font = 'bold 54px sans-serif'
    ctx.fillText('IRONCLASH', STAGE_W / 2, 300)
    ctx.font = 'bold 20px sans-serif'
    ctx.fillText('BRUNO vs VEKTOR', STAGE_W / 2, 340)
    ctx.font = '16px sans-serif'
    ctx.fillText('Press F or K to fight — first to 2 rounds', STAGE_W / 2, 380)
  } else if (displayState === 'round_end') {
    ctx.fillStyle = COLORS.text
    ctx.font = 'bold 34px sans-serif'
    let roundText = 'TIME OUT'
    if (fighter1.health <= 0 && fighter2.health > 0) roundText = 'K.O. — VEKTOR TAKES THE ROUND'
    else if (fighter2.health <= 0 && fighter1.health > 0) roundText = 'K.O. — BRUNO TAKES THE ROUND'
    else if (fighter1.health > fighter2.health) roundText = 'TIME — BRUNO TAKES THE ROUND'
    else if (fighter2.health > fighter1.health) roundText = 'TIME — VEKTOR TAKES THE ROUND'
    ctx.fillText(roundText, STAGE_W / 2, 320)
  } else if (displayState === 'match_end') {
    ctx.fillStyle = COLORS.text
    ctx.font = 'bold 40px sans-serif'
    ctx.fillText(wins.p1 > wins.p2 ? 'BRUNO WINS THE MATCH' : 'VEKTOR WINS THE MATCH', STAGE_W / 2, 320)
    ctx.font = '16px sans-serif'
    ctx.fillText('Press F or K for a rematch', STAGE_W / 2, 356)
  }
  ctx.textAlign = 'left'
}

// Main render function - called each frame
export function render(fighter1, fighter2, roundTime, displayState, sparkParticles = [], wins = { p1: 0, p2: 0 }) {
  if (!ctx) return

  // Get fighter colors based on type
  const color1 = fighter1.type === 'BRUNO' ? COLORS.fighter1Color : COLORS.fighter2Color
  const color2 = fighter2.type === 'BRUNO' ? COLORS.fighter1Color : COLORS.fighter2Color

  drawStage()
  drawFighter(fighter1, color1, fighter1.type === 'BRUNO')
  drawFighter(fighter2, color2, fighter2.type === 'BRUNO')
  drawSparks(sparkParticles)
  drawHUD(fighter1, fighter2, roundTime, displayState, wins)
}