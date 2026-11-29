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
// Original body height was ~143px from foot to head; scaling 1.5x gives ~215px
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

// Compute pose-based joint positions for an articulated fighter
// Returns an object with positions for all body parts relative to fighter center
function computePose(fighter, isBruno, facing) {
  const state = fighter.state
  const healthPercent = fighter.health / fighter.maxHealth

  // Fighter-specific segment lengths (will be scaled)
  const legSegments = isBruno
    ? { thigh: 20 * SCALE, shin: 20 * SCALE, foot: 15 * SCALE }
    : { thigh: 28 * SCALE, shin: 28 * SCALE, foot: 20 * SCALE }

  const armSegments = isBruno
    ? { upperarm: 18 * SCALE, forearm: 18 * SCALE, fist: 10 * SCALE }
    : { upperarm: 26 * SCALE, forearm: 26 * SCALE, fist: 14 * SCALE }

  // Hip and shoulder anchor points relative to fighter center (before scale adjustment)
  // hipY is the y-coordinate of the hips relative to the fighter's center
  const hipY = 52 * SCALE
  const shoulderY = hipY - (isBruno ? 84 * SCALE : 96 * SCALE) // torso height
  const torsoWidth = isBruno ? 64 * SCALE : 44 * SCALE

  // Base positions (before facing scale adjustment)
  const base = {
    hip: { x: 0, y: hipY },
    shoulder: { x: 0, y: shoulderY },
    torsoWidth: torsoWidth,
    legSegments,
    armSegments
  }

  // Initialize all positions to neutral/idle
  let leftArm = { shoulder: { ...base.shoulder }, elbow: { x: 0, y: 0 }, wrist: { x: 0, y: 0 }, fist: { x: 0, y: 0 } }
  let rightArm = { shoulder: { ...base.shoulder }, elbow: { x: 0, y: 0 }, wrist: { x: 0, y: 0 }, fist: { x: 0, y: 0 } }
  let leftLeg = { hip: { ...base.hip }, knee: { x: 0, y: 0 }, ankle: { x: 0, y: 0 }, foot: { x: 0, y: 0 } }
  let rightLeg = { hip: { ...base.hip }, knee: { x: 0, y: 0 }, ankle: { x: 0, y: 0 }, foot: { x: 0, y: 0 } }
  let head = { x: 0, y: shoulderY - 14 * SCALE }

  // --- Determine which arm/leg is "lead" based on facing ---
  // If facing right (1), left arm/leg is "lead"; if facing left (-1), right arm/leg is "lead"
  const leadArmIdx = facing === 1 ? 0 : 1 // 0=left, 1=right
  const trailArmIdx = 1 - leadArmIdx
  const leadLegIdx = facing === 1 ? 0 : 1
  const trailLegIdx = 1 - leadLegIdx

  // --- Compute pose based on state ---
  if (state === 'ko') {
    // KO: lying flat on ground, limbs sprawled
    head = { x: 0, y: 80 * SCALE } // far from camera, lying down
    const sprawlOffset = 30 * SCALE
    leftArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: -sprawlOffset, y: -10 * SCALE },
      wrist: { x: -sprawlOffset - 20 * SCALE, y: 10 * SCALE },
      fist: { x: -sprawlOffset - 30 * SCALE, y: 0 }
    }
    rightArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: sprawlOffset, y: -10 * SCALE },
      wrist: { x: sprawlOffset + 20 * SCALE, y: 10 * SCALE },
      fist: { x: sprawlOffset + 30 * SCALE, y: 0 }
    }
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: -sprawlOffset, y: hipY + 20 * SCALE },
      ankle: { x: -sprawlOffset - 15 * SCALE, y: hipY + 50 * SCALE },
      foot: { x: -sprawlOffset - 25 * SCALE, y: hipY + 60 * SCALE }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: sprawlOffset, y: hipY + 20 * SCALE },
      ankle: { x: sprawlOffset + 15 * SCALE, y: hipY + 50 * SCALE },
      foot: { x: sprawlOffset + 25 * SCALE, y: hipY + 60 * SCALE }
    }
  } else if (state === 'hurt') {
    // Hurt: head and torso recoil back
    head = { x: -8 * SCALE, y: shoulderY - 20 * SCALE } // recoil back/up
    leftArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: -10 * SCALE, y: shoulderY + 10 * SCALE },
      wrist: { x: -20 * SCALE, y: shoulderY + 30 * SCALE },
      fist: { x: -25 * SCALE, y: shoulderY + 40 * SCALE }
    }
    rightArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: 10 * SCALE, y: shoulderY + 10 * SCALE },
      wrist: { x: 20 * SCALE, y: shoulderY + 30 * SCALE },
      fist: { x: 25 * SCALE, y: shoulderY + 40 * SCALE }
    }
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: -8 * SCALE, y: hipY + 10 * SCALE },
      ankle: { x: -15 * SCALE, y: hipY + 30 * SCALE },
      foot: { x: -20 * SCALE, y: hipY + 40 * SCALE }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: 8 * SCALE, y: hipY + 10 * SCALE },
      ankle: { x: 15 * SCALE, y: hipY + 30 * SCALE },
      foot: { x: 20 * SCALE, y: hipY + 40 * SCALE }
    }
  } else if (state === 'jump') {
    // Jumping: legs tucked
    head = { x: 0, y: shoulderY - 14 * SCALE }
    const tuck = 25 * SCALE
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: -tuck, y: hipY + 10 * SCALE },
      ankle: { x: -tuck, y: hipY - 10 * SCALE },
      foot: { x: -tuck - 5 * SCALE, y: hipY - 25 * SCALE }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: tuck, y: hipY + 10 * SCALE },
      ankle: { x: tuck, y: hipY - 10 * SCALE },
      foot: { x: tuck + 5 * SCALE, y: hipY - 25 * SCALE }
    }
    // Arms: guard position, slightly pulled back
    leftArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: -12 * SCALE, y: shoulderY + 20 * SCALE },
      wrist: { x: -20 * SCALE, y: shoulderY + 35 * SCALE },
      fist: { x: -25 * SCALE, y: shoulderY + 40 * SCALE }
    }
    rightArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: 12 * SCALE, y: shoulderY + 20 * SCALE },
      wrist: { x: 20 * SCALE, y: shoulderY + 35 * SCALE },
      fist: { x: 25 * SCALE, y: shoulderY + 40 * SCALE }
    }
  } else if (state === 'attack_light') {
    // Light attack: fast straight jab with lead arm toward opponent
    head = { x: 0, y: shoulderY - 14 * SCALE }
    const jabReach = 90 * SCALE // how far the jab extends
    const leadArm = leadArmIdx === 0 ? leftArm : rightArm
    const trailArm = leadArmIdx === 1 ? leftArm : rightArm

    // Neutral trail arm (guard)
    trailArm.shoulder = { ...base.shoulder }
    trailArm.elbow = { x: (leadArmIdx === 0 ? -12 : 12) * SCALE, y: shoulderY + 20 * SCALE }
    trailArm.wrist = { x: (leadArmIdx === 0 ? -20 : 20) * SCALE, y: shoulderY + 35 * SCALE }
    trailArm.fist = { x: (leadArmIdx === 0 ? -25 : 25) * SCALE, y: shoulderY + 40 * SCALE }

    // Lead arm extends straight toward opponent (forward direction)
    leadArm.shoulder = { ...base.shoulder }
    const jabX = facing === 1 ? jabReach : -jabReach
    leadArm.elbow = { x: jabX, y: shoulderY + 20 * SCALE }
    leadArm.wrist = { x: jabX + (facing * 8 * SCALE), y: shoulderY + 20 * SCALE }
    leadArm.fist = { x: jabX + (facing * 16 * SCALE), y: shoulderY + 20 * SCALE }
    // Other arm stays neutral
    const otherArm = leadArmIdx === 0 ? rightArm : leftArm
    otherArm.shoulder = { ...base.shoulder }
    otherArm.elbow = { x: (facing === 1 ? -12 : 12) * SCALE, y: shoulderY + 20 * SCALE }
    otherArm.wrist = { x: (facing === 1 ? -20 : 20) * SCALE, y: shoulderY + 35 * SCALE }
    otherArm.fist = { x: (facing === 1 ? -25 : 25) * SCALE, y: shoulderY + 40 * SCALE }
    // Legs: wide stance, grounded
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? -12 * SCALE : 12 * SCALE, y: hipY + 10 * SCALE },
      ankle: { x: facing === 1 ? -20 * SCALE : -20 * SCALE, y: hipY + 30 * SCALE },
      foot: { x: facing === 1 ? -25 * SCALE : -25 * SCALE, y: hipY + 45 * SCALE }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? 12 * SCALE : -12 * SCALE, y: hipY + 10 * SCALE },
      ankle: { x: facing === 1 ? 20 * SCALE : -20 * SCALE, y: hipY + 30 * SCALE },
      foot: { x: facing === 1 ? 25 * SCALE : -25 * SCALE, y: hipY + 45 * SCALE }
    }
  } else if (state === 'attack_heavy') {
    // Heavy attack: big committed swing, rear arm sweeps across with torso twisting
    head = { x: 0, y: shoulderY - 14 * SCALE }
    const swingAngle = Math.PI / 4 // 45 degree swing arc
    const swingRadius = 80 * SCALE

    const rearArm = leadArmIdx === 0 ? rightArm : leftArm
    const frontArm = leadArmIdx === 0 ? leftArm : rightArm

    // Front arm stays in guard position
    frontArm.shoulder = { ...base.shoulder }
    frontArm.elbow = { x: (facing === 1 ? -10 : 10) * SCALE, y: shoulderY + 20 * SCALE }
    frontArm.wrist = { x: (facing === 1 ? -20 : 20) * SCALE, y: shoulderY + 35 * SCALE }
    frontArm.fist = { x: (facing === 1 ? -25 : 25) * SCALE, y: shoulderY + 40 * SCALE }

    // Rear arm swings in an arc across the body
    rearArm.shoulder = { ...base.shoulder }
    const swingDirection = facing === 1 ? 1 : -1
    const elbowAngle = swingDirection * swingAngle
    const elbowX = swingRadius * Math.sin(elbowAngle) * swingDirection
    const elbowY = swingRadius * Math.cos(elbowAngle) * 0.3 + shoulderY
    rearArm.elbow = { x: elbowX, y: elbowY }

    // Wrist extends further along the arc
    const wristAngle = elbowAngle * 0.8
    const wristX = (swingRadius * 0.8) * Math.sin(wristAngle) * swingDirection
    const wristY = (swingRadius * 0.8) * Math.cos(wristAngle) * 0.3 + shoulderY
    rearArm.wrist = { x: wristX, y: wristY }

    // Fist at the end of the arc
    const fistAngle = elbowAngle * 0.6
    const fistX = (swingRadius * 1.2) * Math.sin(fistAngle) * swingDirection
    const fistY = (swingRadius * 1.2) * Math.cos(fistAngle) * 0.3 + shoulderY
    rearArm.fist = { x: fistX, y: fistY }

    // Other arm stays guard
    const otherArm = leadArmIdx === 0 ? rightArm : leftArm
    otherArm.shoulder = { ...base.shoulder }
    otherArm.elbow = { x: (facing === 1 ? -10 : 10) * SCALE, y: shoulderY + 20 * SCALE }
    otherArm.wrist = { x: (facing === 1 ? -20 : 20) * SCALE, y: shoulderY + 35 * SCALE }
    otherArm.fist = { x: (facing === 1 ? -25 : 25) * SCALE, y: shoulderY + 40 * SCALE }

    // Legs: wide stance, grounded through the attack
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? -15 * SCALE : 15 * SCALE, y: hipY + 10 * SCALE },
      ankle: { x: facing === 1 ? -25 * SCALE : -25 * SCALE, y: hipY + 30 * SCALE },
      foot: { x: facing === 1 ? -30 * SCALE : -30 * SCALE, y: hipY + 50 * SCALE }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? 15 * SCALE : -15 * SCALE, y: hipY + 10 * SCALE },
      ankle: { x: facing === 1 ? 25 * SCALE : -25 * SCALE, y: hipY + 30 * SCALE },
      foot: { x: facing === 1 ? 30 * SCALE : -30 * SCALE, y: hipY + 50 * SCALE }
    }
  } else if (state === 'block') {
    // Blocking: both forearms raised crossed in front
    head = { x: 0, y: shoulderY - 14 * SCALE }
    const blockDist = 25 * SCALE // how far in front of torso
    const blockHeight = 50 * SCALE // how high the blocks go

    // Left forearm: goes up and slightly right (in front of torso)
    leftArm.shoulder = { ...base.shoulder }
    leftArm.elbow = { x: -8 * SCALE, y: shoulderY + 10 * SCALE }
    leftArm.wrist = { x: -8 * SCALE + facing * 15 * SCALE, y: shoulderY - blockHeight + 10 * SCALE }
    leftArm.fist = { x: -15 * SCALE + facing * 20 * SCALE, y: shoulderY - blockHeight + 25 * SCALE }

    // Right forearm: crosses over in front
    rightArm.shoulder = { ...base.shoulder }
    rightArm.elbow = { x: 8 * SCALE + facing * 5 * SCALE, y: shoulderY + 5 * SCALE }
    rightArm.wrist = { x: 8 * SCALE + facing * 5 * SCALE + facing * 15 * SCALE, y: shoulderY - blockHeight + 5 * SCALE }
    rightArm.fist = { x: 15 * SCALE + facing * 20 * SCALE, y: shoulderY - blockHeight + 15 * SCALE }

    // Legs: wide, grounded stance
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? -10 * SCALE : 10 * SCALE, y: hipY + 10 * SCALE },
      ankle: { x: facing === 1 ? -20 * SCALE : -20 * SCALE, y: hipY + 30 * SCALE },
      foot: { x: facing === 1 ? -25 * SCALE : -25 * SCALE, y: hipY + 45 * SCALE }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? 10 * SCALE : -10 * SCALE, y: hipY + 10 * SCALE },
      ankle: { x: facing === 1 ? 20 * SCALE : -20 * SCALE, y: hipY + 30 * SCALE },
      foot: { x: facing === 1 ? 25 * SCALE : -25 * SCALE, y: hipY + 45 * SCALE }
    }
  } else if (state === 'walk') {
    // Walking: legs alternate steps, arms swing slightly
    const walkProgress = (fighter.x % 100) / 100 // 0 to 1 per step
    const swing = Math.sin(walkProgress * Math.PI * 2) * 0.3 // arm swing amplitude

    head = { x: 0, y: shoulderY - 14 * SCALE }

    // Legs: alternate steps - compute based on progress
    if (walkProgress < 0.5) {
      // Left leg stepping forward
      leftLeg = {
        hip: { ...base.hip },
        knee: { x: -20 * SCALE, y: hipY + 10 * SCALE },
        ankle: { x: -30 * SCALE, y: hipY + 30 * SCALE },
        foot: { x: -35 * SCALE, y: hipY + 50 * SCALE }
      }
      rightLeg = {
        hip: { ...base.hip },
        knee: { x: 10 * SCALE, y: hipY + 30 * SCALE }, // raised/back
        ankle: { x: 5 * SCALE, y: hipY + 50 * SCALE },
        foot: { x: 0, y: hipY + 65 * SCALE }
      }
    } else {
      // Right leg stepping forward
      leftLeg = {
        hip: { ...base.hip },
        knee: { x: 10 * SCALE, y: hipY + 30 * SCALE },
        ankle: { x: 5 * SCALE, y: hipY + 50 * SCALE },
        foot: { x: 0, y: hipY + 65 * SCALE }
      }
      rightLeg = {
        hip: { ...base.hip },
        knee: { x: -20 * SCALE, y: hipY + 10 * SCALE },
        ankle: { x: -30 * SCALE, y: hipY + 30 * SCALE },
        foot: { x: -35 * SCALE, y: hipY + 50 * SCALE }
      }
    }
    // Arms swing opposite to legs
    const armSwing = facing === 1 ? -swing : swing
    leftArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: -12 * SCALE, y: shoulderY + 20 * SCALE + (facing === 1 ? swing * SCALE : -swing * SCALE) },
      wrist: { x: -20 * SCALE, y: shoulderY + 35 * SCALE + (facing === 1 ? swing * SCALE : -swing * SCALE) },
      fist: { x: -25 * SCALE, y: shoulderY + 40 * SCALE + (facing === 1 ? swing * SCALE : -swing * SCALE) }
    }
    rightArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: 12 * SCALE, y: shoulderY + 20 * SCALE - (facing === 1 ? swing * SCALE : -swing * SCALE) },
      wrist: { x: 20 * SCALE, y: shoulderY + 35 * SCALE - (facing === 1 ? swing * SCALE : -swing * SCALE) },
      fist: { x: 25 * SCALE, y: shoulderY + 40 * SCALE - (facing === 1 ? swing * SCALE : -swing * SCALE) }
    }
  } else {
    // Idle (default): gentle breathing bob, guard fists up
    head = { x: 0, y: shoulderY - 14 * SCALE }

    // Neutral guard arms (hands at chin level, protecting face)
    leftArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: -8 * SCALE, y: shoulderY + 12 * SCALE },
      wrist: { x: -15 * SCALE, y: shoulderY + 30 * SCALE },
      fist: { x: -20 * SCALE, y: shoulderY + 38 * SCALE }
    }
    rightArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: 8 * SCALE, y: shoulderY + 12 * SCALE },
      wrist: { x: 15 * SCALE, y: shoulderY + 30 * SCALE },
      fist: { x: 20 * SCALE, y: shoulderY + 38 * SCALE }
    }

    // Neutral standing legs
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: -8 * SCALE, y: hipY + 10 * SCALE },
      ankle: { x: -12 * SCALE, y: hipY + 30 * SCALE },
      foot: { x: -15 * SCALE, y: hipY + 45 * SCALE }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: 8 * SCALE, y: hipY + 10 * SCALE },
      ankle: { x: 12 * SCALE, y: hipY + 30 * SCALE },
      foot: { x: 15 * SCALE, y: hipY + 45 * SCALE }
    }
  }

  // Add gentle breathing bob to head y-position for idle/walk states
  if (state !== 'ko' && state !== 'hurt' && state !== 'jump' && state !== 'attack_light' && state !== 'attack_heavy' && state !== 'block' && state !== 'walk') {
    // Idle breathing - small oscillation
    const breathingOffset = Math.sin(Date.now() / 200) * 2 * SCALE
    head.y = shoulderY - 14 * SCALE + breathingOffset
  }

  // Return pose data including scale info for floor positioning
  // The foot's y position relative to fighter center in neutral pose:
  // hipY + footSegment.foot = 52*SCALE + 45*SCALE = 97*SCALE
  // The body height from foot to head: (hipY + 45*SCALE) - (shoulderY - 14*SCALE)
  // = (52*SCALE + 45*SCALE) - (52*SCALE - 84*SCALE - 14*SCALE) ... hmm let me just compute
  // Actually: shoulderY = hipY - torsoH, so head y = hipY - torsoH - 14*SCALE
  // foot y (relative to center) = hipY + 45*SCALE
  // height from foot to head = (hipY + 45*SCALE) - (hipY - torsoH - 14*SCALE) = 45*SCALE + torsoH + 14*SCALE
  // For BRUNO: torsoH = 84*SCALE, height = 45*SCALE + 84*SCALE + 14*SCALE = 143*SCALE
  // For VEKTOR: torsoH = 96*SCALE, height = 45*SCALE + 96*SCALE + 14*SCALE = 155*SCALE

  return {
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    // Torso rectangle info
    torsoX: -torsoWidth / 2,
    torsoY: shoulderY,
    torsoWidth: torsoWidth,
    torsoHeight: isBruno ? 84 * SCALE : 96 * SCALE,
    // Hip position for shadow
    hipX: 0,
    hipY: hipY,
    // Which arm/leg is lead
    leadArmIdx,
    trailArmIdx,
    leadLegIdx,
    trailLegIdx,
    // Scale for floor positioning reference
    scale: SCALE,
    // Original foot-relative position (without scale): 97 for both fighters
    // Scaled foot-relative position: 97 * SCALE
    footRelativeY: 97 * SCALE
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

// Draw a single arm segment (upper arm -> forearm -> fist)
function drawArmSegment(shoulder, elbow, wrist, fist, color, isBruno) {
  const armSegments = isBruno
    ? { upperarm: 18 * SCALE, forearm: 18 * SCALE, fist: 10 * SCALE }
    : { upperarm: 26 * SCALE, forearm: 26 * SCALE, fist: 14 * SCALE }

  const colorObj = {
    r: parseInt(color.slice(1, 3), 16),
    g: parseInt(color.slice(3, 5), 16),
    b: parseInt(color.slice(5, 7), 16)
  }

  // Upper arm (shoulder to elbow) - draw as path
  ctx.strokeStyle = color
  ctx.lineWidth = isBruno ? 5 * SCALE : 4 * SCALE
  ctx.lineCap = 'round'

  ctx.beginPath()
  ctx.moveTo(shoulder.x, shoulder.y)
  ctx.lineTo(elbow.x, elbow.y)
  ctx.stroke()

  // Forearm (elbow to wrist)
  ctx.beginPath()
  ctx.moveTo(elbow.x, elbow.y)
  ctx.lineTo(wrist.x, wrist.y)
  ctx.stroke()

  // Fist (small circle at wrist position)
  ctx.beginPath()
  ctx.arc(wrist.x, wrist.y, isBruno ? 8 * SCALE : 6 * SCALE, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
}

// Draw a single leg segment (thigh -> shin -> foot)
function drawLegSegment(hip, knee, ankle, foot, color, isBruno) {
  const legSegments = isBruno
    ? { thigh: 20 * SCALE, shin: 20 * SCALE, foot: 15 * SCALE }
    : { thigh: 28 * SCALE, shin: 28 * SCALE, foot: 20 * SCALE }

  ctx.strokeStyle = color
  ctx.lineWidth = isBruno ? 5 * SCALE : 4 * SCALE
  ctx.lineCap = 'round'

  // Thigh (hip to knee)
  ctx.beginPath()
  ctx.moveTo(hip.x, hip.y)
  ctx.lineTo(knee.x, knee.y)
  ctx.stroke()

  // Shin (knee to ankle)
  ctx.beginPath()
  ctx.moveTo(knee.x, knee.y)
  ctx.lineTo(ankle.x, ankle.y)
  ctx.stroke()

  // Foot (small rectangle at ankle position)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.rect(ankle.x - (isBruno ? 8 * SCALE : 6 * SCALE), ankle.y - 5 * SCALE, isBruno ? 16 * SCALE : 12 * SCALE, 8 * SCALE)
  ctx.fill()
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

    // Both fighters large in idle poses facing each other
    // Draw BRUNO facing right (left to right)
    // Position fighter so feet stand on the floor at FLOOR_Y
    ctx.save()
    ctx.translate(STAGE_W / 4, 0)
    ctx.scale(1, 1) // facing right by default
    // Determine isBruno from fighter's own type, not undefined variable
    drawFighterTitle(fighter1, fighter1.type === 'BRUNO')
    ctx.restore()

    // Draw VEKTOR facing left (right to left)
    ctx.save()
    ctx.translate(STAGE_W * 3 / 4, 0)
    ctx.scale(-1, 1) // face left
    drawFighterTitle(fighter2, fighter2.type === 'BRUNO')
    ctx.restore()

    // Controls listed below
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

// Draw a simplified fighter for the title screen HUD
function drawFighterTitle(fighter, isBruno) {
  const color = isBruno ? '#d16b00' : '#0d98b6'
  const x = 0
  const y = 0

  ctx.save()
  ctx.translate(x, y)

  // Simple head and torso for title screen
  const torsoW = isBruno ? 50 * SCALE : 40 * SCALE
  const torsoH = isBruno ? 70 * SCALE : 76 * SCALE

  // Torso
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.rect(-torsoW / 2, 20 * SCALE, torsoW, torsoH * SCALE)
  ctx.fill()

  // Head
  ctx.beginPath()
  ctx.arc(0, 5 * SCALE, 11 * SCALE, 0, Math.PI * 2)
  ctx.fill()

  // Eye
  ctx.fillStyle = '#000000'
  ctx.beginPath()
  ctx.arc(2 * SCALE, 5 * SCALE, 3 * SCALE, 0, Math.PI * 2)
  ctx.fill()

  // Simple arm indication
  ctx.strokeStyle = color
  ctx.lineWidth = 4 * SCALE
  ctx.beginPath()
  ctx.moveTo(-torsoW / 2 + 5 * SCALE, 35 * SCALE)
  ctx.lineTo(-torsoW / 2 - 10 * SCALE, 50 * SCALE)
  ctx.moveTo(torsoW / 2 - 5 * SCALE, 35 * SCALE)
  ctx.lineTo(torsoW / 2 + 10 * SCALE, 50 * SCALE)
  ctx.stroke()

  // --- Draw legs extending to floor ---
  // Compute leg length so feet land at FLOOR_Y
  const torsoBottomY = 20 * SCALE + torsoH * SCALE  // relative to translate origin
  const legLength = FLOOR_Y - torsoBottomY  // length from torso bottom to floor

  ctx.strokeStyle = color
  ctx.lineWidth = isBruno ? 5 * SCALE : 4 * SCALE
  ctx.lineCap = 'round'

  // Left leg
  ctx.beginPath()
  ctx.moveTo(-torsoW / 2, torsoBottomY)  // hip
  ctx.lineTo(-torsoW / 2 - 5 * SCALE, torsoBottomY + legLength * 0.4)  // knee
  ctx.lineTo(-torsoW / 2 - 8 * SCALE, torsoBottomY + legLength * 0.8)  // ankle
  ctx.lineTo(-torsoW / 2 - 10 * SCALE, FLOOR_Y)  // foot end
  ctx.stroke()

  // Right leg
  ctx.beginPath()
  ctx.moveTo(torsoW / 2, torsoBottomY)  // hip
  ctx.lineTo(torsoW / 2 + 5 * SCALE, torsoBottomY + legLength * 0.4)  // knee
  ctx.lineTo(torsoW / 2 + 8 * SCALE, torsoBottomY + legLength * 0.8)  // ankle
  ctx.lineTo(torsoW / 2 + 10 * SCALE, FLOOR_Y)  // foot end
  ctx.stroke()

  // Foot rectangles
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.rect(-torsoW / 2 - 8 * SCALE, FLOOR_Y - 5 * SCALE, 16 * SCALE, 8 * SCALE)
  ctx.rect(torsoW / 2 - 8 * SCALE, FLOOR_Y - 5 * SCALE, 16 * SCALE, 8 * SCALE)
  ctx.fill()

  ctx.restore()
}

// Draw the articulated fighter
// Fighter: the fighter object
// color: the color to use for this fighter (BRUNO orange or VEKTOR teal)
// isBruno: true for BRUNO, false for VEKTOR
// yOffset: optional y-offset to shift the fighter up/down from the floor baseline
function drawFighter(fighter, color, isBruno, yOffset = 0) {
  if (!ctx) return
  const x = Math.round(fighter.x)
  const y = Math.round(fighter.y + yOffset)
  const facing = fighter.facing
  const state = fighter.state

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(facing, 1)

  // Compute pose and joint positions
  const pose = computePose(fighter, fighter.type === 'BRUNO', facing)

  // --- Draw soft ellipse shadow on floor, scales with jump height ---
  const jumpScale = state === 'jump' ? 1.5 : 1.0
  const shadowAlpha = state === 'ko' ? 0.3 : 0.15
  ctx.fillStyle = `rgba(0,0,0,${shadowAlpha})`
  // Shadow is under the fighter's hips, scaled for jump height
  ctx.beginPath()
  ctx.ellipse(pose.hipX, FLOOR_Y - 20, 30 * jumpScale, 6 * jumpScale, 0, 0, Math.PI * 2)
  ctx.fill()

  // --- Draw torso with shaded two-tone coloring ---
  const torsoX = pose.torsoX
  const torsoY = pose.torsoY
  const torsoW = pose.torsoWidth
  const torsoH = pose.torsoHeight

  // Draw torso rectangle with shading
  drawShadedPart(torsoX, torsoY, torsoW, torsoH, color, isBruno, { x: 1, y: 0.5 })

  // --- Draw head ---
  const headX = 0
  const headY = pose.head.y
  const headR = 13 * SCALE

  // Head gradient for shading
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
  ctx.arc(headX + 3 * SCALE, headY - 2 * SCALE, 2 * SCALE, 0, Math.PI * 2)
  ctx.fill()

  // Fighter silhouette marker (headband for BRUNO, visor stripe for VEKTOR)
  if (fighter.type === 'BRUNO') {
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.rect(-14 * SCALE, headY - 24 * SCALE, 28 * SCALE, 5 * SCALE)
    ctx.fill()
  } else {
    // Visor stripe - split color (left half teal, right half slightly different)
    ctx.fillStyle = '#003344'
    ctx.beginPath()
    ctx.rect(-7 * SCALE, headY - 22 * SCALE, 7 * SCALE, 4 * SCALE)
    ctx.fill()
    ctx.fillStyle = '#005566'
    ctx.beginPath()
    ctx.rect(0 * SCALE, headY - 22 * SCALE, 7 * SCALE, 4 * SCALE)
    ctx.fill()
  }

  // --- Draw arms ---
  // Left arm
  drawArmSegment(pose.leftArm.shoulder, pose.leftArm.elbow, pose.leftArm.wrist, pose.leftArm.fist, color, isBruno)
  // Right arm
  drawArmSegment(pose.rightArm.shoulder, pose.rightArm.elbow, pose.rightArm.wrist, pose.rightArm.fist, color, isBruno)

  // --- Draw legs ---
  // Left leg
  drawLegSegment(pose.leftLeg.hip, pose.leftLeg.knee, pose.leftLeg.ankle, pose.leftLeg.foot, color, isBruno)
  // Right leg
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

  // Compute correct y positions so feet stay planted on the floor line
  // The scaled fighter has foot height of 97*SCALE relative to center
  // We need: fighter_y + footRelativeY = FLOOR_Y
  // So: fighter_y = FLOOR_Y - footRelativeY
  const footRelativeY = 97 * SCALE  // scaled foot position relative to center
  const fighter1Y = FLOOR_Y - footRelativeY
  const fighter2Y = FLOOR_Y - footRelativeY

  drawFighter(fighter1, color1, fighter1.type === 'BRUNO', 0)
  drawFighter(fighter2, color2, fighter2.type === 'BRUNO', 0)
  drawSparks(sparkParticles)
  drawHUD(fighter1, fighter2, roundTime, displayState, wins)
}