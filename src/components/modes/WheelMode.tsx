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

const SLICE_PALETTE = [
  '#14141b',
  '#7f1d1d',
  '#1c1917',
  '#991b1b',
  '#0f0f15',
  '#b91c1c',
  '#18181f',
  '#dc2626',
  '#14141b',
  '#991b1b',
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcWedge(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

export const WheelMode: React.FC<ModeProps> = ({
  remainingPool,
  disabled,
  onTriggerDraw,
  onAnimationComplete,
}) => {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [poolSnapshot, setPoolSnapshot] = useState<string[]>(remainingPool);
  const rafRef = useRef<number | null>(null);
  const rotationRef = useRef(0);

  useEffect(() => {
    if (!spinning) {
      setPoolSnapshot(remainingPool);
    }
  }, [remainingPool, spinning]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const activePool = spinning ? poolSnapshot : remainingPool;
  const sliceCount = activePool.length;

  const handleSpin = async () => {
    if (disabled || spinning || remainingPool.length === 0) return;

    const currentPool = [...remainingPool];
    setPoolSnapshot(currentPool);
    setSpinning(true);

    const assignment = await onTriggerDraw('wheel');
    if (!assignment) {
      setSpinning(false);
      return;
    }

    const matchingIndices: number[] = [];
    currentPool.forEach((id, idx) => {
      if (id === assignment.missionId) matchingIndices.push(idx);
    });
    const targetIdx =
      matchingIndices.length > 0
        ? matchingIndices[Math.floor(Math.random() * matchingIndices.length)]
        : 0;

    const count = currentPool.length;
    const sliceDeg = 360 / count;
    // Center of target wedge (0 deg is at top 12 o'clock)
    const wedgeCenter = targetIdx * sliceDeg + sliceDeg / 2;
    // Slight natural offset inside the wedge (never too close to edge)
    const jitter = (Math.random() - 0.5) * sliceDeg * 0.45;
    const desiredMod = (360 - ((wedgeCenter + jitter) % 360) + 360) % 360;

    const startRot = rotationRef.current;
    const currentMod = ((startRot % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const extraSpins = 6 * 360;
    const targetRot = startRot + extraSpins + deltaMod;

    const duration = 3400;
    const startTime = performance.now();
    let lastSliceTick = Math.floor(startRot / sliceDeg);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Quartic ease-out
      const eased = 1 - Math.pow(1 - t, 4);
      const nextRot = startRot + (targetRot - startRot) * eased;
      rotationRef.current = nextRot;
      setRotation(nextRot);

      const currentSliceTick = Math.floor(nextRot / sliceDeg);
      if (currentSliceTick !== lastSliceTick) {
        lastSliceTick = currentSliceTick;
        soundFx.playTick(0.9 + (1 - t) * 0.35);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        soundFx.playReveal();
        setSpinning(false);
        onAnimationComplete(assignment);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
  };

  if (sliceCount === 0) {
    return (
      <div className="py-12 text-center text-stone-400">
        Tất cả 10 ô nhiệm vụ trên vòng quay đã được nhận hết.
      </div>
    );
  }

  const sliceAngle = 360 / sliceCount;

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      <div className="relative flex items-center justify-center">
        {/* Top pointer */}
        <div
          className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 drop-shadow-[0_0_12px_rgba(239,68,68,0.9)]"
          aria-hidden="true"
        >
          <svg width="34" height="36" viewBox="0 0 34 36" fill="none">
            <path
              d="M17 34L3 6H31L17 34Z"
              fill="#EF4444"
              stroke="#FEF2F2"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Wheel frame */}
        <div className="relative rounded-full border-4 border-red-900/80 bg-[#09090d] p-2 shadow-[0_0_60px_rgba(185,28,28,0.28)]">
          <svg
            viewBox="0 0 400 400"
            className="h-[300px] w-[300px] sm:h-[360px] sm:w-[360px]"
            style={{
              transform: `rotate(${rotation}deg)`,
              willChange: 'transform',
            }}
            aria-label="Vòng quay may mắn chọn nhiệm vụ"
          >
            {sliceCount === 1 ? (
              <g>
                <circle
                  cx="200"
                  cy="200"
                  r="192"
                  fill="#991b1b"
                  stroke="#ef4444"
                  strokeWidth="2"
                />
                <text
                  x="200"
                  y="115"
                  textAnchor="middle"
                  fill="#fafaf9"
                  fontSize="14"
                  fontWeight="700"
                >
                  {MISSION_MAP[activePool[0]]?.shortTitle ?? activePool[0]}
                </text>
              </g>
            ) : (
              activePool.map((missionId, idx) => {
                const startAngle = idx * sliceAngle;
                const endAngle = startAngle + sliceAngle;
                const midAngle = startAngle + sliceAngle / 2;
                const mission = MISSION_MAP[missionId];
                const fill = SLICE_PALETTE[idx % SLICE_PALETTE.length];
                const labelPos = polarToCartesian(200, 200, 122, midAngle);
                const labelRotation =
                  midAngle > 180 ? midAngle + 90 : midAngle - 90;

                return (
                  <g key={`${missionId}-${idx}`}>
                    <path
                      d={describeArcWedge(200, 200, 192, startAngle, endAngle)}
                      fill={fill}
                      stroke="#dc2626"
                      strokeOpacity="0.45"
                      strokeWidth="1.5"
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      fill="#f5f5f4"
                      fontSize={sliceCount > 7 ? '10.5' : '12'}
                      fontWeight="600"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${labelRotation}, ${labelPos.x}, ${labelPos.y})`}
                    >
                      {mission?.shortTitle ?? missionId}
                    </text>
                  </g>
                );
              })
            )}
            {/* Center hub */}
            <circle
              cx="200"
              cy="200"
              r="34"
              fill="#09090c"
              stroke="#ef4444"
              strokeWidth="2.5"
            />
            <polygon
              points="200,183 216,211 184,211"
              fill="none"
              stroke="#ef4444"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSpin}
        disabled={disabled || spinning}
        data-testid="spin-wheel-btn"
        className="min-h-[48px] cursor-pointer rounded-lg border border-red-500/80 bg-red-600 px-8 py-3 font-display text-lg font-semibold tracking-wider text-white uppercase transition-all hover:bg-red-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:border-stone-800 disabled:bg-stone-900 disabled:text-stone-500"
      >
        {spinning ? 'Đang Quay Định Mệnh...' : 'Quay Nhiệm Vụ'}
      </button>
    </div>
  );
};
