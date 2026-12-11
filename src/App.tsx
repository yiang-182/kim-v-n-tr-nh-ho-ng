import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  Pencil,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FINAL_GROUP_DEADLINE,
  MISSION_MAP,
  PENALTY_NOTICE,
  REPORT_TO_LEADER_NOTICE,
  SELECTION_MODES,
  TOPIC_TITLE,
  TOTAL_PLAYER_SLOTS,
  type MissionDefinition,
  type SelectionMode,
} from './game/missions';
import {
  checkPlayerEligibility,
  cleanPlayerDisplayName,
  createInitialGameState,
  findAssignmentByName,
  getRemainingSlotPool,
  normalizeGameState,
  normalizePlayerName,
  type GameState,
  type PlayerAssignment,
} from './game/engine';
import { WheelMode } from './components/modes/WheelMode';
import { CardFlipMode } from './components/modes/CardFlipMode';
import { SealedBoxMode } from './components/modes/SealedBoxMode';
import { CapsuleMode } from './components/modes/CapsuleMode';
import { SlotMatrixMode } from './components/modes/SlotMatrixMode';
import { MainBoard } from './components/MainBoard';
import { ResultModal } from './components/ResultModal';
import { HintModal } from './components/HintModal';
import { LeaderModal } from './components/LeaderModal';
import { LockedMissionCardImage } from './components/LockedMissionCardImage';
import { soundFx } from './utils/sound';

const BG_IMAGE_URL = '/src/assets/images/arena_scifi_bg_1796990743682.jpg';
const PLAYER_STORAGE_KEY = 'trochoi_current_player_name';
const DEVICE_STORAGE_KEY = 'trochoi_device_id';

interface DeviceSessionInfo {
  deviceId: string;
  lockedAssignment: PlayerAssignment | null;
  banned: boolean;
  banReason?: string;
}

interface StateApiResponse extends GameState {
  deviceSession?: DeviceSessionInfo;
}

let inMemoryDeviceId = '';

function getOrCreateDeviceId(): string {
  try {
    const existing = window.localStorage.getItem(DEVICE_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      inMemoryDeviceId = existing;
      return existing;
    }
    if (inMemoryDeviceId && /^[a-zA-Z0-9_-]{8,80}$/.test(inMemoryDeviceId)) {
      return inMemoryDeviceId;
    }
    const generated =
      typeof window.crypto?.randomUUID === 'function'
        ? `dev_${window.crypto.randomUUID()}`
        : `dev_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    inMemoryDeviceId = generated;
    window.localStorage.setItem(DEVICE_STORAGE_KEY, generated);
    return generated;
  } catch {
    if (!inMemoryDeviceId) {
      inMemoryDeviceId = `dev_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }
    return inMemoryDeviceId;
  }
}

async function fetchApiJson<T>(
  url: string,
  init: RequestInit,
  retries = 2,
): Promise<{ status: number; ok: boolean; payload: T | null }> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const res = await fetch(url, {
        cache: 'no-store',
        credentials: 'same-origin',
        ...init,
      });
      if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < retries) {
        await new Promise((r) => window.setTimeout(r, 600));
        continue;
      }
      const rawText = await res.text();
      if (!rawText) {
        return { status: res.status, ok: res.ok, payload: null };
      }
      try {
        const parsed = JSON.parse(rawText) as T;
        return { status: res.status, ok: res.ok, payload: parsed };
      } catch {
        if (attempt < retries) {
          await new Promise((r) => window.setTimeout(r, 600));
          continue;
        }
        return { status: res.status, ok: false, payload: null };
      }
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => window.setTimeout(r, 600));
        continue;
      }
    }
  }
  throw lastError ?? new Error('Network failure');
}

export default function App() {
  const [deviceId, setDeviceId] = useState<string>(() => getOrCreateDeviceId());
  const [gameState, setGameState] = useState<GameState>(createInitialGameState);
  const [loadingState, setLoadingState] = useState(true);
  const [nameInput, setNameInput] = useState('');
  const [confirmedPlayer, setConfirmedPlayer] = useState<string>('');
  const [deviceLockedAssignment, setDeviceLockedAssignment] =
    useState<PlayerAssignment | null>(null);
  const [bannedError, setBannedError] = useState<string>('');
  const [nameError, setNameError] = useState<string>('');
  const [verifyingName, setVerifyingName] = useState(false);
  const [activeMode, setActiveMode] = useState<SelectionMode>('wheel');
  const [muted, setMuted] = useState(false);
  const [isAnimatingDraw, setIsAnimatingDraw] = useState(false);

  const [revealAssignment, setRevealAssignment] =
    useState<PlayerAssignment | null>(null);
  const [hintModalMission, setHintModalMission] =
    useState<MissionDefinition | null>(null);
  const [leaderOpen, setLeaderOpen] = useState(false);
  const [apiError, setApiError] = useState<string>('');

  const applyServerSession = useCallback(
    (session?: DeviceSessionInfo) => {
      if (!session) return;
      if (session.deviceId && session.deviceId !== deviceId) {
        setDeviceId(session.deviceId);
        try {
          window.localStorage.setItem(DEVICE_STORAGE_KEY, session.deviceId);
        } catch {
          // ignore storage quota failures
        }
      }
      if (session.banned) {
        setBannedError(
          session.banReason
            ? `ERROR: Thiết bị / Người chơi đã bị CẤM vĩnh viễn (${session.banReason}). Vi phạm đã được ghi nhận trên Bảng Chính.`
            : 'ERROR: Thiết bị hoặc Người chơi này đã bị CẤM vĩnh viễn do hành vi gian lận cố tình chơi lại!',
        );
      }
      if (session.lockedAssignment) {
        setDeviceLockedAssignment(session.lockedAssignment);
        setConfirmedPlayer(session.lockedAssignment.playerName);
        setNameInput(session.lockedAssignment.playerName);
        try {
          window.localStorage.setItem(
            PLAYER_STORAGE_KEY,
            session.lockedAssignment.playerName,
          );
        } catch {
          // ignore
        }
      }
    },
    [deviceId],
  );

  const fetchState = useCallback(async () => {
    try {
      const currentDevice = getOrCreateDeviceId();
      const { ok, payload } = await fetchApiJson<StateApiResponse>(
        '/api/state',
        {
          headers: {
            'x-device-id': currentDevice,
          },
        },
        1,
      );
      if (!ok || !payload) return;
      if (Array.isArray(payload.assignments)) {
        setGameState(normalizeGameState(payload));
        applyServerSession(payload.deviceSession);
      }
    } catch {
      // Keep current state silently during transient network hiccups
    } finally {
      setLoadingState(false);
    }
  }, [applyServerSession]);

  useEffect(() => {
    fetchState();
    try {
      const savedName = window.localStorage.getItem(PLAYER_STORAGE_KEY);
      if (savedName && savedName.trim().length >= 2) {
        setConfirmedPlayer(savedName);
        setNameInput(savedName);
      }
    } catch {
      // ignore
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      document.getElementById('san-quay')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [fetchState]);

  // Keep board synchronized while idle so classmates on separate devices see updates
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (!isAnimatingDraw) {
        fetchState();
      }
    }, 5000);
    return () => window.clearInterval(interval);
  }, [fetchState, isAnimatingDraw]);

  const remainingPool = useMemo(
    () => getRemainingSlotPool(gameState),
    [gameState],
  );

  const currentPlayerNormalized = useMemo(
    () => (confirmedPlayer ? normalizePlayerName(confirmedPlayer) : ''),
    [confirmedPlayer],
  );

  const existingPlayerAssignment = useMemo(() => {
    if (deviceLockedAssignment) return deviceLockedAssignment;
    if (!confirmedPlayer) return undefined;
    return findAssignmentByName(gameState, confirmedPlayer);
  }, [deviceLockedAssignment, gameState, confirmedPlayer]);

  const eligibility = useMemo(() => {
    if (bannedError) {
      return {
        allowed: false as const,
        reason: 'CHEAT_BANNED' as const,
        message: bannedError,
      };
    }
    if (deviceLockedAssignment) {
      return {
        allowed: false as const,
        reason: 'ALREADY_ASSIGNED' as const,
        message: 'Thiết bị này đã quay nhiệm vụ xong và bị khóa vĩnh viễn.',
        existingAssignment: deviceLockedAssignment,
      };
    }
    if (!confirmedPlayer) {
      return {
        allowed: false as const,
        reason: 'INVALID_NAME' as const,
        message: 'Hãy nhập tên Người chơi ở phía trên để mở khóa 5 cách quay.',
      };
    }
    return checkPlayerEligibility(gameState, confirmedPlayer, deviceId);
  }, [
    bannedError,
    deviceLockedAssignment,
    gameState,
    confirmedPlayer,
    deviceId,
  ]);

  const handleConfirmName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bannedError || deviceLockedAssignment || verifyingName) return;

    const cleaned = cleanPlayerDisplayName(nameInput);
    if (cleaned.length < 2) {
      soundFx.playBlocked();
      setNameError(
        'Vui lòng nhập họ và tên Người chơi (ít nhất 2 ký tự) trước khi quay nhiệm vụ.',
      );
      return;
    }

    setNameError('');
    setApiError('');
    setVerifyingName(true);

    try {
      const currentDevice = getOrCreateDeviceId();
      const { ok, payload } = await fetchApiJson<{
        ok: boolean;
        banned?: boolean;
        playerName?: string;
        deviceId?: string;
        state?: GameState;
        deviceSession?: DeviceSessionInfo;
        error?: { reason?: string; message?: string };
      }>('/api/verify-player', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-device-id': currentDevice,
        },
        body: JSON.stringify({
          playerName: cleaned,
          deviceId: currentDevice,
        }),
      });

      if (!payload) {
        soundFx.playBlocked();
        setNameError(
          'Máy chủ đang khởi động lại hoặc phản hồi chậm. Vui lòng bấm xác nhận lại.',
        );
        return;
      }

      if (payload.state) {
        setGameState(normalizeGameState(payload.state));
      }
      applyServerSession(payload.deviceSession);

      if (!ok || !payload.ok) {
        soundFx.playBlocked();
        const errMsg =
          payload.error?.message ??
          'Không thể xác nhận tên Người chơi. Vui lòng thử lại.';
        if (payload.banned || payload.error?.reason === 'CHEAT_BANNED') {
          setBannedError(errMsg);
          setConfirmedPlayer('');
        } else {
          setNameError(errMsg);
        }
        return;
      }

      const verifiedName = payload.playerName ?? cleaned;
      setConfirmedPlayer(verifiedName);
      try {
        window.localStorage.setItem(PLAYER_STORAGE_KEY, verifiedName);
      } catch {
        // ignore
      }
      soundFx.playLock();

      window.setTimeout(() => {
        document
          .getElementById('san-quay')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } catch {
      soundFx.playBlocked();
      setNameError('Lỗi kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setVerifyingName(false);
    }
  };

  // Only permitted BEFORE spinning so someone can fix a typo before using their 1-time device turn
  const handleEditNameBeforeSpin = () => {
    if (isAnimatingDraw || deviceLockedAssignment || bannedError) return;
    setConfirmedPlayer('');
    setNameError('');
    setApiError('');
    try {
      window.localStorage.removeItem(PLAYER_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFx.setMuted(next);
  };

  const handleTriggerDraw = async (
    modeUsed: SelectionMode,
  ): Promise<PlayerAssignment | null> => {
    if (bannedError || deviceLockedAssignment) {
      soundFx.playBlocked();
      return null;
    }

    if (!confirmedPlayer) {
      soundFx.playBlocked();
      setNameError('Vui lòng nhập tên trước khi quay nhiệm vụ.');
      return null;
    }

    setApiError('');
    setIsAnimatingDraw(true);

    try {
      const currentDevice = getOrCreateDeviceId();
      const { ok, payload } = await fetchApiJson<{
        ok: boolean;
        banned?: boolean;
        state?: GameState;
        assignment?: PlayerAssignment;
        deviceSession?: DeviceSessionInfo;
        error?: { reason?: string; message?: string };
      }>('/api/assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-device-id': currentDevice,
        },
        body: JSON.stringify({
          playerName: confirmedPlayer,
          modeUsed,
          deviceId: currentDevice,
        }),
      });

      if (!payload) {
        setApiError(
          'Máy chủ đang khởi động lại hoặc phản hồi chậm. Vui lòng bấm quay lại.',
        );
        soundFx.playBlocked();
        setIsAnimatingDraw(false);
        return null;
      }

      if (payload.state) {
        setGameState(normalizeGameState(payload.state));
      }

      if (!ok || !payload.ok || !payload.assignment) {
        const msg =
          payload.error?.message ??
          'Không thể quay nhiệm vụ. Vui lòng kiểm tra lại.';
        if (payload.banned || payload.error?.reason === 'CHEAT_BANNED') {
          setBannedError(msg);
          setConfirmedPlayer('');
        } else {
          setApiError(msg);
        }
        applyServerSession(payload.deviceSession);
        soundFx.playBlocked();
        setIsAnimatingDraw(false);
        return null;
      }

      return payload.assignment;
    } catch {
      setApiError('Lỗi kết nối máy chủ. Vui lòng thử lại.');
      soundFx.playBlocked();
      setIsAnimatingDraw(false);
      return null;
    }
  };

  const handleAnimationComplete = (assignment: PlayerAssignment) => {
    setIsAnimatingDraw(false);
    setDeviceLockedAssignment(assignment);
    setRevealAssignment(assignment);
  };

  const drawDisabled =
    !eligibility.allowed ||
    isAnimatingDraw ||
    loadingState ||
    Boolean(deviceLockedAssignment) ||
    Boolean(bannedError);

  const lockedMission = deviceLockedAssignment
    ? MISSION_MAP[deviceLockedAssignment.missionId]
    : null;

  return (
    <div className="min-h-screen bg-[#060608] text-stone-100">
      {/* Top Bar (Strict 3-zone contract) */}
      <header className="sticky top-0 z-40 border-b border-red-950/60 bg-[#060608]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#trang-chinh"
            className="font-display text-xl font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0"
          >
            Trò Chơi
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-300"
          >
            <a
              href="#trang-chinh"
              className="transition-colors hover:text-red-400 whitespace-nowrap shrink-0"
            >
              Chào Mừng
            </a>
            <a
              href="#san-quay"
              className="transition-colors hover:text-red-400 whitespace-nowrap shrink-0"
            >
              5 Cách Quay
            </a>
            <a
              href="#bang-chinh"
              className="transition-colors hover:text-red-400 whitespace-nowrap shrink-0"
            >
              Bảng Chính
            </a>
            <a
              href="#luat-choi"
              className="transition-colors hover:text-red-400 whitespace-nowrap shrink-0"
            >
              Quy Tắc
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setLeaderOpen(true)}
              data-testid="open-leader-btn"
              className="cursor-pointer rounded-lg border border-red-700/80 bg-red-950/40 px-4 py-2 text-xs font-semibold tracking-wide text-red-200 uppercase transition-colors hover:border-red-500 hover:bg-red-600 hover:text-white whitespace-nowrap shrink-0"
            >
              Tổ Trưởng
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Welcome / Name Entry Stage */}
        <section
          id="trang-chinh"
          className="relative overflow-hidden border-b border-red-950/60"
        >
          {/* Sci-Fi Crimson & Black Arena Backdrop */}
          <div className="absolute inset-0">
            <img
              src={BG_IMAGE_URL}
              alt="Đấu trường khoa học viễn tưởng sắc đỏ và đen"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#060608]/80 via-[#060608]/75 to-[#060608]" />
          </div>

          <div className="relative mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              {/* Left Hero Copy */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <h1 className="max-w-2xl font-display text-4xl font-bold tracking-tight text-white uppercase [text-wrap:balance] sm:text-5xl lg:text-[54px] lg:leading-[1.05]">
                    Chào mừng đã đến với Trò Chơi
                  </h1>

                  <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-200">
                    Đề tài:{' '}
                    <strong className="text-white">“{TOPIC_TITLE}”</strong>. Mỗi
                    Người chơi và mỗi thiết bị chỉ được quay{' '}
                    <strong className="text-red-400">một lần duy nhất</strong>{' '}
                    để nhận nhiệm vụ ngẫu nhiên từ 5 hình thức lựa chọn.
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  {/* Deadline Banner */}
                  <div className="rounded-xl border border-amber-700/60 bg-[#14100a]/90 p-3.5 text-xs leading-relaxed text-amber-100 sm:text-sm">
                    <div className="flex items-center gap-2 font-semibold text-amber-300">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>Hạn chót toàn nhóm: {FINAL_GROUP_DEADLINE}</span>
                    </div>
                  </div>

                  {/* Mandatory Penalty & Report Notice */}
                  <div className="rounded-xl border border-red-800/70 bg-[#12090c]/90 p-4 text-sm leading-relaxed text-red-100">
                    <div className="flex items-start gap-3">
                      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                      <div className="space-y-1">
                        <p className="font-semibold text-white">
                          {PENALTY_NOTICE}
                        </p>
                        <p className="text-xs text-red-200/90">
                          {REPORT_TO_LEADER_NOTICE} Mọi hành vi gian lận cố tình
                          chơi lại sẽ bị cấm vĩnh viễn và báo thẳng lên Bảng
                          Chính.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Mandatory Name Gate / Device Lock / Ban Card */}
              <div className="flex flex-col justify-center rounded-2xl border border-red-900/70 bg-[#0b0b10]/95 p-6 shadow-[0_0_50px_rgba(185,28,28,0.18)] lg:col-span-5">
                {bannedError ? (
                  <div
                    role="alert"
                    data-testid="banned-error-panel"
                    className="space-y-4"
                  >
                    <div className="flex items-center gap-2.5 text-red-400">
                      <Ban className="h-6 w-6 shrink-0" />
                      <span className="font-mono-tabular text-xs font-bold tracking-wider uppercase">
                        Cảnh Báo Hệ Thống · ERROR
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-bold tracking-wide text-red-200 uppercase">
                      Bị Cấm Do Vi Phạm — Gian Lận
                    </h2>
                    <div className="rounded-xl border border-red-600/80 bg-red-950/60 p-4 text-sm leading-relaxed text-red-100">
                      {bannedError}
                    </div>
                    <p className="text-xs text-stone-400">
                      Thiết bị và tên người chơi đã bị khóa vĩnh viễn. Danh tính
                      vi phạm đã được gửi về Bảng Chính phía dưới.
                    </p>
                  </div>
                ) : !confirmedPlayer ? (
                  <form
                    onSubmit={handleConfirmName}
                    className="space-y-4"
                    noValidate
                  >
                    <div>
                      <span className="font-mono-tabular text-xs font-semibold tracking-wider text-red-400 uppercase">
                        Bước 01 · Xác Danh Người Chơi
                      </span>
                      <h2 className="mt-1 font-display text-2xl font-bold tracking-wide text-white uppercase">
                        Nhập Tên Để Vào Quay Nhiệm Vụ
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-stone-400">
                        Bắt buộc nhập đúng họ tên của bạn trước khi hệ thống mở
                        khóa 5 cách thức chọn nhiệm vụ. Mỗi thiết bị chỉ được
                        dùng 1 lần.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="player-name-input"
                        className="mb-1.5 block text-xs font-medium text-stone-300"
                      >
                        Họ và tên Người chơi
                      </label>
                      <input
                        id="player-name-input"
                        type="text"
                        value={nameInput}
                        onChange={(e) => {
                          setNameInput(e.target.value);
                          if (nameError) setNameError('');
                        }}
                        placeholder="Ví dụ: Nguyễn Minh Anh"
                        maxLength={50}
                        data-testid="player-name-input"
                        className="min-h-[48px] w-full rounded-lg border border-stone-700 bg-[#060608] px-4 py-2.5 text-sm text-white placeholder-stone-500 transition-colors focus:border-red-500 focus:outline-none"
                      />
                    </div>

                    {nameError && (
                      <div
                        role="alert"
                        data-testid="name-error-msg"
                        className="flex items-start gap-2 rounded-lg border border-red-700/70 bg-red-950/50 p-3 text-xs text-red-200"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                        <span>{nameError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={verifyingName}
                      data-testid="confirm-name-btn"
                      className="min-h-[48px] w-full cursor-pointer rounded-lg bg-red-600 px-6 py-3 font-display text-base font-semibold tracking-wider text-white uppercase transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {verifyingName
                        ? 'Đang Kiểm Tra Hợp Lệ...'
                        : 'Xác Nhận Tên & Mở Khóa Sàn Quay'}
                    </button>

                    <div className="flex items-center justify-between pt-1 text-xs text-stone-400">
                      <span>Suất còn lại:</span>
                      <span className="font-mono-tabular font-semibold text-red-400">
                        {remainingPool.length} / {TOTAL_PLAYER_SLOTS}
                      </span>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono-tabular text-xs font-semibold tracking-wider text-red-400 uppercase">
                          {deviceLockedAssignment
                            ? 'Thiết Bị Đã Khóa (1/1 Lượt)'
                            : 'Đang Đăng Nhập Người Chơi'}
                        </span>
                        <h2
                          data-testid="active-player-heading"
                          className="mt-1 font-display text-2xl font-bold text-white"
                        >
                          {confirmedPlayer}
                        </h2>
                      </div>
                      {!deviceLockedAssignment && (
                        <button
                          type="button"
                          onClick={handleEditNameBeforeSpin}
                          disabled={isAnimatingDraw}
                          data-testid="edit-name-btn"
                          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-stone-700 bg-[#15151e] px-3 py-1.5 text-xs font-medium text-stone-200 transition-colors hover:border-red-500 hover:text-white disabled:opacity-50 whitespace-nowrap shrink-0"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Sửa tên</span>
                        </button>
                      )}
                    </div>

                    {loadingState ? (
                      <div className="rounded-xl border border-stone-800 bg-[#14141d] p-4 text-sm text-stone-400">
                        Đang đồng bộ dữ liệu Bảng Phân Công Chính...
                      </div>
                    ) : existingPlayerAssignment ? (
                      <div
                        data-testid="already-assigned-banner"
                        className="space-y-3 rounded-xl border border-red-600/80 bg-red-950/40 p-4"
                      >
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                          <div className="text-sm leading-relaxed text-stone-100">
                            Bạn đã nhận nhiệm vụ{' '}
                            <strong className="text-white">
                              “
                              {MISSION_MAP[existingPlayerAssignment.missionId]
                                ?.title ?? existingPlayerAssignment.missionId}
                              ”
                            </strong>
                            . Thiết bị này đã hoàn tất 1/1 lượt và bị khóa.{' '}
                            {REPORT_TO_LEADER_NOTICE}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setRevealAssignment(existingPlayerAssignment)
                          }
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-red-500"
                        >
                          <Eye className="h-4 w-4" />
                          <span>Xem Ảnh Nhiệm Vụ &amp; Gợi Ý</span>
                        </button>
                      </div>
                    ) : remainingPool.length === 0 ? (
                      <div className="rounded-xl border border-stone-700 bg-[#14141c] p-4 text-sm text-stone-200">
                        Toàn bộ 10 suất Người chơi đã hoàn tất phân công. Hãy
                        kiểm tra Bảng Phân Công Chính bên dưới!
                      </div>
                    ) : (
                      <div
                        data-testid="ready-to-spin-banner"
                        className="rounded-xl border border-stone-800 bg-[#14141d] p-4 text-sm leading-relaxed text-stone-200"
                      >
                        Trạng thái:{' '}
                        <strong className="text-red-400">
                          Sẵn sàng quay nhiệm vụ
                        </strong>
                        . Chọn 1 trong 5 cách thức ở sàn quay bên dưới để nhận
                        nhiệm vụ duy nhất của bạn.
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t border-stone-800/80 pt-3 text-xs text-stone-400">
                      <span>Suất còn trống trên bảng</span>
                      <span className="font-mono-tabular font-semibold text-white">
                        {remainingPool.length} / {TOTAL_PLAYER_SLOTS}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5 Selection Modes Arena OR Locked Single Spooky Mission Image */}
        <section
          id="san-quay"
          aria-labelledby="san-quay-heading"
          className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6"
        >
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-wider text-red-400 uppercase">
                {deviceLockedAssignment
                  ? 'Lệnh Đã Niêm Phong Trên Thiết Bị'
                  : '5 Cách Thức Chọn Nhiệm Vụ Ngẫu Nhiên'}
              </p>
              <h2
                id="san-quay-heading"
                className="mt-1 font-display text-3xl font-bold tracking-wide text-white uppercase"
              >
                {deviceLockedAssignment
                  ? 'Hồ Sơ Nhiệm Vụ Đã Khóa'
                  : 'Sàn Quay May Mắn'}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={
                muted ? 'Bật âm thanh trò chơi' : 'Tắt âm thanh trò chơi'
              }
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 self-start rounded-lg border border-stone-800 bg-[#101016] px-3.5 py-2 text-xs font-medium text-stone-300 transition-colors hover:border-red-700 hover:text-white whitespace-nowrap shrink-0 sm:self-auto"
            >
              {muted ? (
                <>
                  <VolumeX className="h-4 w-4 text-stone-500" />
                  <span>Đang tắt tiếng</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-red-400" />
                  <span>Âm thanh bật</span>
                </>
              )}
            </button>
          </div>

          {bannedError ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-600/90 bg-[#160609] p-8 text-center shadow-[0_0_40px_rgba(220,38,38,0.2)]"
            >
              <Ban className="mx-auto mb-3 h-10 w-10 text-red-500" />
              <h3 className="font-display text-2xl font-bold text-red-200 uppercase">
                Sàn Quay Đã Khóa — Cấm Vi Phạm Gian Lận
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm text-red-100/90">
                {bannedError}
              </p>
            </div>
          ) : deviceLockedAssignment && lockedMission ? (
            /* Locked Single Horror Image State after spinning */
            <div
              data-testid="locked-arena-view"
              className="rounded-2xl border border-red-800/80 bg-[#0b0709] p-5 shadow-[0_0_50px_rgba(185,28,28,0.22)] sm:p-8"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-red-950/80 pb-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-red-300">
                  <Lock className="h-4 w-4 text-red-400" />
                  <span>
                    Nhiệm vụ của {deviceLockedAssignment.playerName} đã tự động
                    khóa (1 thiết bị / 1 lượt)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setHintModalMission(lockedMission)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-stone-700 bg-[#16161f] px-3.5 py-1.5 text-xs font-medium text-stone-200 transition-colors hover:border-red-500 hover:text-white"
                >
                  <Eye className="h-3.5 w-3.5 text-red-400" />
                  <span>Xem Gợi Ý Chi Tiết</span>
                </button>
              </div>

              <div className="mx-auto max-w-2xl">
                <LockedMissionCardImage
                  mission={lockedMission}
                  playerNames={[deviceLockedAssignment.playerName]}
                />
              </div>
            </div>
          ) : (
            <>
              {/* 5 Mode Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Chọn cách thức quay nhiệm vụ"
                className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-stone-800/90 bg-[#0b0b10] p-1.5 sm:grid-cols-5"
              >
                {SELECTION_MODES.map((mode, idx) => {
                  const active = activeMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      disabled={isAnimatingDraw}
                      onClick={() => setActiveMode(mode.id)}
                      data-testid={`mode-tab-${mode.id}`}
                      className={`cursor-pointer rounded-lg px-3 py-2.5 text-center text-xs font-semibold transition-all whitespace-nowrap truncate disabled:cursor-not-allowed ${
                        idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        active
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'text-stone-400 hover:bg-[#15151e] hover:text-stone-100'
                      }`}
                    >
                      {idx + 1}. {mode.label}
                    </button>
                  );
                })}
              </div>

              {/* Active Stage Surface */}
              <div className="relative rounded-2xl border border-red-950/70 bg-[#0b0b10] p-5 sm:p-8">
                {/* Subtle mode subtitle */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-stone-800/80 pb-4">
                  <div className="text-sm text-stone-300">
                    {SELECTION_MODES.find((m) => m.id === activeMode)?.subtitle}
                  </div>
                  {!confirmedPlayer ? (
                    <span className="text-xs font-medium text-red-400">
                      Khóa: Vui lòng nhập tên ở mục Chào Mừng trước
                    </span>
                  ) : existingPlayerAssignment ? (
                    <span className="text-xs font-medium text-red-400">
                      Khóa: Bạn đã có nhiệm vụ rồi
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-stone-300">
                      Người chơi:{' '}
                      <strong className="text-white">{confirmedPlayer}</strong>
                    </span>
                  )}
                </div>

                {apiError && (
                  <div
                    role="alert"
                    className="mb-6 flex items-start gap-2 rounded-xl border border-red-700 bg-red-950/50 p-3.5 text-sm text-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    <span>{apiError}</span>
                  </div>
                )}

                {activeMode === 'wheel' && (
                  <WheelMode
                    remainingPool={remainingPool}
                    disabled={drawDisabled}
                    onTriggerDraw={handleTriggerDraw}
                    onAnimationComplete={handleAnimationComplete}
                  />
                )}
                {activeMode === 'cards' && (
                  <CardFlipMode
                    remainingPool={remainingPool}
                    disabled={drawDisabled}
                    onTriggerDraw={handleTriggerDraw}
                    onAnimationComplete={handleAnimationComplete}
                  />
                )}
                {activeMode === 'boxes' && (
                  <SealedBoxMode
                    remainingPool={remainingPool}
                    disabled={drawDisabled}
                    onTriggerDraw={handleTriggerDraw}
                    onAnimationComplete={handleAnimationComplete}
                  />
                )}
                {activeMode === 'capsule' && (
                  <CapsuleMode
                    remainingPool={remainingPool}
                    disabled={drawDisabled}
                    onTriggerDraw={handleTriggerDraw}
                    onAnimationComplete={handleAnimationComplete}
                  />
                )}
                {activeMode === 'matrix' && (
                  <SlotMatrixMode
                    remainingPool={remainingPool}
                    disabled={drawDisabled}
                    onTriggerDraw={handleTriggerDraw}
                    onAnimationComplete={handleAnimationComplete}
                  />
                )}
              </div>
            </>
          )}
        </section>

        {/* Main Board */}
        <MainBoard
          gameState={gameState}
          currentPlayerNormalized={currentPlayerNormalized}
          onOpenHint={(mission) => setHintModalMission(mission)}
        />

        {/* Rules Footer Section */}
        <section
          id="luat-choi"
          className="mx-auto w-full max-w-[1200px] px-4 pb-16 sm:px-6"
        >
          <div className="rounded-2xl border border-red-950/70 bg-[#0b0b10] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold tracking-wide text-white uppercase">
              Quy Tắc Trò Chơi
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div>
                <h3 className="text-sm font-semibold text-red-400">
                  1. Mỗi Thiết Bị 1 Lượt Duy Nhất
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-300">
                  Mỗi Người chơi và mỗi thiết bị chỉ được chọn nhiệm vụ 1 lần.
                  Nhiệm vụ đã quay trúng sẽ tự động khóa thành ảnh niêm phong và
                  giữ cố định trên Bảng Chính cho người đến sau cùng xem.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-red-400">
                  2. Hoàn Thành {FINAL_GROUP_DEADLINE}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-300">
                  {REPORT_TO_LEADER_NOTICE} Thực hiện đúng hạn phân bổ của từng
                  mục để Nhiệm vụ 8 kiểm định tổng và chốt bài trước 19:00 Thứ
                  Hai, 14/12/2026.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-red-400">
                  3. Kỷ Luật &amp; Chống Gian Lận
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-300">
                  {PENALTY_NOTICE} Mọi hành vi gian lận cố tình quay lại hoặc
                  dùng lại thiết bị sẽ báo lỗi ngay lập tức, cấm vĩnh viễn và
                  ghi tên vi phạm công khai lên Bảng Chính.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-900 py-6 text-center text-xs text-stone-500">
        Trò Chơi Phân Công Nhiệm Vụ · Chủ đề: {TOPIC_TITLE}
      </footer>

      {/* Modals */}
      <ResultModal
        assignment={revealAssignment}
        onClose={() => setRevealAssignment(null)}
      />

      <HintModal
        mission={hintModalMission}
        onClose={() => setHintModalMission(null)}
      />

      <LeaderModal
        open={leaderOpen}
        gameState={gameState}
        onClose={() => setLeaderOpen(false)}
      />
    </div>
  );
}
