export const INPUT = {
  // Player 1 controls (WASD)
  p1: {
    moveLeft: { key: 'a', pressed: false, justPressed: false, justReleased: false },
    moveRight: { key: 'd', pressed: false, justPressed: false, justReleased: false },
    jump: { key: 'w', pressed: false, justPressed: false, justReleased: false },
    block: { key: 's', pressed: false, justPressed: false, justReleased: false },
    lightAttack: { key: 'f', pressed: false, justPressed: false, justReleased: false },
    heavyAttack: { key: 'g', pressed: false, justPressed: false, justReleased: false },
  },
  // Player 2 controls (arrow keys)
  p2: {
    moveLeft: { key: 'ArrowLeft', pressed: false, justPressed: false, justReleased: false },
    moveRight: { key: 'ArrowRight', pressed: false, justPressed: false, justReleased: false },
    jump: { key: 'ArrowUp', pressed: false, justPressed: false, justReleased: false },
    block: { key: 'ArrowDown', pressed: false, justPressed: false, justReleased: false },
    lightAttack: { key: 'K', pressed: false, justPressed: false, justReleased: false },
    heavyAttack: { key: 'L', pressed: false, justPressed: false, justReleased: false },
  },
}

// Initialize input state each frame
export function initInput() {
  const now = performance.now()
  for (const player of Object.values(INPUT)) {
    for (const key of Object.keys(player)) {
      const k = player[key]
      if (k.pressed && !k.justPressed) k.justPressed = false
      if (!k.pressed && !k.justReleased) k.justReleased = false
    }
  }
  return now
}

// Per-player state extractor
export function getPlayerState(playerIndex) {
  if (playerIndex === 1) return INPUT.p1
  if (playerIndex === 2) return INPUT.p2
  return INPUT.p1
}

// Attach keyboard listeners
export function attachInput() {
  const handleKey = (e, pressed) => {
    const key = e.key
    // Player 1
    if (key === 'a') { INPUT.p1.moveLeft.pressed = pressed; INPUT.p1.moveLeft.justPressed = pressed && !INPUT.p1.moveLeft.pressed }
    if (key === 'd') { INPUT.p1.moveRight.pressed = pressed; INPUT.p1.moveRight.justPressed = pressed && !INPUT.p1.moveRight.pressed }
    if (key === 'w') { INPUT.p1.jump.pressed = pressed; INPUT.p1.jump.justPressed = pressed && !INPUT.p1.jump.pressed }
    if (key === 's') { INPUT.p1.block.pressed = pressed; INPUT.p1.block.justPressed = pressed && !INPUT.p1.block.pressed }
    if (key === 'f') { INPUT.p1.lightAttack.pressed = pressed; INPUT.p1.lightAttack.justPressed = pressed && !INPUT.p1.lightAttack.pressed }
    if (key === 'g') { INPUT.p1.heavyAttack.pressed = pressed; INPUT.p1.heavyAttack.justPressed = pressed && !INPUT.p1.heavyAttack.pressed }
    // Player 2
    if (key === 'ArrowLeft') { INPUT.p2.moveLeft.pressed = pressed; INPUT.p2.moveLeft.justPressed = pressed && !INPUT.p2.moveLeft.pressed }
    if (key === 'ArrowRight') { INPUT.p2.moveRight.pressed = pressed; INPUT.p2.moveRight.justPressed = pressed && !INPUT.p2.moveRight.pressed }
    if (key === 'ArrowUp') { INPUT.p2.jump.pressed = pressed; INPUT.p2.jump.justPressed = pressed && !INPUT.p2.jump.pressed }
    if (key === 'ArrowDown') { INPUT.p2.block.pressed = pressed; INPUT.p2.block.justPressed = pressed && !INPUT.p2.block.pressed }
    if (key === 'K') { INPUT.p2.lightAttack.pressed = pressed; INPUT.p2.lightAttack.justPressed = pressed && !INPUT.p2.lightAttack.pressed }
    if (key === 'L') { INPUT.p2.heavyAttack.pressed = pressed; INPUT.p2.heavyAttack.justPressed = pressed && !INPUT.p2.heavyAttack.pressed }
  }

  window.addEventListener('keydown', (e) => handleKey(e, true))
  window.addEventListener('keyup', (e) => handleKey(e, false))
}