import {
  MISSIONS,
  MISSION_MAP,
  TOTAL_PLAYER_SLOTS,
  type MissionDefinition,
  type SelectionMode,
} from './missions.ts';

export interface PlayerAssignment {
  id: string;
  playerName: string;
  normalizedName: string;
  missionId: string;
  slotIndex: number; // 1-based slot index within that mission (e.g. 1 or 2)
  modeUsed: SelectionMode;
  deviceId: string;
  assignedAt: string;
}

export interface CheatViolation {
  id: string;
  playerName: string;
  normalizedName: string;
  deviceId: string;
  reason: string;
  attemptedAt: string;
}

export interface GameState {
  assignments: PlayerAssignment[];
  violations: CheatViolation[];
  bannedNames: string[];
  bannedDevices: string[];
  updatedAt: string;
}

export type SpinEligibility =
  | { allowed: true }
  | {
      allowed: false;
      reason: 'INVALID_NAME' | 'GAME_FULL' | 'ALREADY_ASSIGNED' | 'CHEAT_BANNED';
      message: string;
      existingAssignment?: PlayerAssignment;
    };

export type CheatCheckResult =
  | { cheated: false }
  | {
      cheated: true;
      alreadyRecorded: boolean;
      reasonCode: 'CHEAT_BANNED';
      message: string;
      violationReason: string;
    };

export interface MissionProgress {
  mission: MissionDefinition;
  assignedPlayers: PlayerAssignment[];
  remainingSlots: number;
  isExhausted: boolean;
}

export function createInitialGameState(): GameState {
  return {
    assignments: [],
    violations: [],
    bannedNames: [],
    bannedDevices: [],
    updatedAt: new Date().toISOString(),
  };
}

export function normalizePlayerName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi-VN');
}

export function normalizeAsciiVietnamese(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function cleanPlayerDisplayName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function normalizeGameState(raw: Partial<GameState> | null | undefined): GameState {
  return {
    assignments: Array.isArray(raw?.assignments) ? raw.assignments : [],
    violations: Array.isArray(raw?.violations) ? raw.violations : [],
    bannedNames: Array.isArray(raw?.bannedNames) ? raw.bannedNames : [],
    bannedDevices: Array.isArray(raw?.bannedDevices) ? raw.bannedDevices : [],
    updatedAt:
      typeof raw?.updatedAt === 'string'
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

export function getMissionSlotCounts(
  state: GameState,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const m of MISSIONS) {
    counts[m.id] = 0;
  }
  for (const assignment of state.assignments) {
    if (counts[assignment.missionId] !== undefined) {
      counts[assignment.missionId] += 1;
    }
  }
  return counts;
}

export function getRemainingSlotPool(state: GameState): string[] {
  const used = getMissionSlotCounts(state);
  const pool: string[] = [];
  for (const mission of MISSIONS) {
    const remaining = Math.max(0, mission.slots - (used[mission.id] ?? 0));
    for (let i = 0; i < remaining; i += 1) {
      pool.push(mission.id);
    }
  }
  return pool;
}

export function getMissionProgressList(state: GameState): MissionProgress[] {
  return MISSIONS.map((mission) => {
    const assignedPlayers = state.assignments
      .filter((a) => a.missionId === mission.id)
      .sort((a, b) => a.slotIndex - b.slotIndex);
    const remainingSlots = Math.max(0, mission.slots - assignedPlayers.length);
    return {
      mission,
      assignedPlayers,
      remainingSlots,
      isExhausted: remainingSlots === 0,
    };
  });
}

export function findAssignmentByName(
  state: GameState,
  playerName: string,
): PlayerAssignment | undefined {
  const asciiTarget = normalizeAsciiVietnamese(playerName);
  const normalizedTarget = normalizePlayerName(playerName);
  if (!normalizedTarget) return undefined;
  return state.assignments.find(
    (a) =>
      a.normalizedName === normalizedTarget ||
      normalizeAsciiVietnamese(a.playerName) === asciiTarget,
  );
}

export function findAssignmentByDevice(
  state: GameState,
  deviceId: string,
): PlayerAssignment | undefined {
  if (!deviceId) return undefined;
  return state.assignments.find((a) => a.deviceId === deviceId);
}

export function isPlayerOrDeviceBanned(
  state: GameState,
  playerName: string,
  deviceId: string,
): boolean {
  const ascii = normalizeAsciiVietnamese(playerName);
  if (ascii && state.bannedNames.includes(ascii)) {
    return true;
  }
  if (deviceId && state.bannedDevices.includes(deviceId)) {
    return true;
  }
  return false;
}

export function checkCheatAttempt(
  state: GameState,
  playerName: string,
  deviceId: string,
): CheatCheckResult {
  const cleaned = cleanPlayerDisplayName(playerName);
  const ascii = normalizeAsciiVietnamese(cleaned);

  if (isPlayerOrDeviceBanned(state, cleaned, deviceId)) {
    return {
      cheated: true,
      alreadyRecorded: true,
      reasonCode: 'CHEAT_BANNED',
      message:
        'ERROR: Người chơi hoặc thiết bị này đã bị CẤM vĩnh viễn do hành vi gian lận cố tình chơi lại!',
      violationReason: 'Cố tình truy cập lại sau khi đã bị cấm vì gian lận.',
    };
  }

  const deviceAssignment = findAssignmentByDevice(state, deviceId);
  if (deviceAssignment) {
    const attemptTarget = cleaned || deviceAssignment.playerName;
    const isSamePerson =
      ascii && normalizeAsciiVietnamese(deviceAssignment.playerName) === ascii;
    return {
      cheated: true,
      alreadyRecorded: false,
      reasonCode: 'CHEAT_BANNED',
      message: `ERROR: Phát hiện hành vi GIAN LẬN! Thiết bị này đã sử dụng lượt duy nhất cho "${deviceAssignment.playerName}". "${attemptTarget}" đã bị CẤM vĩnh viễn và báo cáo vi phạm lên Bảng Chính.`,
      violationReason: isSamePerson
        ? 'Cố tình quay lại lần 2 trên thiết bị đã sử dụng.'
        : `Dùng lại thiết bị đã thuộc về "${deviceAssignment.playerName}" để mạo danh/quay tiếp.`,
    };
  }

  const existingByName = findAssignmentByName(state, cleaned);
  if (existingByName) {
    const mission = MISSION_MAP[existingByName.missionId];
    return {
      cheated: true,
      alreadyRecorded: false,
      reasonCode: 'CHEAT_BANNED',
      message: `ERROR: Phát hiện hành vi GIAN LẬN! Người chơi "${existingByName.playerName}" đã nhận nhiệm vụ "${mission?.title ?? existingByName.missionId}" trước đó nhưng cố tình tìm cách chơi lại. Đã CẤM vĩnh viễn và ghi nhận vi phạm lên Bảng Chính.`,
      violationReason: `Đã có nhiệm vụ "${mission?.title ?? existingByName.missionId}" nhưng cố tình tìm cách chơi lại.`,
    };
  }

  return { cheated: false };
}

export function recordCheatViolation(
  state: GameState,
  playerName: string,
  deviceId: string,
  reason: string,
): GameState {
  const displayName = cleanPlayerDisplayName(playerName) || 'Không rõ danh tính';
  const ascii = normalizeAsciiVietnamese(displayName);
  const normalized = normalizePlayerName(displayName);

  const nextBannedNames =
    ascii && !state.bannedNames.includes(ascii)
      ? [...state.bannedNames, ascii]
      : state.bannedNames;
  const nextBannedDevices =
    deviceId && !state.bannedDevices.includes(deviceId)
      ? [...state.bannedDevices, deviceId]
      : state.bannedDevices;

  // Also ban the original owner name if a device owner tried to alias under another name
  const deviceOwner = findAssignmentByDevice(state, deviceId);
  const ownerAscii = deviceOwner
    ? normalizeAsciiVietnamese(deviceOwner.playerName)
    : '';
  const finalBannedNames =
    ownerAscii && !nextBannedNames.includes(ownerAscii)
      ? [...nextBannedNames, ownerAscii]
      : nextBannedNames;

  const violation: CheatViolation = {
    id: `ban-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    playerName: displayName,
    normalizedName: normalized,
    deviceId: deviceId || 'unknown-device',
    reason,
    attemptedAt: new Date().toISOString(),
  };

  return {
    ...state,
    violations: [violation, ...state.violations],
    bannedNames: finalBannedNames,
    bannedDevices: nextBannedDevices,
    updatedAt: new Date().toISOString(),
  };
}

export function checkPlayerEligibility(
  state: GameState,
  playerName: string,
  deviceId = '',
): SpinEligibility {
  const cleaned = cleanPlayerDisplayName(playerName);
  if (cleaned.length < 2) {
    return {
      allowed: false,
      reason: 'INVALID_NAME',
      message:
        'Vui lòng nhập đầy đủ tên Người chơi (ít nhất 2 ký tự) trước khi tham gia quay nhiệm vụ.',
    };
  }

  const cheat = checkCheatAttempt(state, cleaned, deviceId);
  if (cheat.cheated) {
    return {
      allowed: false,
      reason: 'CHEAT_BANNED',
      message: cheat.message,
      existingAssignment:
        findAssignmentByDevice(state, deviceId) ??
        findAssignmentByName(state, cleaned),
    };
  }

  const pool = getRemainingSlotPool(state);
  if (pool.length === 0 || state.assignments.length >= TOTAL_PLAYER_SLOTS) {
    return {
      allowed: false,
      reason: 'GAME_FULL',
      message:
        'Toàn bộ 10 suất Người chơi và tất cả nhiệm vụ đã được phân công xong!',
    };
  }

  return { allowed: true };
}

export function assignMissionToPlayer(
  state: GameState,
  playerName: string,
  modeUsed: SelectionMode,
  deviceId = 'default-device',
  rng: () => number = Math.random,
  candidatePoolResolver?: (playerName: string, remainingPool: string[]) => string[],
): {
  ok: true;
  state: GameState;
  assignment: PlayerAssignment;
} | {
  ok: false;
  error: SpinEligibility & { allowed: false };
} {
  const eligibility = checkPlayerEligibility(state, playerName, deviceId);
  if (!eligibility.allowed) {
    return { ok: false, error: eligibility };
  }

  const pool = getRemainingSlotPool(state);
  const candidatePool = candidatePoolResolver
    ? candidatePoolResolver(playerName, pool)
    : pool;
  const activePool = candidatePool.length > 0 ? candidatePool : pool;

  const rawRoll = rng();
  const safeRoll = Math.min(0.999999999, Math.max(0, rawRoll));
  const chosenIndex = Math.floor(safeRoll * activePool.length);
  const chosenMissionId = activePool[chosenIndex];

  const existingForMission = state.assignments.filter(
    (a) => a.missionId === chosenMissionId,
  );
  const slotIndex = existingForMission.length + 1;

  const displayName = cleanPlayerDisplayName(playerName);
  const assignment: PlayerAssignment = {
    id: `${chosenMissionId}-${slotIndex}-${Date.now()}-${Math.floor(rng() * 10000)}`,
    playerName: displayName,
    normalizedName: normalizePlayerName(displayName),
    missionId: chosenMissionId,
    slotIndex,
    modeUsed,
    deviceId: deviceId || `dev-${Date.now()}`,
    assignedAt: new Date().toISOString(),
  };

  const nextState: GameState = {
    ...state,
    assignments: [...state.assignments, assignment],
    updatedAt: new Date().toISOString(),
  };

  return {
    ok: true,
    state: nextState,
    assignment,
  };
}
