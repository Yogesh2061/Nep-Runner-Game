// All gameplay tuning in one place. Distances are in logical pixels unless noted.
export const CONFIG = {
  pxPerMeter: 10,

  // Speed (px/s)
  baseSpeed: 360,
  speedPerMeter: 0.06, // +6 px/s every 100 m
  maxSpeed: 900, // cap within a lap
  lapSpeedBonus: 0.15, // each lap of Nepal is 15% faster
  hardMaxSpeed: 1150,
  boostMaxSpeed: 1400, // a momo rush can't push past this // absolute cap, even after many laps

  // Runner physics
  gravity: 2600,
  jumpVelocity: 900,
  doubleJumpVelocity: 780,
  fastFallVelocity: 1400,
  slideTime: 0.65, // seconds

  // Obstacle spacing (seconds of travel between obstacles)
  firstObstacleDelay: 1.6,
  minGapTime: 0.7,
  extraGapTime: 0.9, // random extra, shrinks as you go further
  minExtraGapTime: 0.35,

  // Regions and UI
  crossfadeMeters: 45,
  bannerTime: 3.6,
  dyingTime: 0.9,
  retryDelay: 0.5,
};
