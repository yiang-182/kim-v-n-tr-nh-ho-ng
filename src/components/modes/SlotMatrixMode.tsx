import React, { useEffect, useRef, useState } from 'react';
import { MISSION_MAP, type SelectionMode } from '../../game/missions';
import type { PlayerAssignment } from '../../game/engine';
import { soundFx } from '../../utils/sound';

interface ModeProps {
  remainingPool: string[];
  disabled: boolean;
  onTriggerDraw: (mode: SelectionMode) => Promise<PlayerAssignment | null>;
  onAnimationComplete: (assignment: PlayerAssignment) => void;
}

export const SlotMatrixMode: React.FC<ModeProps> = ({
  remainingPool,
  disabled,
  onTriggerDraw,
  onAnimationComplete,
}) => {
  const [running, setRunning] = useState(false);
  const [lockedCount, setLockedCount] = useState(0);
  const lockedRef = useRef(0);
  const [reelLabels, setReelLabels] = useState<[string, string, string]>([
    'CHỜ GIẢI MÃ',
    'CHỜ GIẢI MÃ',
    'CHỜ GIẢI MÃ',
  ]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleRunMatrix = async () => {
    if (disabled || running || remainingPool.length === 0) return;

    const poolSnapshot = [...remainingPool];
    setRunning(true);
    lockedRef.current = 0;
    setLockedCount(0);

    const assignment = await onTriggerDraw('matrix');
    if (!assignment) {
      setRunning(false);
      return;
    }

    const finalTitle =
      MISSION_MAP[assignment.missionId]?.shortTitle ?? assignment.missionId;

    const cycleTimer = window.setInterval(() => {
      soundFx.playTick(1.25);
      const pick = () => {
        const id =
          poolSnapshot[Math.floor(Math.random() * poolSnapshot.length)];
        return MISSION_MAP[id]?.shortTitle ?? id;
      };
      setReelLabels((prev) => [
        lockedRef.current >= 1 ? prev[0] : pick(),
        lockedRef.current >= 2 ? prev[1] : pick(),
        lockedRef.current >= 3 ? prev[2] : pick(),
      ]);
    }, 90);

    // Lock sequentially
    const t1 = window.setTimeout(() => {
      soundFx.playLock();
      lockedRef.current = 1;
      setLockedCount(1);
      setReelLabels((prev) => [finalTitle, prev[1], prev[2]]);
    }, 750);

    const t2 = window.setTimeout(() => {
      soundFx.playLock();
      lockedRef.current = 2;
      setLockedCount(2);
      setReelLabels((prev) => [finalTitle, finalTitle, prev[2]]);
    }, 1350);

    const t3 = window.setTimeout(() => {
      window.clearInterval(cycleTimer);
      soundFx.playReveal();
      lockedRef.current = 3;
      setLockedCount(3);
      setReelLabels([finalTitle, finalTitle, finalTitle]);
    }, 1950);

    const t4 = window.setTimeout(() => {
      setRunning(false);
      lockedRef.current = 0;
      setLockedCount(0);
      setReelLabels(['CHỜ GIẢI MÃ', 'CHỜ GIẢI MÃ', 'CHỜ GIẢI MÃ']);
      onAnimationComplete(assignment);
    }, 2750);

    timersRef.current = [cycleTimer, t1, t2, t3, t4];
  };

  if (remainingPool.length === 0) {
    return (
      <div className="py-12 text-center text-stone-400">
        Ma trận giải mã đã hoàn tất phân công 10/10 nhiệm vụ.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      <div className="w-full max-w-2xl rounded-2xl border border-red-900/70 bg-[#0d0d13] p-5">
        <div className="mb-4 flex items-center justify-between text-xs text-stone-400">
          <span>Hệ Thống Giải Mã 3 Trục</span>
          <span className="font-mono-tabular text-red-400">
            {remainingPool.length} suất còn lại
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {reelLabels.map((label, idx) => {
            const isLocked = lockedCount > idx;
            return (
              <div
                key={`reel-${idx}`}
                className={`flex min-h-[104px] flex-col items-center justify-center rounded-xl border p-4 text-center transition-all ${
                  isLocked
                    ? 'border-red-500 bg-red-950/60 shadow-[0_0_20px_rgba(220,38,38,0.3)]'
                    : 'border-stone-800 bg-[#07070a]'
                }`}
              >
                <span className="mb-1.5 font-mono-tabular text-[11px] text-stone-500">
                  TRỤC 0{idx + 1} · {isLocked ? 'ĐÃ KHÓA' : 'QUÉT'}
                </span>
                <span
                  className={`font-display text-base font-semibold tracking-wide ${
                    isLocked ? 'text-white' : 'text-red-300/90'
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={handleRunMatrix}
        disabled={disabled || running}
        data-testid="run-matrix-btn"
        className="min-h-[48px] cursor-pointer rounded-lg border border-red-500/80 bg-red-600 px-8 py-3 font-display text-lg font-semibold tracking-wider text-white uppercase transition-all hover:bg-red-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:border-stone-800 disabled:bg-stone-900 disabled:text-stone-500"
      >
        {running ? 'Đang Giải Mã...' : 'Giải Mã Nhiệm Vụ'}
      </button>
    </div>
  );
};
