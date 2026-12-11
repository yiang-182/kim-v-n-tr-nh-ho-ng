import React, { useState } from 'react';
import { Lock, LockOpen } from 'lucide-react';
import { MISSION_MAP, type SelectionMode } from '../../game/missions';
import type { PlayerAssignment } from '../../game/engine';
import { soundFx } from '../../utils/sound';

interface ModeProps {
  remainingPool: string[];
  disabled: boolean;
  onTriggerDraw: (mode: SelectionMode) => Promise<PlayerAssignment | null>;
  onAnimationComplete: (assignment: PlayerAssignment) => void;
}

export const SealedBoxMode: React.FC<ModeProps> = ({
  remainingPool,
  disabled,
  onTriggerDraw,
  onAnimationComplete,
}) => {
  const [openingIdx, setOpeningIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState<PlayerAssignment | null>(null);
  const [busy, setBusy] = useState(false);

  const handleOpenBox = async (idx: number) => {
    if (disabled || busy) return;
    setBusy(true);
    setOpeningIdx(idx);
    soundFx.playLock();

    const assignment = await onTriggerDraw('boxes');
    if (!assignment) {
      setBusy(false);
      setOpeningIdx(null);
      return;
    }

    setTimeout(() => {
      setRevealed(assignment);
      soundFx.playReveal();
    }, 350);

    setTimeout(() => {
      setBusy(false);
      setOpeningIdx(null);
      setRevealed(null);
      onAnimationComplete(assignment);
    }, 1150);
  };

  if (remainingPool.length === 0) {
    return (
      <div className="py-12 text-center text-stone-400">
        Tất cả các hộp niêm phong đã được mở khóa.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-center text-sm text-stone-400">
        Chọn 1 trong{' '}
        <span className="font-mono-tabular font-semibold text-red-400">
          {remainingPool.length}
        </span>{' '}
        hộp niêm phong để phá khóa và nhận mật lệnh nhiệm vụ.
      </p>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
        {remainingPool.map((_, idx) => {
          const isOpening = openingIdx === idx;
          const isOpened = isOpening && revealed !== null;
          const mission = isOpened ? MISSION_MAP[revealed.missionId] : null;

          return (
            <button
              key={`box-${idx}`}
              type="button"
              onClick={() => handleOpenBox(idx)}
              disabled={disabled || busy}
              aria-label={`Mở hộp niêm phong số ${idx + 1}`}
              data-testid={`sealed-box-${idx}`}
              className={`group relative flex h-36 cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-3.5 text-left transition-all ${
                isOpened
                  ? 'border-red-500 bg-red-950/50 shadow-[0_0_24px_rgba(220,38,38,0.35)]'
                  : isOpening
                    ? 'scale-[0.97] border-red-400 bg-[#1a0d11]'
                    : disabled
                      ? 'border-stone-800/80 bg-[#0d0d12] opacity-60'
                      : 'border-red-950/90 bg-[#111117] hover:-translate-y-0.5 hover:border-red-600/80 hover:bg-[#171117]'
              } disabled:cursor-not-allowed`}
            >
              {/* Top laser seal line */}
              <div
                className={`h-0.5 w-full transition-colors ${
                  isOpened
                    ? 'bg-red-400'
                    : 'bg-red-900/70 group-hover:bg-red-500'
                }`}
              />

              <div className="flex items-center justify-between">
                <span className="font-mono-tabular text-xs font-semibold text-stone-400">
                  HỘP #{String(idx + 1).padStart(2, '0')}
                </span>
                {isOpened ? (
                  <LockOpen className="h-4 w-4 text-red-400" />
                ) : (
                  <Lock className="h-4 w-4 text-red-600/80 group-hover:text-red-400" />
                )}
              </div>

              {isOpened && mission ? (
                <div>
                  <div className="text-[11px] font-mono-tabular text-red-300">
                    {mission.sectionCode}
                  </div>
                  <div className="font-display text-sm font-semibold text-white">
                    {mission.title}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-stone-500 group-hover:text-stone-300">
                  {isOpening ? 'Đang phá khóa...' : 'Niêm phong kín'}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
