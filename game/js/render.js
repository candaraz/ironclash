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
  pillar: '#5a4a3a',      // stone pillars
  banner: '#8b5a2b',      // hanging banner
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

// Draw the dusk arena stage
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
  const bannerSway = (Math.sin(Date.now() / 200) * 0.5) + 0.5 // 0 to 1

  // Left pillar
  ctxLocal.fillStyle = COLORS.pillar
  ctxLocal.fillRect(280, 0, 40, FLOOR_Y)

  // Right pillar
  ctxLocal.fillRect(STAGE_W - 320, 0, 40, FLOOR_Y)

  // Banner between pillars - sways slightly
  const bannerY = FLOOR_Y - 80 - (Math.random() * 20)
  const bannerStartX = 320
  const bannerEndX = STAGE_W - 320
  const bannerHeight = 20 + (Math.random() * 10)
  const bannerWidth = bannerEndX - bannerStartX
  ctxLocal.fillStyle = COLORS.banner
  ctxLocal.fillRect(bannerStartX, bannerY - (bannerHeight * bannerSway), bannerWidth, bannerHeight)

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

  // --- Warm torch glow pools at both edges ---
  // Left torch glow
  ctxLocal.fillStyle = 'rgba(255, 107, 0, 0.4)'
  ctxLocal.beginPath()
  ctxLocal.arc(80, FLOOR_Y - 20, 60, 0, Math.PI * 2)
  ctxLocal.fill()

  // Right torch glow
  ctxLocal.fillStyle = 'rgba(255, 107, 0, 0.3)'
  ctxLocal.beginPath()
  ctxLocal.arc(STAGE_W - 80, FLOOR_Y - 20, 60, 0, Math.PI * 2)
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

  // Fighter-specific segment lengths
  const legSegments = isBruno
    ? { thigh: 20, shin: 20, foot: 15 }    // BRUNO: short thick legs
    : { thigh: 28, shin: 28, foot: 20 }    // VEKTOR: long legs

  const armSegments = isBruno
    ? { upperarm: 18, forearm: 18, fist: 10 }   // BRUNO: thick arms
    : { upperarm: 26, forearm: 26, fist: 14 }    // VEKTOR: long arms

  // Hip and shoulder anchor points relative to fighter center (before scale)
  const hipY = 52
  const shoulderY = hipY - (isBruno ? 84 : 96) // torso height
  const torsoWidth = isBruno ? 64 : 44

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
  let head = { x: 0, y: shoulderY - 14 }

  // --- Determine which arm/leg is "lead" based on facing ---
  // If facing right (1), left arm/leg is "lead"; if facing left (-1), right arm/leg is "lead"
  const leadArmIdx = facing === 1 ? 0 : 1 // 0=left, 1=right
  const trailArmIdx = 1 - leadArmIdx
  const leadLegIdx = facing === 1 ? 0 : 1
  const trailLegIdx = 1 - leadLegIdx

  // --- Compute pose based on state ---
  if (state === 'ko') {
    // KO: lying flat on ground, limbs sprawled
    // Body is horizontal, limbs extended
    head = { x: 0, y: 80 } // far from camera, lying down
    // All limbs extended away from body center
    const sprawlOffset = 30
    leftArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: -sprawlOffset, y: -10 },
      wrist: { x: -sprawlOffset - 20, y: 10 },
      fist: { x: -sprawlOffset - 30, y: 0 }
    }
    rightArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: sprawlOffset, y: -10 },
      wrist: { x: sprawlOffset + 20, y: 10 },
      fist: { x: sprawlOffset + 30, y: 0 }
    }
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: -sprawlOffset, y: hipY + 20 },
      ankle: { x: -sprawlOffset - 15, y: hipY + 50 },
      foot: { x: -sprawlOffset - 25, y: hipY + 60 }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: sprawlOffset, y: hipY + 20 },
      ankle: { x: sprawlOffset + 15, y: hipY + 50 },
      foot: { x: sprawlOffset + 25, y: hipY + 60 }
    }
  } else if (state === 'hurt') {
    // Hurt: head and torso recoil back
    head = { x: -8, y: shoulderY - 20 } // recoil back/up
    // Slight curl - arms pull in, legs tense
    leftArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: -10, y: shoulderY + 10 },
      wrist: { x: -20, y: shoulderY + 30 },
      fist: { x: -25, y: shoulderY + 40 }
    }
    rightArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: 10, y: shoulderY + 10 },
      wrist: { x: 20, y: shoulderY + 30 },
      fist: { x: 25, y: shoulderY + 40 }
    }
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: -8, y: hipY + 10 },
      ankle: { x: -15, y: hipY + 30 },
      foot: { x: -20, y: hipY + 40 }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: 8, y: hipY + 10 },
      ankle: { x: 15, y: hipY + 30 },
      foot: { x: 20, y: hipY + 40 }
    }
  } else if (state === 'jump') {
    // Jumping: legs tucked
    head = { x: 0, y: shoulderY - 14 }
    // Legs tucked toward center
    const tuck = 25
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: -tuck, y: hipY + 10 },
      ankle: { x: -tuck, y: hipY - 10 },
      foot: { x: -tuck - 5, y: hipY - 25 }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: tuck, y: hipY + 10 },
      ankle: { x: tuck, y: hipY - 10 },
      foot: { x: tuck + 5, y: hipY - 25 }
    }
    // Arms: guard position, slightly pulled back
    leftArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: -12, y: shoulderY + 20 },
      wrist: { x: -20, y: shoulderY + 35 },
      fist: { x: -25, y: shoulderY + 40 }
    }
    rightArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: 12, y: shoulderY + 20 },
      wrist: { x: 20, y: shoulderY + 35 },
      fist: { x: 25, y: shoulderY + 40 }
    }
  } else if (state === 'attack_light') {
    // Light attack: fast straight jab with lead arm toward opponent
    head = { x: 0, y: shoulderY - 14 }
    // All limbs start neutral, then lead arm extends
    // Set all to neutral first, then extend lead arm
    const jabReach = 90 // how far the jab extends
    // Determine which arm is lead
    const leadArm = leadArmIdx === 0 ? leftArm : rightArm
    const trailArm = leadArmIdx === 1 ? leftArm : rightArm

    // Neutral trail arm (guard)
    trailArm.shoulder = { ...base.shoulder }
    trailArm.elbow = { x: (leadArmIdx === 0 ? -12 : 12), y: shoulderY + 20 }
    trailArm.wrist = { x: (leadArmIdx === 0 ? -20 : 20), y: shoulderY + 35 }
    trailArm.fist = { x: (leadArmIdx === 0 ? -25 : 25), y: shoulderY + 40 }

    // Lead arm extends straight toward opponent (forward direction)
    leadArm.shoulder = { ...base.shoulder }
    const jabX = facing === 1 ? jabReach : -jabReach
    leadArm.elbow = { x: jabX, y: shoulderY + 20 }
    leadArm.wrist = { x: jabX + (facing * 8), y: shoulderY + 20 } // straight line
    leadArm.fist = { x: jabX + (facing * 16), y: shoulderY + 20 }
    // Other arm stays neutral
    const otherArm = leadArmIdx === 0 ? rightArm : leftArm
    otherArm.shoulder = { ...base.shoulder }
    otherArm.elbow = { x: (facing === 1 ? -12 : 12), y: shoulderY + 20 }
    otherArm.wrist = { x: (facing === 1 ? -20 : 20), y: shoulderY + 35 }
    otherArm.fist = { x: (facing === 1 ? -25 : 25), y: shoulderY + 40 }
    // Legs: wide stance, grounded
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? -12 : 12, y: hipY + 10 },
      ankle: { x: facing === 1 ? -20 : -20, y: hipY + 30 },
      foot: { x: facing === 1 ? -25 : -25, y: hipY + 45 }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? 12 : -12, y: hipY + 10 },
      ankle: { x: facing === 1 ? 20 : -20, y: hipY + 30 },
      foot: { x: facing === 1 ? 25 : -25, y: hipY + 45 }
    }
  } else if (state === 'attack_heavy') {
    // Heavy attack: big committed swing, rear arm sweeps across with torso twisting
    head = { x: 0, y: shoulderY - 14 }
    const swingAngle = Math.PI / 4 // 45 degree swing arc
    const swingRadius = 80

    // Determine rear arm (opposite of lead)
    const rearArm = leadArmIdx === 0 ? rightArm : leftArm
    const frontArm = leadArmIdx === 0 ? leftArm : rightArm

    // Front arm stays in guard position
    frontArm.shoulder = { ...base.shoulder }
    frontArm.elbow = { x: (facing === 1 ? -10 : 10), y: shoulderY + 20 }
    frontArm.wrist = { x: (facing === 1 ? -20 : 20), y: shoulderY + 35 }
    frontArm.fist = { x: (facing === 1 ? -25 : 25), y: shoulderY + 40 }

    // Rear arm swings in an arc across the body
    rearArm.shoulder = { ...base.shoulder }
    // Swing angle depends on facing - one direction is clockwise, other is counter
    const swingDirection = facing === 1 ? 1 : -1
    const elbowAngle = swingDirection * swingAngle
    // Elbow position via rotation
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
    otherArm.elbow = { x: (facing === 1 ? -10 : 10), y: shoulderY + 20 }
    otherArm.wrist = { x: (facing === 1 ? -20 : 20), y: shoulderY + 35 }
    otherArm.fist = { x: (facing === 1 ? -25 : 25), y: shoulderY + 40 }

    // Legs: wide stance, grounded through the attack
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? -15 : 15, y: hipY + 10 },
      ankle: { x: facing === 1 ? -25 : -25, y: hipY + 30 },
      foot: { x: facing === 1 ? -30 : -30, y: hipY + 50 }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? 15 : -15, y: hipY + 10 },
      ankle: { x: facing === 1 ? 25 : -25, y: hipY + 30 },
      foot: { x: facing === 1 ? 30 : -30, y: hipY + 50 }
    }
  } else if (state === 'block') {
    // Blocking: both forearms raised crossed in front
    head = { x: 0, y: shoulderY - 14 }
    // Both arms come up in a blocking guard
    const blockDist = 25 // how far in front of torso
    const blockHeight = 50 // how high the blocks go

    // Left forearm: goes up and slightly right (in front of torso)
    leftArm.shoulder = { ...base.shoulder }
    leftArm.elbow = { x: -8, y: shoulderY + 10 }
    leftArm.wrist = { x: -8 + facing * 15, y: shoulderY - blockHeight + 10 }
    leftArm.fist = { x: -15 + facing * 20, y: shoulderY - blockHeight + 25 }

    // Right forearm: crosses over in front
    rightArm.shoulder = { ...base.shoulder }
    rightArm.elbow = { x: 8 + facing * 5, y: shoulderY + 5 }
    rightArm.wrist = { x: 8 + facing * 5 + facing * 15, y: shoulderY - blockHeight + 5 }
    rightArm.fist = { x: 15 + facing * 20, y: shoulderY - blockHeight + 15 }

    // Legs: wide, grounded stance
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? -10 : 10, y: hipY + 10 },
      ankle: { x: facing === 1 ? -20 : -20, y: hipY + 30 },
      foot: { x: facing === 1 ? -25 : -25, y: hipY + 45 }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: facing === 1 ? 10 : -10, y: hipY + 10 },
      ankle: { x: facing === 1 ? 20 : -20, y: hipY + 30 },
      foot: { x: facing === 1 ? 25 : -25, y: hipY + 45 }
    }
  } else if (state === 'walk') {
    // Walking: legs alternate steps, arms swing slightly
    // Animation progress based on time/position - we'll compute based on x position
    const walkProgress = (fighter.x % 100) / 100 // 0 to 1 per step
    const swing = Math.sin(walkProgress * Math.PI * 2) * 0.3 // arm swing amplitude

    head = { x: 0, y: shoulderY - 14 }

    // Legs: alternate steps - compute based on progress
    if (walkProgress < 0.5) {
      // Left leg stepping forward
      leftLeg = {
        hip: { ...base.hip },
        knee: { x: -20, y: hipY + 10 },
        ankle: { x: -30, y: hipY + 30 },
        foot: { x: -35, y: hipY + 50 }
      }
      rightLeg = {
        hip: { ...base.hip },
        knee: { x: 10, y: hipY + 30 }, // raised/back
        ankle: { x: 5, y: hipY + 50 },
        foot: { x: 0, y: hipY + 65 }
      }
    } else {
      // Right leg stepping forward
      leftLeg = {
        hip: { ...base.hip },
        knee: { x: 10, y: hipY + 30 },
        ankle: { x: 5, y: hipY + 50 },
        foot: { x: 0, y: hipY + 65 }
      }
      rightLeg = {
        hip: { ...base.hip },
        knee: { x: -20, y: hipY + 10 },
        ankle: { x: -30, y: hipY + 30 },
        foot: { x: -35, y: hipY + 50 }
      }
    }
    // Arms swing opposite to legs
    const armSwing = facing === 1 ? -swing : swing
    leftArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: -12, y: shoulderY + 20 + (facing === 1 ? swing : -swing) },
      wrist: { x: -20, y: shoulderY + 35 + (facing === 1 ? swing : -swing) },
      fist: { x: -25, y: shoulderY + 40 + (facing === 1 ? swing : -swing) }
    }
    rightArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: 12, y: shoulderY + 20 - (facing === 1 ? swing : -swing) },
      wrist: { x: 20, y: shoulderY + 35 - (facing === 1 ? swing : -swing) },
      fist: { x: 25, y: shoulderY + 40 - (facing === 1 ? swing : -swing) }
    }
  } else {
    // Idle (default): gentle breathing bob, guard fists up
    // For now, just use neutral pose - breathing bob can be added via y-offset in render()
    head = { x: 0, y: shoulderY - 14 }

    // Neutral guard arms (hands at chin level, protecting face)
    leftArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: -8, y: shoulderY + 12 },
      wrist: { x: -15, y: shoulderY + 30 },
      fist: { x: -20, y: shoulderY + 38 }
    }
    rightArm = {
      shoulder: { ...base.shoulder },
      elbow: { x: 8, y: shoulderY + 12 },
      wrist: { x: 15, y: shoulderY + 30 },
      fist: { x: 20, y: shoulderY + 38 }
    }

    // Neutral standing legs
    leftLeg = {
      hip: { ...base.hip },
      knee: { x: -8, y: hipY + 10 },
      ankle: { x: -12, y: hipY + 30 },
      foot: { x: -15, y: hipY + 45 }
    }
    rightLeg = {
      hip: { ...base.hip },
      knee: { x: 8, y: hipY + 10 },
      ankle: { x: 12, y: hipY + 30 },
      foot: { x: 15, y: hipY + 45 }
    }
  }

  // Add gentle breathing bob to head y-position for idle/walk states
  // This is a simple oscillation; in a real game it would use delta time
  if (state !== 'ko' && state !== 'hurt' && state !== 'jump' && state !== 'attack_light' && state !== 'attack_heavy' && state !== 'block' && state !== 'walk') {
    // Idle breathing - small oscillation
    const breathingOffset = Math.sin(Date.now() / 200) * 2
    head.y = shoulderY - 14 + breathingOffset
  }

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
    torsoHeight: isBruno ? 84 : 96,
    // Hip position for shadow
    hipX: 0,
    hipY: hipY,
    // Which arm/leg is lead
    leadArmIdx,
    trailArmIdx,
    leadLegIdx,
    trailLegIdx
  }
}

// Draw a shaded body part with darker side and light rim edge
function drawShadedPart(x, y, width, height, color, isBruno, lightDir) {
  ctx.fillStyle = color

  // Compute shading based on light direction and part orientation
  // Simple approach: darker on the side opposite light, rim on light side
  const shadeFactor = lightDir.x > 0 ? -0.3 : 0.3 // simple shading factor

  // Draw main part with two-tone coloring for 3D effect
  // Top/left side (lit) gets lighter, bottom/right side (shaded) gets darker
  const litColor = {
    r: parseInt(color.slice(1, 3), 16),
    g: parseInt(color.slice(3, 5), 16),
    b: parseInt(color.slice(5, 7), 16)
  }

  // Compute shaded version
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

// Draw the articulated fighter
function drawFighter(fighter, color, isBruno) {
  if (!ctx) return
  const x = Math.round(fighter.x)
  const y = Math.round(fighter.y)
  const facing = fighter.facing
  const state = fighter.state

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(facing, 1)

  // Compute pose and joint positions
  const pose = computePose(fighter, isBruno, facing)

  // --- Draw soft ellipse shadow on floor, scales with jump height ---
  const jumpScale = state === 'jump' ? 1.5 : 1.0
  const shadowAlpha = state === 'ko' ? 0.3 : 0.15
  ctx.fillStyle = `rgba(0,0,0,${shadowAlpha})`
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
  const headR = 13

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
  ctx.arc(headX + 3, headY - 2, 2, 0, Math.PI * 2)
  ctx.fill()

  // Fighter silhouette marker (headband for BRUNO, visor stripe for VEKTOR)
  if (isBruno) {
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.rect(-14, headY - 24, 28, 5)
    ctx.fill()
  } else {
    // Visor stripe - split color (left half teal, right half slightly different)
    ctx.fillStyle = '#003344'
    ctx.beginPath()
    ctx.rect(-7, headY - 22, 7, 4)
    ctx.fill()
    ctx.fillStyle = '#005566'
    ctx.beginPath()
    ctx.rect(0, headY - 22, 7, 4)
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

// Draw a single arm segment (upper arm -> forearm -> fist)
function drawArmSegment(shoulder, elbow, wrist, fist, color, isBruno) {
  const armSegments = isBruno
    ? { upperarm: 18, forearm: 18, fist: 10 }
    : { upperarm: 26, forearm: 26, fist: 14 }

  const colorObj = {
    r: parseInt(color.slice(1, 3), 16),
    g: parseInt(color.slice(3, 5), 16),
    b: parseInt(color.slice(5, 7), 16)
  }

  // Upper arm (shoulder to elbow) - draw as filled triangle/rectangle path
  ctx.strokeStyle = color
  ctx.lineWidth = isBruno ? 5 : 4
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
  ctx.arc(wrist.x, wrist.y, isBruno ? 8 : 6, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()

  // Add knuckle detail - small dots along the arm
  ctx.strokeStyle = parseInt(color.slice(1, 3), 16) < 0x30 ? '#ffffff' : '#000000'
  ctx.lineWidth = 2
  // Simple representation: just draw the arm path with weight
}

// Draw a single leg segment (thigh -> shin -> foot)
function drawLegSegment(hip, knee, ankle, foot, color, isBruno) {
  const legSegments = isBruno
    ? { thigh: 20, shin: 20, foot: 15 }
    : { thigh: 28, shin: 28, foot: 20 }

  ctx.strokeStyle = color
  ctx.lineWidth = isBruno ? 5 : 4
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
  ctx.rect(ankle.x - (isBruno ? 8 : 6), ankle.y - 5, isBruno ? 16 : 12, 8)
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
    ctx.lineWidth = 2
    ctx.lineCap = 'round'

    for (let i = 0; i < numStreaks; i++) {
      const angle = (i / numStreaks) * Math.PI * 2
      const length = spark.size * (0.5 + Math.random() * 0.5)
      ctx.beginPath()
      ctx.moveTo(spark.x, spark.y)
      ctx.lineTo(spark.x + Math.cos(angle) * length, spark.y + Math.sin(angle) * length)
      ctx.stroke()
    }

    // Add a few more random streaks for burst effect
    const extraStreaks = 4
    for (let i = 0; i < extraStreaks; i++) {
      const extraAngle = Math.random() * Math.PI * 2
      const extraLength = spark.size * (0.3 + Math.random() * 0.4)
      ctx.beginPath()
      ctx.moveTo(spark.x, spark.y)
      ctx.lineTo(spark.x + Math.cos(extraAngle) * extraLength, spark.y + Math.sin(extraAngle) * extraLength)
      ctx.stroke()
    }

    // Small ring around the hit point
    ctx.beginPath()
    ctx.strokeStyle = COLORS.spark
    ctx.lineWidth = 1
    ctx.globalAlpha = Math.max(0.1, spark.life / spark.maxLife) * 0.6
    ctx.arc(spark.x, spark.y, spark.size * 0.7, 0, Math.PI * 2)
    ctx.stroke()

    ctx.restore()
  })
}

// Draw HUD: health bars with angled ends, names, portrait chips, round-win pips, timer disc
function drawHUD(fighter1, fighter2, roundTime, displayState, wins) {
  if (!ctx) return

  const barHeight = 30
  const barWidth = 180
  const barY = 30

  // --- Health bars with angled ends ---
  // Player 1 health bar (BRUNO on left)
  ctx.fillStyle = COLORS.healthBarBack
  ctx.fillRect(25, barY - 5, barWidth, barHeight + 10) // full background with padding

  // Player 1 health fill with angled end
  const p1HealthPercent = Math.max(0, Math.min(1, fighter1.health / fighter1.maxHealth))
  const p1HealthWidth = barWidth * p1HealthPercent

  // Gradient for health bar fill
  const p1Gradient = ctx.createLinearGradient(25, barY - 5, 25 + p1HealthWidth, barY - 5)
  if (fighter1.type === 'BRUNO') {
    p1Gradient.addColorStop(0, '#ff8c40')
    p1Gradient.addColorStop(1, '#ff4400')
  } else {
    p1Gradient.addColorStop(0, '#3fd6f0')
    p1Gradient.addColorStop(1, '#35e0d0')
  }
  ctx.fillStyle = p1Gradient
  // Draw with angled end - wider at base, pointed at tip
  if (p1HealthWidth > 0) {
    // Draw the main filled area
    ctx.fillRect(25, barY - 5, p1HealthWidth, barHeight + 10)
    // Add angle marker at the right end of the fill
    const angleTipX = 25 + p1HealthWidth
    const angleDepth = 8
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(angleTipX, barY - 5)
    ctx.lineTo(angleTipX - angleDepth, barY - 5 + angleDepth)
    ctx.lineTo(angleTipX - angleDepth, barY - 5 - angleDepth)
    ctx.closePath()
    ctx.stroke()
  }

  // Player 1 name
  ctx.fillStyle = COLORS.text
  ctx.font = 'bold 15px sans-serif'
  ctx.fillText('BRUNO', 25, barY - 8)

  // Player 1 portrait chip (small square above name or between name and bar)
  const chipSize = 12
  ctx.fillStyle = fighter1.type === 'BRUNO' ? '#d16b00' : '#0d98b6'
  ctx.fillRect(25 + 6, barY - barHeight - 8, chipSize, chipSize)
  ctx.strokeStyle = COLORS.text
  ctx.lineWidth = 1
  ctx.strokeRect(25 + 6, barY - barHeight - 8, chipSize, chipSize)

  // Player 2 health bar (VEKTOR on right)
  ctx.fillStyle = COLORS.healthBarBack
  ctx.fillRect(STAGE_W - 25 - barWidth, barY - 5, barWidth, barHeight + 10)

  // Player 2 health fill with angled end
  const p2HealthPercent = Math.max(0, Math.min(1, fighter2.health / fighter2.maxHealth))
  const p2HealthWidth = barWidth * p2HealthPercent

  // Gradient for health bar fill
  const p2Gradient = ctx.createLinearGradient(STAGE_W - 25 - barWidth, barY - 5, STAGE_W - 25 - barWidth + p2HealthWidth, barY - 5)
  if (fighter2.type === 'BRUNO') {
    p2Gradient.addColorStop(0, '#ff8c40')
    p2Gradient.addColorStop(1, '#ff4400')
  } else {
    p2Gradient.addColorStop(0, '#3fd6f0')
    p2Gradient.addColorStop(1, '#35e0d0')
  }
  ctx.fillStyle = p2Gradient
  if (p2HealthWidth > 0) {
    ctx.fillRect(STAGE_W - 25 - barWidth, barY - 5, p2HealthWidth, barHeight + 10)
    // Add angle marker at the left end of the fill (for P2, it's the left side)
    const angleTipX = STAGE_W - 25 - barWidth + p2HealthWidth
    const angleDepth = 8
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(angleTipX, barY - 5)
    ctx.lineTo(angleTipX + angleDepth, barY - 5 + angleDepth)
    ctx.lineTo(angleTipX + angleDepth, barY - 5 - angleDepth)
    ctx.closePath()
    ctx.stroke()
  }

  // Player 2 name
  const nameWidth = ctx.measureText('VEKTOR').width
  ctx.fillText('VEKTOR', STAGE_W - 25 - barWidth + barWidth - nameWidth, barY - 8)

  // Player 2 portrait chip
  ctx.fillStyle = fighter2.type === 'BRUNO' ? '#d16b00' : '#0d98b6'
  ctx.fillRect(STAGE_W - 25 - barWidth + 6, barY - barHeight - 8, chipSize, chipSize)

  // --- Lost portion flashes white then drains ---
  // Simple implementation: if health is decreasing, show a subtle white flash on the drained portion
  // We use roundTime to create a pulsating effect on the empty portion
  const drainFlashPhase = Math.floor(roundTime / 200) % 2 // pulsates every 200ms
  if (drainFlashPhase === 1) {
    // Flash the empty portion white briefly
    // P1 empty portion flash
    if (p1HealthPercent < 1) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)'
      ctx.fillRect(25 + p1HealthWidth, barY - 5, barWidth - p1HealthWidth, barHeight + 10)
    }
    // P2 empty portion flash
    if (p2HealthPercent < 1) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)'
      ctx.fillRect(STAGE_W - 25 - barWidth, barY - 5, p2HealthWidth > 0 ? p2HealthWidth : barWidth, barHeight + 10)
    }
  }

  // --- Round-win pips under each bar ---
  ctx.fillStyle = fighter1.type === 'BRUNO' ? '#d16b00' : '#0d98b6'
  for (let i = 0; i < wins.p1; i++) {
    ctx.beginPath()
    ctx.arc(35 + i * 18, barY + barHeight / 2 + 15, 6, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = fighter2.type === 'BRUNO' ? '#d16b00' : '#0d98b6'
  for (let i = 0; i < wins.p2; i++) {
    ctx.beginPath()
    ctx.arc(STAGE_W - 35 - i * 18, barY + barHeight / 2 + 15, 6, 0, Math.PI * 2)
    ctx.fill()
  }

  // --- Centre timer disc ---
  const minutes = Math.floor(roundTime / 60)
  const seconds = Math.floor(roundTime % 60)
  const timerText = `${minutes}:${seconds.toString().padStart(2, '0')}`

  ctx.fillStyle = COLORS.text
  ctx.font = 'bold 18px sans-serif'
  ctx.textAlign = 'center'

  // Draw timer as a disc: background circle, then text
  const discX = STAGE_W / 2
  const discY = barY + barHeight / 2 + 20
  const discRadius = 22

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
  ctx.fillText(timerText, discX, discY + 5)

  // --- Display-state rendering (title screen, round end, match end) ---
  ctx.textAlign = 'center'

  if (displayState === 'title') {
    // IRONCLASH banner
    ctx.fillStyle = '#d1a24c' // metallic gold
    ctx.font = 'bold 56px sans-serif'
    ctx.fillText('IRONCLASH', STAGE_W / 2, 80)

    // Both fighters large in idle poses facing each other
    // Draw BRUNO facing right (left to right)
    ctx.save()
    ctx.translate(STAGE_W / 4, 180)
    ctx.scale(1, 1) // facing right by default
    drawFighterTitle(fighter1, isBruno = true)
    ctx.restore()

    // Draw VEKTOR facing left (right to left)
    ctx.save()
    ctx.translate(STAGE_W * 3 / 4, 180)
    ctx.scale(-1, 1) // face left
    drawFighterTitle(fighter2, isBruno = false)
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
  const torsoW = isBruno ? 50 : 40
  const torsoH = isBruno ? 70 : 76

  // Torso
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.rect(-torsoW / 2, 20, torsoW, torsoH)
  ctx.fill()

  // Head
  ctx.beginPath()
  ctx.arc(0, 5, 11, 0, Math.PI * 2)
  ctx.fill()

  // Eye
  ctx.fillStyle = '#000000'
  ctx.beginPath()
  ctx.arc(2, 5, 3, 0, Math.PI * 2)
  ctx.fill()

  // Simple arm indication
  ctx.strokeStyle = color
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(-torsoW / 2 + 5, 35)
  ctx.lineTo(-torsoW / 2 - 10, 50)
  ctx.moveTo(torsoW / 2 - 5, 35)
  ctx.lineTo(torsoW / 2 + 10, 50)
  ctx.stroke()

  ctx.restore()
}

// Main render function - called each frame
export function render(fighter1, fighter2, roundTime, displayState, sparkParticles = [], wins = { p1: 0, p2: 0 }) {
  if (!ctx) return

  // Get fighter colors based on type
  const color1 = fighter1.type === 'BRUNO' ? COLORS.brunoBase : COLORS.vecterBase
  const color2 = fighter2.type === 'BRUNO' ? COLORS.brunoBase : COLORS.vecterBase

  drawStage()
  drawFighter(fighter1, color1, fighter1.type === 'BRUNO')
  drawFighter(fighter2, color2, fighter2.type === 'BRUNO')
  drawSparks(sparkParticles)
  drawHUD(fighter1, fighter2, roundTime, displayState, wins)
}