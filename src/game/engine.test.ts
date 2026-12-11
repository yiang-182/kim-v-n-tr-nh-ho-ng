import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, TOTAL_PLAYER_SLOTS } from './missions.ts';
import {
  assignMissionToPlayer,
  checkCheatAttempt,
  checkPlayerEligibility,
  createInitialGameState,
  getMissionProgressList,
  getRemainingSlotPool,
  recordCheatViolation,
} from './engine.ts';
import { resolveCandidatePool } from '../../server/secretRules.ts';

test('total available mission slots across all 8 tasks equals exactly 10 players and all deadlines are defined', () => {
  const totalSlots = MISSIONS.reduce((sum, m) => sum + m.slots, 0);
  assert.equal(totalSlots, TOTAL_PLAYER_SLOTS);
  assert.equal(totalSlots, 10);

  for (const mission of MISSIONS) {
    assert.ok(mission.deadline.length > 5);
    assert.ok(mission.deadlineReason.length > 5);
    assert.equal(mission.deadline.includes('Thứ Sáu'), false);
    assert.equal(mission.deadline.includes('11/12/2026'), false);
  }

  const initial = createInitialGameState();
  assert.equal(getRemainingSlotPool(initial).length, 10);
});

test('blocks empty or too-short player names before spinning', () => {
  const state = createInitialGameState();
  const emptyCheck = checkPlayerEligibility(state, '   ', 'dev-1');
  assert.equal(emptyCheck.allowed, false);
  if (!emptyCheck.allowed) {
    assert.equal(emptyCheck.reason, 'INVALID_NAME');
  }

  const shortCheck = checkPlayerEligibility(state, 'A', 'dev-1');
  assert.equal(shortCheck.allowed, false);
});

test('secret rule assigns Nguyễn Thị Kiểu Trang / Kiều Trang to Mission 7 and any Linh to Mission 8 without exposing or breaking remaining slots', () => {
  let state = createInitialGameState();

  // First 8 random players spin; Missions 7 and 8 stay reserved
  for (let i = 0; i < 8; i += 1) {
    const res = assignMissionToPlayer(
      state,
      `Thành viên ${i + 1}`,
      'wheel',
      `dev-other-${i}`,
      () => 0,
      resolveCandidatePool,
    );
    assert.equal(res.ok, true);
    if (!res.ok) return;
    assert.notEqual(res.assignment.missionId, 'powerpoint');
    assert.notEqual(res.assignment.missionId, 'kiem-tra');
    state = res.state;
  }

  // Nguyễn Thị Kiểu Trang gets Mission 7 (powerpoint)
  const trangRes = assignMissionToPlayer(
    state,
    'Nguyễn Thị Kiểu Trang',
    'cards',
    'dev-trang',
    () => 0.5,
    resolveCandidatePool,
  );
  assert.equal(trangRes.ok, true);
  if (!trangRes.ok) return;
  assert.equal(trangRes.assignment.missionId, 'powerpoint');
  state = trangRes.state;

  // Hoàng Linh gets Mission 8 (kiem-tra)
  const linhRes = assignMissionToPlayer(
    state,
    'Hoàng Linh',
    'matrix',
    'dev-linh',
    () => 0.5,
    resolveCandidatePool,
  );
  assert.equal(linhRes.ok, true);
  if (!linhRes.ok) return;
  assert.equal(linhRes.assignment.missionId, 'kiem-tra');
  state = linhRes.state;

  assert.equal(state.assignments.length, 10);
  assert.equal(getRemainingSlotPool(state).length, 0);
});

test('also matches Nguyễn Thị Kiều Trang and arbitrary Linh names regardless of position', () => {
  const initial = createInitialGameState();
  const r1 = assignMissionToPlayer(
    initial,
    'nguyễn thị kiều trang',
    'wheel',
    'd1',
    () => 0,
    resolveCandidatePool,
  );
  assert.equal(r1.ok, true);
  if (r1.ok) assert.equal(r1.assignment.missionId, 'powerpoint');

  const r2 = assignMissionToPlayer(
    initial,
    'Trần Khánh Linh',
    'wheel',
    'd2',
    () => 0,
    resolveCandidatePool,
  );
  assert.equal(r2.ok, true);
  if (r2.ok) assert.equal(r2.assignment.missionId, 'kiem-tra');
});

test('detects replay cheat by same name or same device, logs violation to board, and bans permanently', () => {
  let state = createInitialGameState();
  const first = assignMissionToPlayer(
    state,
    'Minh Anh',
    'wheel',
    'device-abc',
    () => 0,
    resolveCandidatePool,
  );
  assert.equal(first.ok, true);
  if (!first.ok) return;
  state = first.state;

  // Same name on a different device
  const cheatSameName = checkCheatAttempt(state, 'minh   anh', 'device-xyz');
  assert.equal(cheatSameName.cheated, true);
  if (cheatSameName.cheated) {
    assert.equal(cheatSameName.reasonCode, 'CHEAT_BANNED');
    state = recordCheatViolation(
      state,
      'minh anh',
      'device-xyz',
      cheatSameName.violationReason,
    );
  }

  assert.equal(state.violations.length, 1);
  assert.ok(state.bannedNames.includes('minh anh'));
  assert.ok(state.bannedDevices.includes('device-xyz'));

  // Different name on the already-used device
  const cheatSameDevice = checkCheatAttempt(state, 'Bạn Khác', 'device-abc');
  assert.equal(cheatSameDevice.cheated, true);
  if (cheatSameDevice.cheated) {
    state = recordCheatViolation(
      state,
      'Bạn Khác',
      'device-abc',
      cheatSameDevice.violationReason,
    );
  }
  assert.equal(state.violations.length, 2);
  assert.ok(state.bannedDevices.includes('device-abc'));
  assert.ok(state.bannedNames.includes('ban khac'));

  // Subsequent attempt on banned device/name stays banned
  const retry = assignMissionToPlayer(
    state,
    'Bạn Khác',
    'cards',
    'device-abc',
  );
  assert.equal(retry.ok, false);
  if (!retry.ok) {
    assert.equal(retry.error.reason, 'CHEAT_BANNED');
  }
});

test('10 unique non-reserved players still fill all 10 slots cleanly without deadlock', () => {
  let state = createInitialGameState();
  const modes = ['wheel', 'cards', 'boxes', 'capsule', 'matrix'] as const;

  for (let i = 0; i < 10; i += 1) {
    const res = assignMissionToPlayer(
      state,
      `Người chơi ${i + 1}`,
      modes[i % modes.length],
      `dev-${i + 1}`,
      () => 0,
      resolveCandidatePool,
    );
    assert.equal(res.ok, true);
    if (!res.ok) return;
    state = res.state;
  }

  assert.equal(state.assignments.length, 10);
  assert.equal(getRemainingSlotPool(state).length, 0);

  const progress = getMissionProgressList(state);
  for (const item of progress) {
    assert.equal(item.assignedPlayers.length, item.mission.slots);
    assert.equal(item.remainingSlots, 0);
    assert.equal(item.isExhausted, true);
  }
});
