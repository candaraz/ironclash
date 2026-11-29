export const STAGE_W = 1280
export const STAGE_H = 720
export const FLOOR_Y = 620
export const GRAVITY = 2400
export const ROUND_SECONDS = 60
export const MAX_HEALTH = 100
export const WINS_NEEDED = 2

// --- Dash: double-tap a direction ---
export const DASH_DISTANCE = 260      // px covered by a dash
export const DASH_TIME = 0.16         // seconds the dash lasts
export const DASH_SPEED = DASH_DISTANCE / DASH_TIME
export const DASH_COOLDOWN = 0.45     // seconds before the next dash
export const DASH_TAP_WINDOW = 250    // ms between the two taps

// --- Special meter ---
export const METER_MAX = 100
export const SPECIAL_COST = 50        // meter spent per projectile
export const METER_ON_LAND_LIGHT = 8
export const METER_ON_LAND_HEAVY = 12
export const METER_ON_TAKE = 5

// --- Projectile ---
export const FIREBALL_SPEED = 520     // px per second
export const FIREBALL_DAMAGE = 12
export const FIREBALL_CHIP = 3        // damage when the orb is blocked

// --- Round presentation ---
export const ROUND_BANNER_TIME = 0.7  // seconds each for "ROUND N" and "FIGHT!"
export const KO_SLOWMO_TIME = 0.8     // seconds of slow motion after a KO
export const KO_SLOWMO_SCALE = 0.25
export const ROUND_END_PAUSE = 1800   // ms pause before the next round
export const SHAKE_HEAVY = { strength: 4, time: 0.12 }
export const SHAKE_KO = { strength: 8, time: 0.3 }
