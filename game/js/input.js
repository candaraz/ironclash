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
  for (const player of Object.values(INPUT)) {
    for (const slot of Object.values(player)) {
      slot.justPressed = false
      slot.justReleased = false
    }
  }
  return performance.now()
}

// Per-player state extractor
export function getPlayerState(playerIndex) {
  if (playerIndex === 1) return INPUT.p1
  if (playerIndex === 2) return INPUT.p2
  return INPUT.p1
}

let inputAttached = false

export function attachInput() {
  if (inputAttached) return
  inputAttached = true

  const handleKey = (e, pressed) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
    const set = (slot) => {
      slot.justPressed = pressed && !slot.pressed && !e.repeat
      slot.justReleased = !pressed && slot.pressed
      slot.pressed = pressed
    }
    if (key === 'a') set(INPUT.p1.moveLeft)
    if (key === 'd') set(INPUT.p1.moveRight)
    if (key === 'w') set(INPUT.p1.jump)
    if (key === 's') set(INPUT.p1.block)
    if (key === 'f') set(INPUT.p1.lightAttack)
    if (key === 'g') set(INPUT.p1.heavyAttack)
    if (key === 'ArrowLeft') { set(INPUT.p2.moveLeft); e.preventDefault() }
    if (key === 'ArrowRight') { set(INPUT.p2.moveRight); e.preventDefault() }
    if (key === 'ArrowUp') { set(INPUT.p2.jump); e.preventDefault() }
    if (key === 'ArrowDown') { set(INPUT.p2.block); e.preventDefault() }
    if (key === 'k') set(INPUT.p2.lightAttack)
    if (key === 'l') set(INPUT.p2.heavyAttack)
  }

  window.addEventListener('keydown', (e) => handleKey(e, true))
  window.addEventListener('keyup', (e) => handleKey(e, false))
}
