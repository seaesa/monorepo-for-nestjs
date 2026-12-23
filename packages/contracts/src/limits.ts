const FIFTY_MEBIBYTES = 52_428_800;

/**
 * Business limits shared by the API (validation, storage) and the apps (input `maxLength`, copy).
 * Change a value here and every schema and form follows.
 */
export const limits = {
  /** argon2 has no byte limit, but long passwords are a cheap DoS; 72 matches common policy. */
  password: { min: 8, max: 72 },
  userName: { min: 2, max: 80 },
  taskTitle: { max: 200 },
  taskDescription: { max: 2000 },
  search: { max: 100 },
  file: { name: 255, bytes: FIFTY_MEBIBYTES },
  /** Days of history in the task statistics: this week and the one before it. */
  statsDays: 14,
  pageSize: { default: 20, max: 100 },
  pushToken: { max: 4096 },
} as const;

/** Minutes from UTC of the world's westernmost and easternmost time zones. */
export const utcOffsetBounds = { min: -720, max: 840 } as const;

/** WGS84 bounds. */
export const geoBounds = { latitude: 90, longitude: 180 } as const;
