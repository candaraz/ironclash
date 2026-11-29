import { STAGE_W, STAGE_H, FLOOR_Y } from './config.js'

// Canvas context reference
let ctx = null
let canvas = null

// Color palette - dusk arena with bright, readable fighters
const COLORS = {
  // Sky gradient colors
  skyTop: '#0d0a20',      // dark blue-purple top
  skyBottom: '#2a153b',   // burnt orange horizon bottom
  // Stage colors
  furnaceGlow: '#ff6b35', // bright orange furnace
  chimney: '#2a1a0a',     // dark chimney
  floorLine: '#ffddaa',   // lit floor line
  pillar: '#5a4a3a',      // stone pillars (base)
  pillarFace: '#7a6a5a',  // stone face highlight
  pillarEdge: '#3a3040',  // stone edge shadow
  banner: '#8b1a1a',      // deep red cloth
  bannerEmblem: '#ffd700',// gold emblem
  torchGlow: '#ffaa00',   // warm torch glow
  text: '#f0e6d2',        // off-white text
  healthBarBack: '#1a0a10', // dark health bar background
  // Fighter specific - flat colors with shading
  brunoBase: '#d16b00',   // BRUNO orange base
  brunoShade: '#a04a00',  // BRUNO darker shade
  brunoRim: '#ff8c40',    // BRUNO light rim
  vecterBase: '#0d98b6',  // VEKTOR teal base
  vecterShade: '#085f73', // VEKTOR darker shade
  vecterRim: '#3fd6f0',   // VEKTOR light rim
  spark: '#ffeecc'        // hit spark color
}

// Scale factor to make fighters life-sized on the 720px stage
// Original body height was ~143px from foot to head; scaling 1.5x gives ~215px. Hip sits at 53*SCALE ≈ 80px from feet.
// Proportions (pixels): feet at 620; legs 80 tall → hip at ~540; torso 540→460; head circle r=17 at ~440
const SCALE = 1.5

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

// Draw the dusk arena stage with detailed elements
function drawStage() {
  const ctxLocal = ctx

  // --- Sky gradient (vertical, deep indigo to burnt orange) ---
  const skyGradient = ctxLocal.createLinearGradient(0, 0, 0, STAGE_H)
  skyGradient.addColorStop(0, COLORS.skyTop)
  skyGradient.addColorStop(1, COLORS.skyBottom)
  ctxLocal.fillStyle = skyGradient
  ctxLocal.fillRect(0, 0, STAGE_W, STAGE_H)

  // --- Far silhouette layer: jagged rooftops/towers ---
  ctxLocal.fillStyle = '#0a0510'
  // Left cluster of towers
  for (let i = 0; i < 5; i++) {
    const x = 60 + (i * 90)
    const height = 40 + (Math.random() * 50)
    ctxLocal.beginPath()
    ctxLocal.moveTo(x, FLOOR_Y)
    ctxLocal.lineTo(x + 20 + Math.random() * 20, FLOOR_Y - height)
    ctxLocal.lineTo(x + 40 + Math.random() * 20, FLOOR_Y - height - 20 + Math.random() * 20)
    ctxLocal.lineTo(x + 60 + Math.random() * 20, FLOOR_Y)
    ctxLocal.closePath()
    ctxLocal.fill()
  }
  // Right cluster of towers
  for (let i = 0; i < 5; i++) {
    const x = STAGE_W - 140 - (i * 90)
    const height = 40 + (Math.random() * 50)
    ctxLocal.beginPath()
    ctxLocal.moveTo(x, FLOOR_Y)
    ctxLocal.lineTo(x + 20 + Math.random() * 20, FLOOR_Y - height)
    ctxLocal.lineTo(x + 40 + Math.random() * 20, FLOOR_Y - height - 20 + Math.random() * 20)
    ctxLocal.lineTo(x + 60 + Math.random() * 20, FLOOR_Y)
    ctxLocal.closePath()
    ctxLocal.fill()
  }

  // --- Mid layer: two big stone pillars framing the arena, swaying banner ---
  const bannerSway = (Math.sin(Date.now() / 200) * 0.3) + 0.7 // 0.7 to 1.0

  // Left pillar with stone shading
  ctxLocal.fillStyle = COLORS.pillar
  // Main pillar block
  ctxLocal.fillRect(280, 0, 40, FLOOR_Y)
  // Stone face highlight (left edge)
  ctxLocal.fillStyle = COLORS.pillarFace
  ctxLocal.fillRect(280, 0, 8, FLOOR_Y)
  // Stone edge shadow (right edge)
  ctxLocal.fillStyle = COLORS.pillarEdge
  ctxLocal.fillRect(312, 0, 8, FLOOR_Y)

  // Right pillar with stone shading
  ctxLocal.fillRect(STAGE_W - 320, 0, 40, FLOOR_Y)
  ctxLocal.fillStyle = COLORS.pillarFace
  ctxLocal.fillRect(STAGE_W - 328, 0, 8, FLOOR_Y)
  ctxLocal.fillStyle = COLORS.pillarEdge
  ctxLocal.fillRect(STAGE_W - 312, 0, 8, FLOOR_Y)

  // Banner hanging between pillars near the TOP of the stage
  // Pillars are at x=280 and x=STAGE_W-320, spanning from y=0 to y=FLOOR_Y
  // Banner cord attaches to pillar tops at y=80, banner hangs down to around y=90-160
  const bannerX1 = 320
  const bannerX2 = STAGE_W - 320
  const bannerBaseY = 80 + (Math.random() * 30) // 80 to 110: cord attachment y-level
  const bannerHeight = 25 + (Math.random() * 10)
  const bannerWidth = bannerX2 - bannerX1
  const swayOffset = Math.sin(Date.now() / 150) * 3 // sway in pixels
  ctxLocal.fillStyle = COLORS.banner
  // Draw banner with sway - the whole banner shifts slightly
  ctxLocal.fillRect(bannerX1, bannerBaseY - swayOffset, bannerWidth, bannerHeight)

  // Gold emblem circle on banner
  const emblemX = bannerX1 + bannerWidth / 2
  const emblemY = bannerBaseY + bannerHeight / 2
  const emblemRadius = 6
  ctxLocal.fillStyle = COLORS.bannerEmblem
  ctxLocal.beginPath()
  ctxLocal.arc(emblemX, emblemY, emblemRadius, 0, Math.PI * 2)
  ctxLocal.fill()

  // Stitching detail on banner (horizontal lines)
  ctxLocal.strokeStyle = 'rgba(255, 255, 255, 0.3)'
  ctxLocal.lineWidth = 1
  for (let i = 0; i < 3; i++) {
    const y = bannerBaseY + i * (bannerHeight / 3) - swayOffset
    ctxLocal.beginPath()
    ctxLocal.moveTo(bannerX1 + 5, y)
    ctxLocal.lineTo(bannerX2 - 5, y)
    ctxLocal.stroke()
  }

  // --- Stone floor with perspective centre line and worn edge markings ---
  // Floor base
  ctxLocal.fillStyle = '#0f0a12'
  ctxLocal.fillRect(0, FLOOR_Y, STAGE_W, STAGE_H - FLOOR_Y)

  // Perspective centre line (thicker at bottom, tapering upward)
  ctxLocal.strokeStyle = '#4a3a2a'
  ctxLocal.lineWidth = 6
  ctxLocal.beginPath()
  ctxLocal.moveTo(0, FLOOR_Y)
  ctxLocal.lineTo(STAGE_W, FLOOR_Y - 50)
  ctxLocal.stroke()

  // Worn edge markings - left side
  ctxLocal.fillStyle = '#3a2f25'
  for (let i = 0; i < 4; i++) {
    const x = 20 + (i * 55)
    const w = 35 + Math.random() * 15
    const h = 8 + Math.random() * 6
    ctxLocal.fillRect(x, FLOOR_Y + 5, w, h)
  }
  // Worn edge markings - right side
  for (let i = 0; i < 4; i++) {
    const x = STAGE_W - 55 - (i * 55)
    const w = 35 + Math.random() * 15
    const h = 8 + Math.random() * 6
    ctxLocal.fillRect(x, FLOOR_Y + 5, w, h)
  }

  // --- Crowd silhouette row / wall texture band behind the floor line ---
  // Row of spectator silhouettes along the bottom
  ctxLocal.fillStyle = '#1a1a1a'
  for (let i = 0; i < 12; i++) {
    const x = 40 + (i * 50)
    const spectatorHeight = 12 + Math.random() * 8
    // Head and shoulders
    ctxLocal.beginPath()
    ctxLocal.ellipse(x, FLOOR_Y - 10, 5, spectatorHeight, 0, 0, Math.PI * 2)
    ctxLocal.fill()
    // Some have arms up
    if (Math.random() > 0.5) {
      ctxLocal.beginPath()
      ctxLocal.moveTo(x - 3, FLOOR_Y - 10)
      ctxLocal.lineTo(x - 8, FLOOR_Y - 20)
      ctxLocal.stroke()
      ctxLocal.beginPath()
      ctxLocal.moveTo(x + 3, FLOOR_Y - 10)
      ctxLocal.lineTo(x + 8, FLOOR_Y - 20)
      ctxLocal.stroke()
    }
  }
  // Back wall texture hints (vertical lines / bricks)
  ctxLocal.strokeStyle = '#252020'
  ctxLocal.lineWidth = 1
  for (let i = 0; i < 8; i++) {
    const x = 100 + (i * 70)
    ctxLocal.beginPath()
    ctxLocal.moveTo(x, FLOOR_Y + 5)
    ctxLocal.lineTo(x, FLOOR_Y + 40)
    ctxLocal.stroke()
  }

  // --- Warm torch glow pools at both edges, now with flame shapes ---
  // Left torch - flame shape with radial glow
  ctxLocal.fillStyle = 'rgba(255, 107, 0, 0.5)'
  ctxLocal.beginPath()
  ctxLocal.arc(80, FLOOR_Y - 20, 25, 0, Math.PI) // half-circle flame
  ctxLocal.fill()
  // Glow around the base
  ctxLocal.fillStyle = 'rgba(255, 107, 0, 0.2)'
  ctxLocal.beginPath()
  ctxLocal.arc(80, FLOOR_Y - 20, 45, 0, Math.PI * 2)
  ctxLocal.fill()

  // Right torch - flame shape with radial glow
  ctxLocal.fillStyle = 'rgba(255, 107, 0, 0.4)'
  ctxLocal.beginPath()
  ctxLocal.arc(STAGE_W - 80, FLOOR_Y - 20, 25, 0, Math.PI) // half-circle flame
  ctxLocal.fill()
  // Glow around the base
  ctxLocal.fillStyle = 'rgba(255, 107, 0, 0.15)'
  ctxLocal.beginPath()
  ctxLocal.arc(STAGE_W - 80, FLOOR_Y - 20, 45, 0, Math.PI * 2)
  ctxLocal.fill()

  // --- A few drifting dust motes ---
  ctxLocal.fillStyle = '#c0b8a8'
  for (let i = 0; i < 6; i++) {
    const x = 100 + (Math.random() * (STAGE_W - 200))
    const y = FLOOR_Y - 80 + (Math.random() * 40)
    ctxLocal.beginPath()
    ctxLocal.arc(x, y, 1.5 + Math.random() * 1.5, 0, Math.PI * 2)
    ctxLocal.fill()
  }
}

// ---------------------------------------------------------------------------
// Fighter geometry. Every screen (title and fight) uses this ONE drawing path.
//
// Fighter coordinates are local stage pixels with the origin at the fighter's
// feet (the ground contact point) and +y pointing down, so the body extends up
// into negative y. Anchoring from the feet upward keeps every joint inside a
// fixed envelope whatever the pose does:
//
//   feet ............     0   (FLOOR_Y = 620 when grounded)
//   hip / pelvis ....   -80   (540)
//   shoulders .......  -160   (460)
//   head centre .....  -180   (440)  radius 17 -> total height about 197 px
// ---------------------------------------------------------------------------
const BODY = {
  hipY: -80,        // pelvis height above the feet (legs are 80 px tall)
  shoulderY: -160,  // top of torso, 80 px above the hip
  headY: -180,      // head centre, 20 px above the shoulders
  headR: 17,
  torsoHeight: 80
}

// Per-fighter build. Same total height for both; BRUNO is wide and thick,
// VEKTOR is narrow with longer, thinner limbs.
function buildProportions(isBruno) {
  return isBruno
    ? { torsoW: 64, stance: 11, lineW: 9, fistR: 9, footW: 20 }
    : { torsoW: 44, stance: 8, lineW: 7, fistR: 7, footW: 16 }
}

// Compute the joint positions for a pose, in feet-anchored local pixels.
// Local +x is the facing direction; ctx.scale(facing, 1) mirrors it in drawFighter.
// side: -1 for the back arm/leg (local -x), +1 for the lead arm/leg (local +x)
function computePose(fighter, isBruno) {
  const p = buildProportions(isBruno)
  const state = fighter.state
  const hipY = BODY.hipY
  const shoulderY = BODY.shoulderY
  const shoulderX = p.torsoW / 2 - 8

  const leg = (side, kneeDX, ankleDX, ankleY) => ({
    hip: { x: side * p.stance, y: hipY },
    knee: { x: side * p.stance + kneeDX, y: (hipY + ankleY) / 2 },
    ankle: { x: side * p.stance + ankleDX, y: ankleY },
    // the sole sits 10 px below the ankle, so ankleY = -10 puts it on the ground
    foot: { x: side * p.stance + ankleDX + side * 4, y: ankleY + 10 }
  })

  const arm = (side, elbowDX, elbowDY, wristDX, wristDY) => ({
    shoulder: { x: side * shoulderX, y: shoulderY + 8 },
    elbow: { x: elbowDX, y: elbowDY },
    wrist: { x: wristDX, y: wristDY },
    fist: { x: wristDX, y: wristDY }
  })

  let headDX = 0
  let headDY = 0
  let leftArm, rightArm, leftLeg, rightLeg

  switch (state) {
    case 'jump':
      // legs tucked up under the body
      leftLeg = leg(-1, -12, -8, -34)
      rightLeg = leg(1, 8, 12, -30)
      leftArm = arm(-1, -22, shoulderY + 40, -18, shoulderY + 66)
      rightArm = arm(1, 22, shoulderY + 36, 18, shoulderY + 62)
      break

    case 'attack_light':
      // straight jab with the lead arm at shoulder height
      leftLeg = leg(-1, -10, -12, -10)
      rightLeg = leg(1, 10, 12, -10)
      leftArm = arm(-1, -20, shoulderY + 44, -14, shoulderY + 16)   // guard
      rightArm = arm(1, 34, shoulderY + 12, 82, shoulderY + 10)     // jab
      break

    case 'attack_heavy':
      // committed overhead swing with the rear arm
      leftLeg = leg(-1, -14, -18, -10)
      rightLeg = leg(1, 14, 16, -10)
      leftArm = arm(-1, -20, shoulderY + 44, -14, shoulderY + 16)
      rightArm = arm(1, 10, shoulderY - 26, 60, shoulderY - 6)
      headDX = 4
      headDY = 2
      break

    case 'block':
      // crossed forearms in front of the face, braced wide stance
      leftLeg = leg(-1, -8, -12, -10)
      rightLeg = leg(1, 8, 12, -10)
      leftArm = arm(-1, -18, shoulderY + 32, 4, shoulderY + 2)
      rightArm = arm(1, 18, shoulderY + 28, -4, shoulderY - 4)
      headDX = -2
      headDY = 2
      break

    case 'hurt':
      // recoiling backwards, arms thrown out
      leftLeg = leg(-1, -8, -12, -10)
      rightLeg = leg(1, 8, 14, -10)
      leftArm = arm(-1, -28, shoulderY + 20, -36, shoulderY + 36)
      rightArm = arm(1, 22, shoulderY + 24, 32, shoulderY + 40)
      headDX = -7
      headDY = 4
      break

    case 'ko':
      // drawFighter topples the whole body onto the floor for this state
      leftLeg = leg(-1, -10, -16, -10)
      rightLeg = leg(1, 10, 18, -10)
      leftArm = arm(-1, -30, shoulderY + 52, -44, shoulderY + 64)
      rightArm = arm(1, 26, shoulderY + 48, 40, shoulderY + 60)
      headDX = -6
      headDY = 6
      break

    case 'walk': {
      // alternate stride driven by where the fighter is on the stage
      const swing = Math.sin(fighter.x / 26) * 14
      leftLeg = leg(-1, -swing * 0.5, -swing, -10 + Math.max(0, -swing) * 0.6)
      rightLeg = leg(1, swing * 0.5, swing, -10 + Math.max(0, swing) * 0.6)
      leftArm = arm(-1, -14 + swing * 0.3, shoulderY + 40, -12 + swing * 0.6, shoulderY + 18)
      rightArm = arm(1, 14 - swing * 0.3, shoulderY + 40, 12 - swing * 0.6, shoulderY + 18)
      break
    }

    default: {
      // idle: upright, fists up in guard, gentle breathing
      const breathe = Math.sin(Date.now() / 260) * 2
      leftLeg = leg(-1, -2, -1, -10)
      rightLeg = leg(1, 2, 1, -10)
      leftArm = arm(-1, -22, shoulderY + 44, -14, shoulderY + 16 - breathe)
      rightArm = arm(1, 22, shoulderY + 44, 14, shoulderY + 16 - breathe)
      headDY = breathe
      break
    }
  }

  return {
    head: { x: headDX, y: BODY.headY + headDY },
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    torsoX: -p.torsoW / 2,
    torsoY: shoulderY + headDY * 0.5,
    torsoWidth: p.torsoW,
    torsoHeight: BODY.torsoHeight,
    hipX: 0,
    hipY
  }
}

// Draw a shaded body part with darker side and light rim edge
function drawShadedPart(x, y, width, height, color, isBruno, lightDir) {
  ctx.fillStyle = color

  // Compute shading based on light direction and part orientation
  const shadeFactor = lightDir.x > 0 ? -0.3 : 0.3 // simple shading factor

  // Draw main part with two-tone coloring for 3D effect
  const litColor = {
    r: parseInt(color.slice(1, 3), 16),
    g: parseInt(color.slice(3, 5), 16),
    b: parseInt(color.slice(5, 7), 16)
  }

  const shadedR = Math.max(0, Math.min(255, litColor.r + (shadeFactor > 0 ? -30 : 30)))
  const shadedG = Math.max(0, Math.min(255, litColor.g + (shadeFactor > 0 ? -30 : 30)))
  const shadedB = Math.max(0, Math.min(255, litColor.b + (shadeFactor > 0 ? -30 : 30)))
  const shadedColor = `#${shadedR.toString(16).padStart(2, '0')}${shadedG.toString(16).padStart(2, '0')}${shadedB.toString(16).padStart(2, '0')}`

  // Draw with gradient for lit/shaded effect
  const gradient = ctx.createLinearGradient(x, y, x + width, y + height)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, shadedColor)
  ctx.fillStyle = gradient
  ctx.fillRect(x, y, width, height)

  // Light rim edge on the lit side - thin white stroke
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 1
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1)
}

// Draw a single arm (upper arm -> forearm -> fist)
function drawArmSegment(shoulder, elbow, wrist, fist, color, isBruno) {
  const p = buildProportions(isBruno)

  ctx.strokeStyle = color
  ctx.lineWidth = p.lineW
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  ctx.beginPath()
  ctx.moveTo(shoulder.x, shoulder.y)
  ctx.lineTo(elbow.x, elbow.y)
  ctx.lineTo(wrist.x, wrist.y)
  ctx.stroke()

  // Fist (small circle at wrist position)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(wrist.x, wrist.y, p.fistR, 0, Math.PI * 2)
  ctx.fill()
}

// Draw a single leg (thigh -> shin -> foot)
function drawLegSegment(hip, knee, ankle, foot, color, isBruno) {
  const p = buildProportions(isBruno)

  ctx.strokeStyle = color
  ctx.lineWidth = p.lineW
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  ctx.beginPath()
  ctx.moveTo(hip.x, hip.y)
  ctx.lineTo(knee.x, knee.y)
  ctx.lineTo(ankle.x, ankle.y)
  ctx.stroke()

  // Foot: sole rests on the ground line (local y = 0 when the fighter stands)
  const dir = Math.sign(foot.x - ankle.x) || 1
  ctx.fillStyle = color
  ctx.fillRect(ankle.x - p.footW / 2 + dir * 3, foot.y - 8, p.footW, 8)
}

// Draw hit sparks - burst of short bright streaks radiating from hit point plus a small ring
function drawSparks(sparks) {
  if (!ctx) return

  sparks.forEach(spark => {
    if (spark.life <= 0) return

    ctx.save()
    ctx.globalAlpha = Math.max(0.1, spark.life / spark.maxLife)

    // Burst of short bright streaks radiating from hit point
    const numStreaks = 6
    ctx.strokeStyle = COLORS.spark
    ctx.lineWidth = 2 * SCALE
    ctx.lineCap = 'round'

    for (let i = 0; i < numStreaks; i++) {
      const angle = (i / numStreaks) * Math.PI * 2
      const length = spark.size * SCALE * (0.5 + Math.random() * 0.5)
      ctx.beginPath()
      ctx.moveTo(spark.x, spark.y)
      ctx.lineTo(spark.x + Math.cos(angle) * length, spark.y + Math.sin(angle) * length)
      ctx.stroke()
    }

    // Add a few more random streaks for burst effect
    const extraStreaks = 4
    for (let i = 0; i < extraStreaks; i++) {
      const extraAngle = Math.random() * Math.PI * 2
      const extraLength = spark.size * SCALE * (0.3 + Math.random() * 0.4)
      ctx.beginPath()
      ctx.moveTo(spark.x, spark.y)
      ctx.lineTo(spark.x + Math.cos(extraAngle) * extraLength, spark.y + Math.sin(extraAngle) * extraLength)
      ctx.stroke()
    }

    // Small ring around the hit point
    ctx.beginPath()
    ctx.strokeStyle = COLORS.spark
    ctx.lineWidth = 1 * SCALE
    ctx.globalAlpha = Math.max(0.1, spark.life / spark.maxLife) * 0.6
    ctx.arc(spark.x, spark.y, spark.size * SCALE * 0.7, 0, Math.PI * 2)
    ctx.stroke()

    ctx.restore()
  })
}

// Draw HUD: health bars with angled ends, names, portrait chips, round-win pips, timer disc
function drawHUD(fighter1, fighter2, roundTime, displayState, wins) {
  if (!ctx) return

  const barHeight = 30 * SCALE
  const barWidth = 180 * SCALE
  const barY = 30 * SCALE

  // --- Health bars with angled ends ---
  // Player 1 health bar (BRUNO on left)
  ctx.fillStyle = COLORS.healthBarBack
  ctx.fillRect(25 * SCALE, barY - 5 * SCALE, barWidth, barHeight + 10 * SCALE) // full background with padding

  // Player 1 health fill with angled end
  const p1HealthPercent = Math.max(0, Math.min(1, fighter1.health / fighter1.maxHealth))
  const p1HealthWidth = barWidth * p1HealthPercent

  // Gradient for health bar fill
  const p1Gradient = ctx.createLinearGradient(25 * SCALE, barY - 5 * SCALE, 25 * SCALE + p1HealthWidth, barY - 5 * SCALE)
  if (fighter1.type === 'BRUNO') {
    p1Gradient.addColorStop(0, '#ff8c40')
    p1Gradient.addColorStop(1, '#ff4400')
  } else {
    p1Gradient.addColorStop(0, '#3fd6f0')
    p1Gradient.addColorStop(1, '#35e0d0')
  }
  ctx.fillStyle = p1Gradient
  if (p1HealthWidth > 0) {
    ctx.fillRect(25 * SCALE, barY - 5 * SCALE, p1HealthWidth, barHeight + 10 * SCALE)
    // Add angle marker at the right end of the fill
    const angleTipX = 25 * SCALE + p1HealthWidth
    const angleDepth = 8 * SCALE
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.lineWidth = 3 * SCALE
    ctx.beginPath()
    ctx.moveTo(angleTipX, barY - 5 * SCALE)
    ctx.lineTo(angleTipX - angleDepth, barY - 5 * SCALE + angleDepth)
    ctx.lineTo(angleTipX - angleDepth, barY - 5 * SCALE - angleDepth)
    ctx.closePath()
    ctx.stroke()
  }

  // Player 1 name
  ctx.fillStyle = COLORS.text
  ctx.font = 'bold 15px sans-serif'
  ctx.fillText('BRUNO', 25 * SCALE, barY - 8 * SCALE)

  // Player 1 portrait chip (small square above name)
  const chipSize = 12 * SCALE
  ctx.fillStyle = fighter1.type === 'BRUNO' ? '#d16b00' : '#0d98b6'
  ctx.fillRect(25 * SCALE + 6 * SCALE, barY - barHeight - 8 * SCALE, chipSize, chipSize)
  ctx.strokeStyle = COLORS.text
  ctx.lineWidth = 1 * SCALE
  ctx.strokeRect(25 * SCALE + 6 * SCALE, barY - barHeight - 8 * SCALE, chipSize, chipSize)

  // Player 2 health bar (VEKTOR on right)
  ctx.fillStyle = COLORS.healthBarBack
  ctx.fillRect(STAGE_W - 25 * SCALE - barWidth, barY - 5 * SCALE, barWidth, barHeight + 10 * SCALE)

  // Player 2 health fill with angled end
  const p2HealthPercent = Math.max(0, Math.min(1, fighter2.health / fighter2.maxHealth))
  const p2HealthWidth = barWidth * p2HealthPercent

  // Gradient for health bar fill
  const p2Gradient = ctx.createLinearGradient(STAGE_W - 25 * SCALE - barWidth, barY - 5 * SCALE, STAGE_W - 25 * SCALE - barWidth + p2HealthWidth, barY - 5 * SCALE)
  if (fighter2.type === 'BRUNO') {
    p2Gradient.addColorStop(0, '#ff8c40')
    p2Gradient.addColorStop(1, '#ff4400')
  } else {
    p2Gradient.addColorStop(0, '#3fd6f0')
    p2Gradient.addColorStop(1, '#35e0d0')
  }
  ctx.fillStyle = p2Gradient
  if (p2HealthWidth > 0) {
    ctx.fillRect(STAGE_W - 25 * SCALE - barWidth, barY - 5 * SCALE, p2HealthWidth, barHeight + 10 * SCALE)
    // Add angle marker at the left end of the fill (for P2, it's the left side)
    const angleTipX = STAGE_W - 25 * SCALE - barWidth + p2HealthWidth
    const angleDepth = 8 * SCALE
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.lineWidth = 3 * SCALE
    ctx.beginPath()
    ctx.moveTo(angleTipX, barY - 5 * SCALE)
    ctx.lineTo(angleTipX + angleDepth, barY - 5 * SCALE + angleDepth)
    ctx.lineTo(angleTipX + angleDepth, barY - 5 * SCALE - angleDepth)
    ctx.closePath()
    ctx.stroke()
  }

  // Player 2 name
  const nameWidth = ctx.measureText('VEKTOR').width
  ctx.fillText('VEKTOR', STAGE_W - 25 * SCALE - barWidth + barWidth - nameWidth * SCALE, barY - 8 * SCALE)

  // Player 2 portrait chip
  ctx.fillStyle = fighter2.type === 'BRUNO' ? '#d16b00' : '#0d98b6'
  ctx.fillRect(STAGE_W - 25 * SCALE - barWidth + 6 * SCALE, barY - barHeight - 8 * SCALE, chipSize, chipSize)

  // --- Lost portion flashes white then drains ---
  const drainFlashPhase = Math.floor(roundTime / 200) % 2 // pulsates every 200ms
  if (drainFlashPhase === 1) {
    // P1 empty portion flash
    if (p1HealthPercent < 1) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)'
      ctx.fillRect(25 * SCALE + p1HealthWidth, barY - 5 * SCALE, barWidth - p1HealthWidth, barHeight + 10 * SCALE)
    }
    // P2 empty portion flash
    if (p2HealthPercent < 1) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)'
      ctx.fillRect(STAGE_W - 25 * SCALE - barWidth, barY - 5 * SCALE, p2HealthWidth > 0 ? p2HealthWidth : barWidth, barHeight + 10 * SCALE)
    }
  }

  // --- Round-win pips under each bar ---
  ctx.fillStyle = fighter1.type === 'BRUNO' ? '#d16b00' : '#0d98b6'
  for (let i = 0; i < wins.p1; i++) {
    ctx.beginPath()
    ctx.arc(35 * SCALE + i * 18 * SCALE, barY + barHeight / 2 + 15 * SCALE, 6 * SCALE, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = fighter2.type === 'BRUNO' ? '#d16b00' : '#0d98b6'
  for (let i = 0; i < wins.p2; i++) {
    ctx.beginPath()
    ctx.arc(STAGE_W - 35 * SCALE - i * 18 * SCALE, barY + barHeight / 2 + 15 * SCALE, 6 * SCALE, 0, Math.PI * 2)
    ctx.fill()
  }

  // --- Centre timer disc ---
  // On title screen, skip the timer disc to avoid overlapping the IRONCLASH banner
  if (displayState !== 'title') {
    const minutes = Math.floor(roundTime / 60)
    const seconds = Math.floor(roundTime % 60)
    const timerText = `${minutes}:${seconds.toString().padStart(2, '0')}`

    ctx.fillStyle = COLORS.text
    ctx.font = 'bold 18px sans-serif'
    ctx.textAlign = 'center'

    const discX = STAGE_W / 2
    const discY = barY + barHeight / 2 + 20 * SCALE
    const discRadius = 22 * SCALE

    // Disc background with subtle gradient
    const discGradient = ctx.createLinearGradient(discX - discRadius, discY - discRadius, discX + discRadius, discY + discRadius)
    discGradient.addColorStop(0, 'rgba(255,255,255,0.1)')
    discGradient.addColorStop(1, 'rgba(0,0,0,0.3)')
    ctx.fillStyle = discGradient
    ctx.beginPath()
    ctx.arc(discX, discY, discRadius, 0, Math.PI * 2)
    ctx.fill()

    // Timer text
    ctx.font = 'bold 16px sans-serif'
    ctx.fillStyle = COLORS.text
    ctx.fillText(timerText, discX, discY + 5 * SCALE)
  }

  // --- Display-state rendering (title screen, round end, match end) ---
  ctx.textAlign = 'center'

  if (displayState === 'title') {
    // IRONCLASH banner
    ctx.fillStyle = '#d1a24c' // metallic gold
    ctx.font = 'bold 56px sans-serif'
    ctx.fillText('IRONCLASH', STAGE_W / 2, 80)

    // The fighters themselves are drawn by render() -> drawFighter(), so the
    // title screen adds no second pair of bodies here.
    ctx.fillStyle = COLORS.text
    ctx.font = '16px sans-serif'
    ctx.fillText('Press F or K to fight — first to 2 rounds', STAGE_W / 2, 320)
  } else if (displayState === 'round_end') {
    ctx.fillStyle = COLORS.text
    ctx.font = 'bold 32px sans-serif'
    let roundText = 'TIME OUT'
    if (fighter1.health <= 0 && fighter2.health > 0) roundText = 'K.O. — VEKTOR TAKES THE ROUND'
    else if (fighter2.health <= 0 && fighter1.health > 0) roundText = 'K.O. — BRUNO TAKES THE ROUND'
    else if (fighter1.health > fighter2.health) roundText = 'TIME — BRUNO TAKES THE ROUND'
    else if (fighter2.health > fighter1.health) roundText = 'TIME — VEKTOR TAKES THE ROUND'
    ctx.fillText(roundText, STAGE_W / 2, 280)
  } else if (displayState === 'match_end') {
    ctx.fillStyle = COLORS.text
    ctx.font = 'bold 38px sans-serif'
    ctx.fillText(wins.p1 > wins.p2 ? 'BRUNO WINS THE MATCH' : 'VEKTOR WINS THE MATCH', STAGE_W / 2, 280)
    ctx.font = '16px sans-serif'
    ctx.fillText('Press F or K for a rematch', STAGE_W / 2, 320)
  }

  ctx.textAlign = 'left'
}

// The ONE function that draws a fighter. Used by the fight and the title
// screen alike. yOffset shifts the fighter off its ground contact point.
function drawFighter(fighter, color, isBruno, yOffset = 0) {
  if (!ctx) return

  const x = Math.round(fighter.x)
  const groundY = Math.round(fighter.y + yOffset) // the feet rest here
  const facing = fighter.facing || 1
  const state = fighter.state

  // --- Soft shadow on the stage floor, shrinking as the fighter jumps ---
  const lift = Math.max(0, FLOOR_Y - groundY)
  const shadowScale = Math.max(0.45, 1 - lift / 400)
  ctx.fillStyle = `rgba(0,0,0,${state === 'ko' ? 0.28 : 0.18})`
  ctx.beginPath()
  ctx.ellipse(x, FLOOR_Y - 4, 34 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2)
  ctx.fill()

  const pose = computePose(fighter, isBruno)

  ctx.save()
  ctx.translate(x, groundY)
  if (state === 'ko') {
    // topple the whole body onto the floor, pivoting on the feet; the lift keeps
    // the lying body's own thickness above the floor line
    ctx.translate(0, -30)
    ctx.rotate(-facing * Math.PI / 2)
  }
  ctx.scale(facing, 1)

  // --- Torso ---
  drawShadedPart(pose.torsoX, pose.torsoY, pose.torsoWidth, pose.torsoHeight, color, isBruno, { x: 1, y: 0.5 })

  // --- Head ---
  const headX = pose.head.x
  const headY = pose.head.y
  const headR = BODY.headR

  const headGradient = ctx.createLinearGradient(headX - headR, headY - headR, headX + headR, headY + headR)
  headGradient.addColorStop(0, color)
  headGradient.addColorStop(1, parseInt(color.slice(1, 3), 16) < 0x40 ? '#555555' : '#222222')
  ctx.fillStyle = headGradient
  ctx.beginPath()
  ctx.arc(headX, headY, headR, 0, Math.PI * 2)
  ctx.fill()

  // Eye
  ctx.fillStyle = '#000000'
  ctx.beginPath()
  ctx.arc(headX + 6, headY - 2, 3, 0, Math.PI * 2)
  ctx.fill()

  // Silhouette marker: headband for BRUNO, split visor for VEKTOR
  if (isBruno) {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(headX - 16, headY - 12, 32, 6)
  } else {
    ctx.fillStyle = '#003344'
    ctx.fillRect(headX - 16, headY - 6, 16, 5)
    ctx.fillStyle = '#005566'
    ctx.fillRect(headX, headY - 6, 16, 5)
  }

  // --- Limbs ---
  drawArmSegment(pose.leftArm.shoulder, pose.leftArm.elbow, pose.leftArm.wrist, pose.leftArm.fist, color, isBruno)
  drawArmSegment(pose.rightArm.shoulder, pose.rightArm.elbow, pose.rightArm.wrist, pose.rightArm.fist, color, isBruno)
  drawLegSegment(pose.leftLeg.hip, pose.leftLeg.knee, pose.leftLeg.ankle, pose.leftLeg.foot, color, isBruno)
  drawLegSegment(pose.rightLeg.hip, pose.rightLeg.knee, pose.rightLeg.ankle, pose.rightLeg.foot, color, isBruno)

  ctx.restore()
}

// Main render function - called each frame
export function render(fighter1, fighter2, roundTime, displayState, sparkParticles = [], wins = { p1: 0, p2: 0 }) {
  if (!ctx) return

  // Get fighter colors based on type
  const color1 = fighter1.type === 'BRUNO' ? COLORS.brunoBase : COLORS.vecterBase
  const color2 = fighter2.type === 'BRUNO' ? COLORS.brunoBase : COLORS.vecterBase

  drawStage()

  // Title screen and fight share the single drawFighter path: each fighter is
  // drawn exactly once, at its own start position (x = 200 and x = 1080).
  drawFighter(fighter1, color1, fighter1.type === 'BRUNO')
  drawFighter(fighter2, color2, fighter2.type === 'BRUNO')

  drawSparks(sparkParticles)
  drawHUD(fighter1, fighter2, roundTime, displayState, wins)
}
