import { STAGE_W, STAGE_H, FLOOR_Y, METER_MAX, SPECIAL_COST } from './config.js'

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
// Coordinates are local stage pixels with the origin at the fighter's feet and
// +y pointing down, so the body extends up into negative y. Anchoring from the
// feet upward keeps every joint inside a fixed envelope whatever the pose does.
//
//   feet ............     0   (FLOOR_Y = 620 when grounded)
//   hip / waist .....   -80   (540)   BRUNO,  -82 (538) VEKTOR
//   shoulders .......  -160   (460)   BRUNO, -168 (452) VEKTOR
//   head centre .....  -180   (440)   BRUNO, -188 (432) VEKTOR
//   head radius .....    17          -> total height 197 (BRUNO) / 205 (VEKTOR)
// ---------------------------------------------------------------------------

// Per-fighter build: BRUNO is wide and heavy with a broad chest; VEKTOR is
// narrower, leaner and a touch taller.
function buildProportions(isBruno) {
  return isBruno
    ? {
        shoulderW: 78, waistW: 52,          // tapered torso, wide shoulders
        hipY: -80, torsoTopY: -160, headY: -180, headR: 17,
        armW: 11, legW: 13, fistR: 9, footW: 22,
        hipX: 6,                            // half-distance between the hip joints
        frontKneeX: 26, frontAnkleX: 30,    // front leg reaches forward
        rearKneeX: -22, rearAnkleX: -28,    // rear leg trails behind
        kneeDrop: 34, ankleY: -10
      }
    : {
        shoulderW: 54, waistW: 38,
        hipY: -82, torsoTopY: -168, headY: -188, headR: 17,
        armW: 8, legW: 9, fistR: 9, footW: 18,
        hipX: 5,
        frontKneeX: 24, frontAnkleX: 28,
        rearKneeX: -20, rearAnkleX: -26,
        kneeDrop: 36, ankleY: -10
      }
}

// Darken / lighten a #rrggbb colour by a factor in [-1, 1]
function shade(color, factor) {
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)))
  const r = parseInt(color.slice(1, 3), 16)
  const g = parseInt(color.slice(3, 5), 16)
  const b = parseInt(color.slice(5, 7), 16)
  const mix = v => clamp(factor < 0 ? v * (1 + factor) : v + (255 - v) * factor)
  return `#${mix(r).toString(16).padStart(2, '0')}${mix(g).toString(16).padStart(2, '0')}${mix(b).toString(16).padStart(2, '0')}`
}

// Trace a polygon with slightly rounded corners
function roundedPolygon(points, radius) {
  const towards = (from, to, d) => {
    const dx = to.x - from.x
    const dy = to.y - from.y
    const len = Math.hypot(dx, dy) || 1
    return { x: from.x + (dx / len) * d, y: from.y + (dy / len) * d }
  }

  ctx.beginPath()
  for (let i = 0; i < points.length; i++) {
    const prev = points[(i + points.length - 1) % points.length]
    const cur = points[i]
    const next = points[(i + 1) % points.length]
    const start = towards(cur, prev, radius)
    const end = towards(cur, next, radius)
    if (i === 0) ctx.moveTo(start.x, start.y)
    else ctx.lineTo(start.x, start.y)
    ctx.quadraticCurveTo(cur.x, cur.y, end.x, end.y)
  }
  ctx.closePath()
}

// Compute the joint positions for a pose, in feet-anchored local pixels.
// Local +x is the facing direction; ctx.scale(facing, 1) mirrors it in drawFighter.
function computePose(fighter, isBruno) {
  const p = buildProportions(isBruno)
  const state = fighter.state
  const topY = p.torsoTopY
  const hipY = p.hipY
  const halfShoulders = p.shoulderW / 2

  // Shoulder joint sits on the torso's top corner, so the arms always leave
  // the body outline.
  const arm = (side, elbowX, elbowY, wristX, wristY) => ({
    shoulder: { x: side * (halfShoulders - 3), y: topY + 5 },
    elbow: { x: elbowX, y: elbowY },
    wrist: { x: wristX, y: wristY }
  })

  // Legs: a hip joint, a bent knee and an ankle; the foot bar hangs below the
  // ankle so its sole lands on the ground line.
  const leg = (hipX, kneeX, kneeDrop, ankleX, ankleY) => ({
    hip: { x: hipX, y: hipY },
    knee: { x: kneeX, y: hipY + kneeDrop },
    ankle: { x: ankleX, y: ankleY },
    foot: { x: ankleX, y: ankleY + 10 }
  })

  const frontLeg = (dx = 0, lift = 0) =>
    leg(p.hipX, p.frontKneeX + dx, p.kneeDrop, p.frontAnkleX + dx, p.ankleY + lift)
  const rearLeg = (dx = 0, lift = 0) =>
    leg(-p.hipX, p.rearKneeX + dx, p.kneeDrop, p.rearAnkleX + dx, p.ankleY + lift)

  // Boxer's guard: elbows out to the side and down, forearms back in and up so
  // the fists sit in front of the chin/chest. The front arm rides slightly higher.
  const guardFront = () => arm(1, halfShoulders + 8, topY + 48, 13, topY - 2)
  const guardRear = () => arm(-1, -(halfShoulders + 10), topY + 44, 4, topY + 8)

  let headDX = 0
  let headDY = 0
  let leftArm, rightArm, leftLeg, rightLeg

  switch (state) {
    case 'jump':
      leftArm = arm(-1, -(halfShoulders + 6), topY + 40, -8, topY + 20)
      rightArm = arm(1, halfShoulders + 6, topY + 36, 12, topY + 14)
      leftLeg = rearLeg(2, -20)
      rightLeg = frontLeg(4, -24)
      break

    case 'dash':
      // leaning into the burst, arms swept back
      leftArm = arm(-1, -(halfShoulders + 16), topY + 26, -(halfShoulders + 26), topY + 6)
      rightArm = arm(1, halfShoulders + 12, topY + 32, halfShoulders + 22, topY + 12)
      leftLeg = rearLeg(-8)
      rightLeg = frontLeg(12)
      headDX = 7
      headDY = 1
      break

    case 'special_cast':
      // both hands thrust forward to release the orb
      leftArm = arm(-1, -(halfShoulders - 4), topY + 14, 62, topY + 8)
      rightArm = arm(1, halfShoulders - 4, topY + 18, 64, topY + 12)
      leftLeg = rearLeg()
      rightLeg = frontLeg(4)
      headDX = 3
      break

    case 'victory':
      // both fists raised overhead
      leftArm = arm(-1, -(halfShoulders + 4), topY - 24, -(halfShoulders - 8), topY - 56)
      rightArm = arm(1, halfShoulders + 4, topY - 24, halfShoulders - 8, topY - 56)
      leftLeg = rearLeg()
      rightLeg = frontLeg()
      headDY = -2
      break

    case 'attack_light':
      // striking arm extends straight out from the shoulder toward the opponent
      leftArm = guardRear()
      rightArm = arm(1, 58, topY + 8, 96, topY + 8)
      leftLeg = rearLeg()
      rightLeg = frontLeg(4)
      break

    case 'attack_heavy':
      // rear arm sweeps across the body, front arm stays in guard
      leftArm = arm(-1, -(halfShoulders + 14), topY + 20, 64, topY + 2)
      rightArm = arm(1, halfShoulders + 4, topY + 42, 10, topY + 14)
      leftLeg = rearLeg()
      rightLeg = frontLeg(6)
      headDX = 4
      headDY = 2
      break

    case 'block':
      // forearms crossed in front of the face
      leftArm = arm(-1, -(halfShoulders + 2), topY + 34, 14, topY + 2)
      rightArm = arm(1, halfShoulders + 2, topY + 30, -6, topY - 4)
      leftLeg = rearLeg()
      rightLeg = frontLeg(2)
      headDX = -2
      headDY = 2
      break

    case 'hurt':
      // recoiling backwards, arms thrown out and back
      leftArm = arm(-1, -(halfShoulders + 18), topY + 24, -(halfShoulders + 30), topY + 46)
      rightArm = arm(1, halfShoulders + 12, topY + 28, halfShoulders + 24, topY + 50)
      leftLeg = rearLeg(-2)
      rightLeg = frontLeg(-2)
      headDX = -7
      headDY = 4
      break

    case 'ko':
      // drawFighter topples the whole body onto the floor for this state
      leftArm = arm(-1, -(halfShoulders + 24), topY + 52, -(halfShoulders + 40), topY + 64)
      rightArm = arm(1, halfShoulders + 20, topY + 48, halfShoulders + 34, topY + 60)
      leftLeg = rearLeg(-4)
      rightLeg = frontLeg(6)
      headDX = -6
      headDY = 6
      break

    case 'walk': {
      // alternate stride driven by where the fighter is on the stage
      const swing = Math.sin(fighter.x / 26)
      leftArm = arm(-1, -(halfShoulders + 6), topY + 44 + swing * 6, -6, topY + 18 + swing * 8)
      rightArm = arm(1, halfShoulders + 6, topY + 44 - swing * 6, 10, topY + 18 - swing * 8)
      leftLeg = rearLeg(swing * 8, -Math.max(0, -swing) * 14)
      rightLeg = frontLeg(swing * 8, -Math.max(0, swing) * 14)
      break
    }

    default: {
      // idle: guard up, gentle breathing
      const breathe = Math.sin(Date.now() / 260) * 2
      leftArm = guardRear()
      rightArm = guardFront()
      leftLeg = rearLeg()
      rightLeg = frontLeg()
      headDY = breathe
      break
    }
  }

  // breathing nudges the arms/year too so the guard does not detach from the body
  if (state !== 'ko' && headDY !== 0) {
    leftArm.shoulder.y += headDY * 0.5
    rightArm.shoulder.y += headDY * 0.5
  }

  return {
    head: { x: headDX, y: p.headY + headDY },
    headR: p.headR,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    torso: {
      topY: topY + headDY * 0.5,
      bottomY: hipY,
      shoulderW: p.shoulderW,
      waistW: p.waistW
    },
    armW: p.armW,
    legW: p.legW,
    fistR: p.fistR,
    footW: p.footW
  }
}

// Torso: a tapered polygon (wide across the shoulders, narrow at the waist)
// with slightly rounded corners and a lit rim on the facing side.
function drawTorso(torso, color) {
  const hw = torso.shoulderW / 2
  const ww = torso.waistW / 2

  roundedPolygon([
    { x: -hw, y: torso.topY },
    { x: hw, y: torso.topY },
    { x: ww, y: torso.bottomY },
    { x: -ww, y: torso.bottomY }
  ], 8)

  const gradient = ctx.createLinearGradient(-hw, torso.topY, hw, torso.bottomY)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, shade(color, -0.35))
  ctx.fillStyle = gradient
  ctx.fill()

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.lineWidth = 1.5
  ctx.stroke()
}

// Draw an arm (upper arm -> forearm) as thick round-capped lines plus a fist
function drawArmSegment(a, color, fistColor, lineW, fistR) {
  ctx.strokeStyle = color
  ctx.lineWidth = lineW
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  ctx.beginPath()
  ctx.moveTo(a.shoulder.x, a.shoulder.y)
  ctx.lineTo(a.elbow.x, a.elbow.y)
  ctx.lineTo(a.wrist.x, a.wrist.y)
  ctx.stroke()

  // Fist: a filled circle in a darker shade so it reads against the arm
  ctx.fillStyle = fistColor
  ctx.beginPath()
  ctx.arc(a.wrist.x, a.wrist.y, fistR, 0, Math.PI * 2)
  ctx.fill()
}

// Draw a leg (thigh -> shin) as thick round-capped lines plus a foot bar
function drawLegSegment(l, color, fistColor, lineW, footW) {
  ctx.strokeStyle = color
  ctx.lineWidth = lineW
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  ctx.beginPath()
  ctx.moveTo(l.hip.x, l.hip.y)
  ctx.lineTo(l.knee.x, l.knee.y)
  ctx.lineTo(l.ankle.x, l.ankle.y)
  ctx.stroke()

  // Foot: a short horizontal bar whose sole rests on the ground line
  ctx.fillStyle = fistColor
  ctx.fillRect(l.ankle.x - footW / 2, l.foot.y - 7, footW, 7)
}

// Draw the meter-burn projectiles: a glowing orb with a short trail
function drawProjectiles(projectiles) {
  if (!ctx) return

  projectiles.forEach(orb => {
    const pulse = 1 + Math.sin((orb.age || 0) * 20) * 0.08
    const radius = orb.radius * pulse
    const dir = Math.sign(orb.vx) || 1

    ctx.save()

    // Core: filled circle with white-hot centre
    ctx.fillStyle = orb.color
    ctx.beginPath()
    ctx.arc(orb.x, orb.y, radius, 0, Math.PI * 2)
    ctx.fill()

    // Hot core
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(orb.x, orb.y, radius * 0.45, 0, Math.PI * 2)
    ctx.fill()

    // Glow: soft radial halo around the core
    const glow = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, radius + 30)
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.8)')
    glow.addColorStop(0.4, orb.color)
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(orb.x, orb.y, radius + 30, 0, Math.PI * 2)
    ctx.fill()

    // Trail behind the orb: 4-5 fading circles along travel direction
    ctx.globalAlpha = 0.4
    for (let i = 1; i <= 5; i++) {
      const trailRadius = Math.max(3, radius * (0.45 - i * 0.09))
      ctx.beginPath()
      ctx.arc(orb.x - dir * i * 16, orb.y, trailRadius, 0, Math.PI * 2)
      ctx.globalAlpha = 0.4 * (1 - i * 0.15)
      ctx.fillStyle = orb.color
      ctx.fill()
    }
    ctx.globalAlpha = 1

    ctx.restore()
  })
}

// Draw hit sparks - burst of short bright streaks radiating from hit point plus a small ring
function drawSparks(sparks) {
  if (!ctx) return

  sparks.forEach(spark => {
    if (spark.life <= 0) return

    // Muzzle flash: a single bright bloom that fades
    if (spark.kind === 'flash') {
      const t = Math.max(0, spark.life / spark.maxLife)
      const glow = ctx.createRadialGradient(spark.x, spark.y, 2, spark.x, spark.y, spark.size)
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
      glow.addColorStop(0.35, spark.color)
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)')

      ctx.save()
      ctx.globalAlpha = t
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      return
    }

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

  // --- Special meter: thin bar under each health bar ---
  const meterY = barY + barHeight + 10 * SCALE
  const meterH = 8

  const drawMeter = (fighter, x, fromRight) => {
    const pct = Math.max(0, Math.min(1, fighter.meter / METER_MAX))

    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'
    ctx.fillRect(x, meterY, barWidth, meterH)

    // Half-meter tick: the point where the special becomes available
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
    ctx.fillRect(x + barWidth / 2 - 1, meterY, 2, meterH)

    const width = barWidth * pct
    if (width <= 0) return

    const gradient = ctx.createLinearGradient(x, meterY, x + barWidth, meterY)
    if (fighter.type === 'BRUNO') {
      gradient.addColorStop(0, '#ffb055')
      gradient.addColorStop(1, '#ff6a00')
    } else {
      gradient.addColorStop(0, '#7ff0ff')
      gradient.addColorStop(1, '#12a8c4')
    }
    const startX = fromRight ? x + barWidth - width : x
    ctx.fillStyle = gradient
    ctx.fillRect(startX, meterY, width, meterH)

    // Glow once there is enough meter for a special
    if (pct >= SPECIAL_COST / METER_MAX) {
      const pulse = 0.35 + Math.abs(Math.sin(Date.now() / 260)) * 0.4
      ctx.strokeStyle = `rgba(255, 255, 255, ${pulse.toFixed(2)})`
      ctx.lineWidth = 2
      ctx.strokeRect(startX + 1, meterY + 1, Math.max(0, width - 2), meterH - 2)
    }
  }

  drawMeter(fighter1, 25 * SCALE, false)
  drawMeter(fighter2, STAGE_W - 25 * SCALE - barWidth, true)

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
    ctx.fillText('Press F or K to fight — first to 2 rounds', STAGE_W / 2, 330)

    // Controls listing
    ctx.font = 'bold 15px sans-serif'
    ctx.fillStyle = '#d1a24c'
    ctx.fillText('BRUNO — PLAYER 1', STAGE_W / 2 - 260, 396)
    ctx.fillText('VEKTOR — PLAYER 2', STAGE_W / 2 + 260, 396)

    ctx.font = '15px sans-serif'
    ctx.fillStyle = COLORS.text
    const p1Controls = [
      'A / D   move',
      'double-tap A / D   dash',
      'W   jump',
      'S   block',
      'F   light attack',
      'G   heavy attack',
      'H   special (50 meter)'
    ]
    const p2Controls = [
      '← / →   move',
      'double-tap ← / →   dash',
      '↑   jump',
      '↓   block',
      'K   light attack',
      'L   heavy attack',
      'J   special (50 meter)'
    ]
    p1Controls.forEach((line, i) => ctx.fillText(line, STAGE_W / 2 - 260, 426 + i * 25))
    p2Controls.forEach((line, i) => ctx.fillText(line, STAGE_W / 2 + 260, 426 + i * 25))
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

// Big centre announcement: ROUND N / FIGHT! / K.O.
function drawBanner(banner) {
  const t = Math.max(0, Math.min(1, banner.t || 0))
  const pop = t < 0.18 ? 1.35 - (t / 0.18) * 0.35 : 1
  const alpha = t > 0.82 ? 1 - (t - 0.82) / 0.18 : 1

  ctx.save()
  ctx.globalAlpha = Math.max(0, alpha)
  ctx.translate(STAGE_W / 2, 296)
  ctx.scale(pop, pop)
  ctx.textAlign = 'center'
  ctx.font = 'bold 84px sans-serif'
  ctx.lineWidth = 10
  ctx.strokeStyle = 'rgba(10, 6, 20, 0.85)'
  ctx.strokeText(banner.text, 0, 0)
  ctx.fillStyle = banner.text === 'K.O.' ? '#ff5a3c' : '#ffd36b'
  ctx.fillText(banner.text, 0, 0)
  ctx.restore()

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
  const fistColor = isBruno ? COLORS.brunoShade : COLORS.vecterShade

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
    // topple the whole body onto the floor, pivoting on the feet
    ctx.translate(0, -30)
    ctx.rotate(-facing * Math.PI / 2)
  }
  ctx.scale(facing, 1)

  // --- Torso: tapered shoulder-to-waist polygon ---
  drawTorso(pose.torso, color)

  // --- Head ---
  const headX = pose.head.x
  const headY = pose.head.y
  const headR = pose.headR

  const headGradient = ctx.createLinearGradient(headX - headR, headY - headR, headX + headR, headY + headR)
  headGradient.addColorStop(0, color)
  headGradient.addColorStop(1, shade(color, -0.55))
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

  // --- Limbs: legs first so the guard arms read in front of them ---
  drawLegSegment(pose.leftLeg, color, fistColor, pose.legW, pose.footW)
  drawLegSegment(pose.rightLeg, color, fistColor, pose.legW, pose.footW)
  drawArmSegment(pose.leftArm, color, fistColor, pose.armW, pose.fistR)
  drawArmSegment(pose.rightArm, color, fistColor, pose.armW, pose.fistR)

  ctx.restore()
}

// Main render function - called each frame
export function render(fighter1, fighter2, roundTime, displayState, sparkParticles = [], wins = { p1: 0, p2: 0 }, extras = {}) {
  if (!ctx) return

  const { projectiles = [], shake = { x: 0, y: 0 }, banner = null } = extras

  // Get fighter colors based on type
  const color1 = fighter1.type === 'BRUNO' ? COLORS.brunoBase : COLORS.vecterBase
  const color2 = fighter2.type === 'BRUNO' ? COLORS.brunoBase : COLORS.vecterBase

  // Clear the full canvas first so a shaken stage never leaves stale edges
  clear()

  // Screen shake moves the whole stage, fighters and effects together
  ctx.save()
  ctx.translate(shake.x, shake.y)

  drawStage()

  // Title screen and fight share the single drawFighter path: each fighter is
  // drawn exactly once, at its own start position (x = 200 and x = 1080).
  drawFighter(fighter1, color1, fighter1.type === 'BRUNO')
  drawFighter(fighter2, color2, fighter2.type === 'BRUNO')

  drawProjectiles(projectiles)
  drawSparks(sparkParticles)

  ctx.restore()

  // HUD and announcements stay steady on top of the shaken stage
  drawHUD(fighter1, fighter2, roundTime, displayState, wins)
  if (banner) drawBanner(banner)
}
