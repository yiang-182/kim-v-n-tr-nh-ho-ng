import React, { useState } from 'react';
import { MISSION_MAP, type SelectionMode } from '../../game/missions';
import type { PlayerAssignment } from '../../game/engine';
import { soundFx } from '../../utils/sound';

interface ModeProps {
  remainingPool: string[];
  disabled: boolean;
  onTriggerDraw: (mode: SelectionMode) => Promise<PlayerAssignment | null>;
  onAnimationComplete: (assignment: PlayerAssignment) => void;
}

export const CapsuleMode: React.FC<ModeProps> = ({
  remainingPool,
  disabled,
  onTriggerDraw,
  onAnimationComplete,
}) => {
  const [phase, setPhase] = useState<'idle' | 'mixing' | 'dropped'>('idle');
  const [droppedAssignment, setDroppedAssignment] =
    useState<PlayerAssignment | null>(null);

  const handleDrawCapsule = async () => {
    if (disabled || phase !== 'idle' || remainingPool.length === 0) return;

    setPhase('mixing');
    const tickInterval = setInterval(() => {
      soundFx.playTick(1.1 + Math.random() * 0.3);
    }, 140);

    const assignment = await onTriggerDraw('capsule');
    if (!assignment) {
      clearInterval(tickInterval);
      setPhase('idle');
      return;
    }

    setTimeout(() => {
      clearInterval(tickInterval);
      setDroppedAssignment(assignment);
      setPhase('dropped');
      soundFx.playReveal();
    }, 1300);

    setTimeout(() => {
      setPhase('idle');
      setDroppedAssignment(null);
      onAnimationComplete(assignment);
    }, 2350);
  };

  if (remainingPool.length === 0) {
    return (
      <div className="py-12 text-center text-stone-400">
        Buồng chứa nang định mệnh đã trống.
      </div>
    );
  }

  const droppedMission = droppedAssignment
    ? MISSION_MAP[droppedAssignment.missionId]
    : null;

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      {/* Chamber dome */}
      <div className="relative flex w-full max-w-md flex-col items-center rounded-2xl border border-red-900/70 bg-[#0d0d13] p-6">
        <div className="mb-3 flex w-full items-center justify-between text-xs text-stone-400">
          <span>Buồng Nang Định Mệnh</span>
          <span className="font-mono-tabular text-red-400">
            Còn {remainingPool.length} nang
          </span>
        </div>

        {/* Capsule Glass */}
        <div className="relative flex h-44 w-full flex-wrap items-center justify-center gap-3 overflow-hidden rounded-xl border border-red-950/90 bg-gradient-to-b from-[#07070a] to-[#17090c] p-4">
          {remainingPool.map((_, idx) => {
            const offsetStyle =
              phase === 'mixing'
                ? {
                    transform: `translate(${Math.sin(idx * 2.1) * 14}px, ${
                      Math.cos(idx * 1.7) * 12
                    }px) rotate(${(idx % 2 === 0 ? 1 : -1) * 28}deg)`,
                  }
                : undefined;
            return (
              <div
                key={`capsule-${idx}`}
                style={offsetStyle}
                className="relative flex h-12 w-12 items-center justify-center rounded-full border border-red-500/70 bg-gradient-to-b from-red-600 via-red-700 to-stone-950 shadow-[0_4px_14px_rgba(220,38,38,0.28)] transition-transform duration-200"
              >
                <div className="absolute inset-x-0 top-1/2 h-px bg-black/70" />
                <span className="font-mono-tabular text-[11px] font-bold text-white">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
            );
          })}
        </div>

        {/* Extraction tray */}
        <div className="mt-4 flex min-h-[68px] w-full items-center justify-center rounded-lg border border-stone-800 bg-[#08080b] px-4 py-3 text-center">
          {phase === 'dropped' && droppedMission ? (
            <div>
              <div className="text-[11px] font-mono-tabular uppercase tracking-wider text-red-400">
                Nang đã mở · {droppedMission.sectionCode}
              </div>
              <div className="font-display text-lg font-semibold text-white">
                {droppedMission.title}
              </div>
            </div>
          ) : phase === 'mixing' ? (
            <span className="text-sm text-red-300">
              Đang đảo trộn buồng nang ngẫu nhiên...
            </span>
          ) : (
            <span className="text-xs text-stone-500">
              Khay nhận nang nhiệm vụ đang chờ kích hoạt
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleDrawCapsule}
        disabled={disabled || phase !== 'idle'}
        data-testid="draw-capsule-btn"
        className="min-h-[48px] cursor-pointer rounded-lg border border-red-500/80 bg-red-600 px-8 py-3 font-display text-lg font-semibold tracking-wider text-white uppercase transition-all hover:bg-red-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:border-stone-800 disabled:bg-stone-900 disabled:text-stone-500"
      >
        {phase === 'mixing'
          ? 'Đang Rút Nang...'
          : phase === 'dropped'
            ? 'Đã Mở Nang!'
            : 'Rút Nang Định Mệnh'}
      </button>
    </div>
  );
};
