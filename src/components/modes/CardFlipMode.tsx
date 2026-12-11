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

function CardEmblem({ index }: { index: number }) {
  const variant = index % 4;
  if (variant === 0) {
    return (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="11" stroke="#ef4444" strokeWidth="2.2" />
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <polygon points="18,6 30,28 6,28" stroke="#ef4444" strokeWidth="2.2" />
      </svg>
    );
  }
  if (variant === 2) {
    return (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="8" y="8" width="20" height="20" stroke="#ef4444" strokeWidth="2.2" />
      </svg>
    );
  }
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M9 9L27 27M27 9L9 27" stroke="#ef4444" strokeWidth="2.2" />
    </svg>
  );
}

export const CardFlipMode: React.FC<ModeProps> = ({
  remainingPool,
  disabled,
  onTriggerDraw,
  onAnimationComplete,
}) => {
  const [selectedCardIdx, setSelectedCardIdx] = useState<number | null>(null);
  const [revealedAssignment, setRevealedAssignment] =
    useState<PlayerAssignment | null>(null);
  const [busy, setBusy] = useState(false);

  const handlePickCard = async (cardIdx: number) => {
    if (disabled || busy) return;
    setBusy(true);
    setSelectedCardIdx(cardIdx);
    soundFx.playFlip();

    const assignment = await onTriggerDraw('cards');
    if (!assignment) {
      setBusy(false);
      setSelectedCardIdx(null);
      return;
    }

    setRevealedAssignment(assignment);
    setTimeout(() => {
      soundFx.playReveal();
    }, 260);

    setTimeout(() => {
      setBusy(false);
      setSelectedCardIdx(null);
      setRevealedAssignment(null);
      onAnimationComplete(assignment);
    }, 1050);
  };

  if (remainingPool.length === 0) {
    return (
      <div className="py-12 text-center text-stone-400">
        Tất cả các lá thẻ mật mã đã được lật hết.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-center text-sm text-stone-400">
        Còn lại{' '}
        <span className="font-mono-tabular font-semibold text-red-400">
          {remainingPool.length}
        </span>{' '}
        lá thẻ bí ẩn. Hãy chạm vào một lá bất kỳ để lật mở định mệnh của bạn.
      </p>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
        {remainingPool.map((_, idx) => {
          const isFlipped = selectedCardIdx === idx && revealedAssignment !== null;
          const mission = isFlipped
            ? MISSION_MAP[revealedAssignment.missionId]
            : null;

          return (
            <button
              key={`card-${idx}`}
              type="button"
              onClick={() => handlePickCard(idx)}
              disabled={disabled || busy}
              aria-label={`Chọn thẻ bí ẩn số ${idx + 1}`}
              data-testid={`mystery-card-${idx}`}
              className="perspective-1000 group relative h-40 w-full cursor-pointer text-left disabled:cursor-not-allowed"
            >
              <div
                className={`preserve-3d relative h-full w-full transition-transform duration-500 ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Card Back */}
                <div
                  className={`backface-hidden absolute inset-0 flex flex-col items-center justify-between rounded-xl border p-3 transition-colors ${
                    disabled
                      ? 'border-stone-800/80 bg-[#0d0d12] opacity-60'
                      : 'border-red-900/70 bg-[#101016] group-hover:border-red-500 group-hover:bg-[#171016]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between text-[11px] font-mono-tabular text-stone-500">
                    <span>THẺ {String(idx + 1).padStart(2, '0')}</span>
                    <span className="text-red-500/70">?</span>
                  </div>
                  <div className="transition-transform duration-200 group-hover:scale-110">
                    <CardEmblem index={idx} />
                  </div>
                  <span className="text-xs font-medium text-stone-400 group-hover:text-red-300">
                    Chạm để lật
                  </span>
                </div>

                {/* Card Front (Revealed) */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-xl border border-red-500 bg-gradient-to-b from-red-950/90 to-[#0d0d12] p-3 text-center shadow-[0_0_24px_rgba(220,38,38,0.35)]">
                  <span className="text-[11px] font-mono-tabular uppercase tracking-wider text-red-300">
                    {mission?.sectionCode}
                  </span>
                  <span className="mt-1 font-display text-base font-semibold leading-tight text-white">
                    {mission?.title}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
