import React from 'react';
import {
  Ban,
  Clock,
  Lightbulb,
  Lock,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  FINAL_GROUP_DEADLINE,
  MISSION_MAP,
  REPORT_TO_LEADER_NOTICE,
  TOTAL_PLAYER_SLOTS,
  type MissionDefinition,
} from '../game/missions';
import {
  getMissionProgressList,
  normalizeAsciiVietnamese,
  type GameState,
} from '../game/engine';
import { LockedMissionCardImage } from './LockedMissionCardImage';

interface MainBoardProps {
  gameState: GameState;
  currentPlayerNormalized: string;
  onOpenHint: (mission: MissionDefinition) => void;
}

export const MainBoard: React.FC<MainBoardProps> = ({
  gameState,
  currentPlayerNormalized,
  onOpenHint,
}) => {
  const progressList = getMissionProgressList(gameState);
  const assignedCount = gameState.assignments.length;
  const violations = gameState.violations ?? [];
  const bannedNames = gameState.bannedNames ?? [];
  const bannedDevices = gameState.bannedDevices ?? [];

  return (
    <section
      id="bang-chinh"
      aria-labelledby="bang-chinh-heading"
      className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-red-950/60 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wider text-red-400 uppercase">
            Bảng Phân Công Chính · Nhóm 11 Thành Viên
          </p>
          <h2
            id="bang-chinh-heading"
            className="mt-1 font-display text-3xl font-bold tracking-wide text-white uppercase sm:text-4xl"
          >
            Danh Sách Nhiệm Vụ Người Chơi
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-stone-400">
            Mỗi thiết bị chỉ được quay 1 lần duy nhất. Nhiệm vụ đã đủ suất sẽ
            tự động khóa thành ảnh lệnh niêm phong để mọi người đến sau đều nhìn
            thấy tên Người chơi trước đó.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-medium text-amber-300">
            <Clock className="h-3.5 w-3.5 text-amber-400" />
            <span>Hạn chót toàn nhóm: {FINAL_GROUP_DEADLINE}</span>
          </div>
        </div>

        <div className="shrink-0 rounded-xl border border-red-900/60 bg-[#0d0d13] px-5 py-3 text-right">
          <div className="text-xs text-stone-400">Tiến độ phân công</div>
          <div
            data-testid="board-progress-count"
            className="font-mono-tabular text-2xl font-bold text-white"
          >
            <span className="text-red-500">{assignedCount}</span> /{' '}
            {TOTAL_PLAYER_SLOTS} Người chơi
          </div>
        </div>
      </div>

      {/* Cheat Violation Alert Log on Main Board */}
      {violations.length > 0 && (
        <div
          role="alert"
          data-testid="board-violations-panel"
          className="mb-8 rounded-2xl border border-red-600/90 bg-[#1a070b] p-5 shadow-[0_0_40px_rgba(220,38,38,0.25)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-900/70 pb-3">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-5 w-5 text-red-400" />
              <h3 className="font-display text-xl font-bold tracking-wide text-red-200 uppercase">
                Báo Cáo Vi Phạm — Gian Lận (Đã Cấm Vĩnh Viễn)
              </h3>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-red-400">
              {violations.length} lượt vi phạm
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {violations.map((v) => (
              <div
                key={v.id}
                data-testid="violation-row"
                className="flex flex-col justify-between gap-2 rounded-xl border border-red-800/70 bg-[#0d0507] px-4 py-3 text-sm sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-semibold text-red-200">
                    <Ban className="h-4 w-4 shrink-0 text-red-500" />
                    <span className="truncate">
                      Người chơi: {v.playerName} — VI PHẠM: GIAN LẬN
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-red-300/85">{v.reason}</p>
                </div>
                <span className="shrink-0 font-mono-tabular text-xs font-semibold text-red-400">
                  ĐÃ CẤM CHƠI
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Player Roster Summary (Visible to all newcomers) */}
      {gameState.assignments.length > 0 && (
        <div
          data-testid="played-players-roster"
          className="mb-8 rounded-2xl border border-stone-800/90 bg-[#0c0c12] p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold tracking-wide text-white uppercase">
              Danh Sách Người Đã Chơi ({gameState.assignments.length}/
              {TOTAL_PLAYER_SLOTS})
            </h3>
            <span className="text-xs text-stone-400">
              Hiển thị công khai cho người vào sau kiểm tra
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {gameState.assignments.map((item, idx) => {
              const mission = MISSION_MAP[item.missionId];
              const isBanned =
                bannedNames.includes(
                  normalizeAsciiVietnamese(item.playerName),
                ) || bannedDevices.includes(item.deviceId);
              return (
                <div
                  key={`roster-${item.id}`}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                    isBanned
                      ? 'border-red-600/80 bg-red-950/40 text-red-100'
                      : 'border-stone-800 bg-[#14141d] text-stone-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-white">
                      {idx + 1}. {item.playerName}
                    </div>
                    <div className="truncate text-[11px] text-stone-400">
                      Nhiệm vụ {mission?.order}: {mission?.shortTitle}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 font-mono-tabular text-[11px] font-semibold ${
                      isBanned ? 'text-red-400' : 'text-stone-400'
                    }`}
                  >
                    {isBanned ? 'VI PHẠM' : 'ĐÃ KHÓA'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {progressList.map(
          ({ mission, assignedPlayers, remainingSlots, isExhausted }) => {
            return (
              <article
                key={mission.id}
                data-testid={`mission-card-${mission.id}`}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                  isExhausted
                    ? 'border-red-700/75 bg-[#0b0709] shadow-[0_0_28px_rgba(153,27,27,0.18)]'
                    : 'border-stone-800/90 bg-[#101016] hover:border-red-800/70'
                }`}
              >
                <div>
                  {/* Clean unboxed metadata header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular font-semibold text-red-400">
                        Nhiệm vụ {mission.order}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{mission.sectionCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {mission.slots} Người chơi
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold ${
                        isExhausted ? 'text-red-400' : 'text-stone-300'
                      }`}
                    >
                      {isExhausted && <Lock className="h-3 w-3" />}
                      {isExhausted
                        ? 'Đã khóa'
                        : `Còn ${remainingSlots} suất`}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold tracking-wide text-white">
                    {mission.title}
                  </h3>

                  <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-amber-300/95">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>Hạn: {mission.deadline}</span>
                  </div>

                  {isExhausted ? (
                    /* Locked Mission: Show single spooky blood-stained image + player names */
                    <div className="mt-4 space-y-3">
                      <LockedMissionCardImage
                        mission={mission}
                        playerNames={assignedPlayers.map((p) => p.playerName)}
                        compact
                      />

                      <div className="space-y-1.5">
                        {assignedPlayers.map((occupant) => {
                          const isCurrentUser =
                            currentPlayerNormalized !== '' &&
                            occupant.normalizedName === currentPlayerNormalized;
                          const isBanned =
                            bannedNames.includes(
                              normalizeAsciiVietnamese(occupant.playerName),
                            ) || bannedDevices.includes(occupant.deviceId);
                          return (
                            <div
                              key={occupant.id}
                              className={`flex items-center justify-between rounded-lg border px-3.5 py-2 text-xs ${
                                isBanned
                                  ? 'border-red-600/80 bg-red-950/45 text-red-100'
                                  : isCurrentUser
                                    ? 'border-red-500/80 bg-red-950/35 text-white'
                                    : 'border-stone-800 bg-[#14141c] text-stone-200'
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                {isBanned ? (
                                  <Ban className="h-3.5 w-3.5 shrink-0 text-red-400" />
                                ) : (
                                  <UserCheck className="h-3.5 w-3.5 shrink-0 text-red-400" />
                                )}
                                <span className="truncate font-medium">
                                  Người chơi: {occupant.playerName}
                                </span>
                              </div>
                              <span className="shrink-0 font-mono-tabular text-[11px] font-semibold text-red-300">
                                {isBanned
                                  ? 'VI PHẠM — GIAN LẬN'
                                  : isCurrentUser
                                    ? 'Nhiệm vụ của bạn'
                                    : 'Đã khóa'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="mt-2 text-sm leading-relaxed text-stone-300">
                        {mission.summary}
                      </p>

                      {mission.collaborationNote && (
                        <div className="mt-3 rounded-lg border border-red-800/60 bg-red-950/30 p-3 text-xs leading-relaxed text-red-200">
                          {mission.collaborationNote}
                        </div>
                      )}

                      {/* Player Slots (at least 1 still open) */}
                      <div className="mt-4 space-y-2">
                        {Array.from({ length: mission.slots }).map(
                          (_, slotIdx) => {
                            const occupant = assignedPlayers[slotIdx];
                            const isCurrentUser =
                              occupant &&
                              currentPlayerNormalized !== '' &&
                              occupant.normalizedName ===
                                currentPlayerNormalized;
                            const isBanned =
                              occupant &&
                              (bannedNames.includes(
                                normalizeAsciiVietnamese(occupant.playerName),
                              ) ||
                                bannedDevices.includes(occupant.deviceId));

                            if (occupant) {
                              return (
                                <div
                                  key={occupant.id}
                                  className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm ${
                                    isBanned
                                      ? 'border-red-600/80 bg-red-950/50 text-red-100'
                                      : isCurrentUser
                                        ? 'border-red-500/80 bg-red-950/45 text-white'
                                        : 'border-stone-800 bg-[#16161f] text-stone-100'
                                  }`}
                                >
                                  <div className="flex min-w-0 items-center gap-2.5">
                                    {isBanned ? (
                                      <Ban className="h-4 w-4 shrink-0 text-red-400" />
                                    ) : (
                                      <UserCheck className="h-4 w-4 shrink-0 text-red-400" />
                                    )}
                                    <span className="truncate font-medium">
                                      Người chơi: {occupant.playerName}
                                    </span>
                                  </div>
                                  <span className="shrink-0 font-mono-tabular text-xs text-red-300">
                                    {isBanned
                                      ? 'VI PHẠM — GIAN LẬN'
                                      : isCurrentUser
                                        ? 'Nhiệm vụ của bạn'
                                        : 'Đã nhận'}
                                  </span>
                                </div>
                              );
                            }

                            return (
                              <div
                                key={`empty-${mission.id}-${slotIdx}`}
                                className="flex items-center justify-between rounded-lg border border-dashed border-stone-800 bg-[#08080c] px-3.5 py-2.5 text-xs text-stone-500"
                              >
                                <div className="flex items-center gap-2">
                                  <Users className="h-3.5 w-3.5 text-stone-600" />
                                  <span>
                                    Ô Người chơi #{slotIdx + 1} đang trống
                                  </span>
                                </div>
                                <span className="font-mono-tabular">
                                  Chờ quay
                                </span>
                              </div>
                            );
                          },
                        )}
                      </div>
                    </>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-800/70 pt-3.5">
                  <span className="text-xs text-stone-500">
                    {assignedPlayers.length > 0
                      ? REPORT_TO_LEADER_NOTICE
                      : 'Bấm xem gợi ý để chuẩn bị trước nội dung'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenHint(mission)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-700 bg-[#16161f] px-3 py-1.5 text-xs font-medium text-stone-200 transition-colors hover:border-red-500/70 hover:text-white whitespace-nowrap shrink-0"
                  >
                    <Lightbulb className="h-3.5 w-3.5 text-red-400" />
                    <span>Gợi ý làm bài</span>
                  </button>
                </div>
              </article>
            );
          },
        )}
      </div>
    </section>
  );
};
