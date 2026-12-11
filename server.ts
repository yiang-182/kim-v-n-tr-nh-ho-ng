import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { SelectionMode } from './src/game/missions.ts';
import {
  assignMissionToPlayer,
  checkCheatAttempt,
  cleanPlayerDisplayName,
  createInitialGameState,
  findAssignmentByDevice,
  isPlayerOrDeviceBanned,
  normalizeGameState,
  recordCheatViolation,
  type GameState,
} from './src/game/engine.ts';
import { resolveCandidatePool } from './server/secretRules.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'game-state.json');
const DEVICE_COOKIE_NAME = 'tc_device_id';

const VALID_MODES = new Set<SelectionMode>([
  'wheel',
  'cards',
  'boxes',
  'capsule',
  'matrix',
]);

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readState(): GameState {
  ensureDataDir();
  if (!fs.existsSync(STATE_FILE)) {
    const initial = createInitialGameState();
    fs.writeFileSync(STATE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STATE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return normalizeGameState(parsed);
  } catch {
    return createInitialGameState();
  }
}

function writeState(state: GameState): void {
  ensureDataDir();
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function resolveEffectiveDeviceId(
  req: express.Request,
  bodyDeviceId?: unknown,
): string {
  const cookies = parseCookies(req.headers.cookie);
  const fromCookie = cookies[DEVICE_COOKIE_NAME];
  const fromHeader =
    typeof req.headers['x-device-id'] === 'string'
      ? req.headers['x-device-id'].trim()
      : '';
  const fromBody = typeof bodyDeviceId === 'string' ? bodyDeviceId.trim() : '';

  const candidate = fromCookie || fromHeader || fromBody;
  if (candidate && /^[a-zA-Z0-9_-]{8,80}$/.test(candidate)) {
    return candidate;
  }
  return `dev_${crypto.randomUUID()}`;
}

function setDeviceCookie(res: express.Response, deviceId: string): void {
  res.setHeader(
    'Set-Cookie',
    `${DEVICE_COOKIE_NAME}=${encodeURIComponent(deviceId)}; Path=/; Max-Age=31536000; SameSite=Lax`,
  );
}

function buildDeviceSession(state: GameState, deviceId: string) {
  const lockedAssignment = findAssignmentByDevice(state, deviceId) ?? null;
  const banned = isPlayerOrDeviceBanned(state, '', deviceId);
  const lastViolation = banned
    ? state.violations.find((v) => v.deviceId === deviceId)
    : undefined;
  return {
    deviceId,
    lockedAssignment,
    banned,
    banReason: lastViolation?.reason,
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json());

  app.get('/api/state', (req, res) => {
    const state = readState();
    const deviceId = resolveEffectiveDeviceId(req);
    setDeviceCookie(res, deviceId);
    res.json({
      ...state,
      deviceSession: buildDeviceSession(state, deviceId),
    });
  });

  app.post('/api/verify-player', (req, res) => {
    const body = req.body as { playerName?: unknown; deviceId?: unknown } | null;
    const playerName =
      typeof body?.playerName === 'string' ? body.playerName : '';
    const cleaned = cleanPlayerDisplayName(playerName);
    const deviceId = resolveEffectiveDeviceId(req, body?.deviceId);
    setDeviceCookie(res, deviceId);

    if (cleaned.length < 2) {
      res.status(400).json({
        ok: false,
        error: {
          reason: 'INVALID_NAME',
          message:
            'Vui lòng nhập họ và tên Người chơi (ít nhất 2 ký tự) trước khi quay nhiệm vụ.',
        },
        state: readState(),
      });
      return;
    }

    const current = readState();
    const cheat = checkCheatAttempt(current, cleaned, deviceId);
    if (cheat.cheated) {
      const nextState = cheat.alreadyRecorded
        ? current
        : recordCheatViolation(current, cleaned, deviceId, cheat.violationReason);
      if (!cheat.alreadyRecorded) {
        writeState(nextState);
      }
      res.status(403).json({
        ok: false,
        banned: true,
        error: {
          reason: cheat.reasonCode,
          message: cheat.message,
        },
        state: nextState,
        deviceSession: buildDeviceSession(nextState, deviceId),
      });
      return;
    }

    if (current.assignments.length >= 10) {
      res.status(400).json({
        ok: false,
        error: {
          reason: 'GAME_FULL',
          message:
            'Toàn bộ 10 suất Người chơi và tất cả nhiệm vụ đã được phân công xong!',
        },
        state: current,
        deviceSession: buildDeviceSession(current, deviceId),
      });
      return;
    }

    res.json({
      ok: true,
      playerName: cleaned,
      deviceId,
      state: current,
      deviceSession: buildDeviceSession(current, deviceId),
    });
  });

  app.post('/api/assign', (req, res) => {
    const body = req.body as {
      playerName?: unknown;
      modeUsed?: unknown;
      deviceId?: unknown;
    } | null;
    const playerName =
      typeof body?.playerName === 'string' ? body.playerName : '';
    const modeRaw =
      typeof body?.modeUsed === 'string' ? body.modeUsed : 'wheel';
    const modeUsed: SelectionMode = VALID_MODES.has(modeRaw as SelectionMode)
      ? (modeRaw as SelectionMode)
      : 'wheel';
    const deviceId = resolveEffectiveDeviceId(req, body?.deviceId);
    setDeviceCookie(res, deviceId);

    const current = readState();
    const cheat = checkCheatAttempt(current, playerName, deviceId);
    if (cheat.cheated) {
      const nextState = cheat.alreadyRecorded
        ? current
        : recordCheatViolation(
            current,
            playerName,
            deviceId,
            cheat.violationReason,
          );
      if (!cheat.alreadyRecorded) {
        writeState(nextState);
      }
      res.status(403).json({
        ok: false,
        banned: true,
        error: {
          reason: cheat.reasonCode,
          message: cheat.message,
        },
        state: nextState,
        deviceSession: buildDeviceSession(nextState, deviceId),
      });
      return;
    }

    const result = assignMissionToPlayer(
      current,
      playerName,
      modeUsed,
      deviceId,
      Math.random,
      resolveCandidatePool,
    );

    if (!result.ok) {
      res.status(400).json({
        ok: false,
        error: result.error,
        state: current,
        deviceSession: buildDeviceSession(current, deviceId),
      });
      return;
    }

    writeState(result.state);
    res.json({
      ok: true,
      state: result.state,
      assignment: result.assignment,
      deviceId,
      deviceSession: buildDeviceSession(result.state, deviceId),
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
