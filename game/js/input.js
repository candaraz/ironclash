import { DASH_TAP_WINDOW } from './config.js'

export const INPUT = {
  // Player 1 controls (WASD)
  p1: {
    moveLeft: { key: 'a', pressed: false, justPressed: false, justReleased: false, doubleTap: false },
    moveRight: { key: 'd', pressed: false, justPressed: false, justReleased: false, doubleTap: false },
    jump: { key: 'w', pressed: false, justPressed: false, justReleased: false },
    block: { key: 's', pressed: false, justPressed: false, justReleased: false },
    lightAttack: { key: 'f', pressed: false, justPressed: false, justReleased: false },
    heavyAttack: { key: 'g', pressed: false, justPressed: false, justReleased: false },
    special: { key: 'h', pressed: false, justPressed: false, justReleased: false },
  },
  // Player 2 controls (arrow keys)
  p2: {
    moveLeft: { key: 'ArrowLeft', pressed: false, justPressed: false, justReleased: false, doubleTap: false },
    moveRight: { key: 'ArrowRight', pressed: false, justPressed: false, justReleased: false, doubleTap: false },
    jump: { key: 'ArrowUp', pressed: false, justPressed: false, justReleased: false },
    block: { key: 'ArrowDown', pressed: false, justPressed: false, justReleased: false },
    lightAttack: { key: 'K', pressed: false, justPressed: false, justReleased: false },
    heavyAttack: { key: 'L', pressed: false, justPressed: false, justReleased: false },
    special: { key: 'j', pressed: false, justPressed: false, justReleased: false },
  },
}

// Time of the last fresh press per direction, used to detect dash double-taps
const lastTap = { p1: { left: 0, right: 0 }, p2: { left: 0, right: 0 } }

// Returns true when this press completes a double tap on that direction.
// The window resets after a successful tap so mashing does not chain dashes.
function noteDirectionPress(player, dir) {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
  const tapped = now - lastTap[player][dir] <= DASH_TAP_WINDOW
  lastTap[player][dir] = tapped ? 0 : now
  return tapped
}

// Initialize input state each frame
export function initInput() {
  for (const player of Object.values(INPUT)) {
    for (const slot of Object.values(player)) {
      slot.justPressed = false
      slot.justReleased = false
      if ('doubleTap' in slot) slot.doubleTap = false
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
    // Direction keys also feed the double-tap dash detector
    const setDir = (player, dir, slot) => {
      set(slot)
      if (slot.justPressed) slot.doubleTap = noteDirectionPress(player, dir)
    }

    if (key === 'a') setDir('p1', 'left', INPUT.p1.moveLeft)
    if (key === 'd') setDir('p1', 'right', INPUT.p1.moveRight)
    if (key === 'w') set(INPUT.p1.jump)
    if (key === 's') set(INPUT.p1.block)
    if (key === 'f') set(INPUT.p1.lightAttack)
    if (key === 'g') set(INPUT.p1.heavyAttack)
    if (key === 'h') set(INPUT.p1.special)
    if (key === 'ArrowLeft') { setDir('p2', 'left', INPUT.p2.moveLeft); e.preventDefault() }
    if (key === 'ArrowRight') { setDir('p2', 'right', INPUT.p2.moveRight); e.preventDefault() }
    if (key === 'ArrowUp') { set(INPUT.p2.jump); e.preventDefault() }
    if (key === 'ArrowDown') { set(INPUT.p2.block); e.preventDefault() }
    if (key === 'k') set(INPUT.p2.lightAttack)
    if (key === 'l') set(INPUT.p2.heavyAttack)
    if (key === 'j') set(INPUT.p2.special)
  }

  window.addEventListener('keydown', (e) => handleKey(e, true))
  window.addEventListener('keyup', (e) => handleKey(e, false))
}
