import React from 'react';
import { Ban, Clock, Shield, X } from 'lucide-react';
import {
  FINAL_GROUP_DEADLINE,
  MISSION_MAP,
  TOTAL_PLAYER_SLOTS,
  TOTAL_TEAM_MEMBERS,
} from '../game/missions';
import { normalizeAsciiVietnamese, type GameState } from '../game/engine';

interface LeaderModalProps {
  open: boolean;
  gameState: GameState;
  onClose: () => void;
}

export const LeaderModal: React.FC<LeaderModalProps> = ({
  open,
  gameState,
  onClose,
}) => {
  if (!open) return null;

  const violations = gameState.violations ?? [];
  const bannedNames = gameState.bannedNames ?? [];
  const bannedDevices = gameState.bannedDevices ?? [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="leader-modal-title"
      data-testid="leader-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-red-900/80 bg-[#0b0b10] p-6 shadow-[0_0_48px_rgba(185,28,28,0.28)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bảng Tổ trưởng"
          className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-stone-800 bg-[#14141c] text-stone-400 transition-colors hover:border-red-500 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-xs font-mono-tabular text-red-400">
          <Shield className="h-4 w-4" />
          <span>Bảng Điều Phối Của Tổ Trưởng</span>
        </div>
        <h2
          id="leader-modal-title"
          className="mt-1 font-display text-2xl font-bold tracking-wide text-white uppercase"
        >
          Theo Dõi {TOTAL_TEAM_MEMBERS} Thành Viên ({TOTAL_PLAYER_SLOTS} Người
          Chơi)
        </h2>
        <p className="mt-1 text-sm text-stone-400">
          Bảng phân công được lưu cố định để giữ nguyên hiện trạng cho mọi người
          chơi vào sau. Hạn chót chung:{' '}
          <span className="text-amber-300">{FINAL_GROUP_DEADLINE}</span>.
        </p>

        <div className="mt-5 space-y-2">
          <div className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
            Danh sách đã nhận nhiệm vụ ({gameState.assignments.length}/
            {TOTAL_PLAYER_SLOTS})
          </div>
          {gameState.assignments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-800 bg-[#0f0f15] p-6 text-center text-sm text-stone-500">
              Chưa có Người chơi nào quay nhiệm vụ.
            </div>
          ) : (
            gameState.assignments.map((item, idx) => {
              const mission = MISSION_MAP[item.missionId];
              const isBanned =
                bannedNames.includes(
                  normalizeAsciiVietnamese(item.playerName),
                ) || bannedDevices.includes(item.deviceId);
              return (
                <div
                  key={item.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                    isBanned
                      ? 'border-red-600/80 bg-red-950/35'
                      : 'border-stone-800 bg-[#12121a]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-white">
                      {idx + 1}. Người chơi: {item.playerName}
                    </div>
                    <div className="text-xs text-stone-400">
                      Nhiệm vụ {mission?.order}: {mission?.title}
                    </div>
                    {mission?.deadline && (
                      <div className="mt-0.5 flex items-center gap-1 text-[11px] text-amber-300/90">
                        <Clock className="h-3 w-3" />
                        <span>{mission.deadline}</span>
                      </div>
                    )}
                  </div>

                  <span
                    className={`shrink-0 font-mono-tabular text-xs font-semibold ${
                      isBanned ? 'text-red-400' : 'text-stone-400'
                    }`}
                  >
                    {isBanned ? 'VI PHẠM — ĐÃ CẤM' : 'Đã khóa'}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Violations log inside Leader Modal */}
        <div className="mt-6 space-y-2 border-t border-stone-800 pt-4">
          <div className="text-xs font-semibold tracking-wider text-red-400 uppercase">
            Hồ Sơ Vi Phạm — Gian Lận ({violations.length})
          </div>
          {violations.length === 0 ? (
            <div className="rounded-xl border border-stone-800/80 bg-[#0f0f15] p-4 text-xs text-stone-500">
              Chưa ghi nhận hành vi gian lận nào.
            </div>
          ) : (
            violations.map((v) => (
              <div
                key={v.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-red-800/70 bg-red-950/35 px-4 py-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-red-200">
                    <Ban className="h-3.5 w-3.5 text-red-400" />
                    <span>{v.playerName}</span>
                  </div>
                  <p className="mt-0.5 text-red-300/85">{v.reason}</p>
                </div>
                <span className="shrink-0 font-mono-tabular font-semibold text-red-400">
                  CẤM
                </span>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 flex justify-end border-t border-stone-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] cursor-pointer rounded-lg border border-stone-700 bg-[#181822] px-5 py-2 text-sm font-medium text-white hover:border-stone-500"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
