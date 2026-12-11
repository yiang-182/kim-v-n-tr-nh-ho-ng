import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lightbulb,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  FINAL_GROUP_DEADLINE,
  MISSION_MAP,
  PENALTY_NOTICE,
  REPORT_TO_LEADER_NOTICE,
  TOPIC_TITLE,
} from '../game/missions';
import type { PlayerAssignment } from '../game/engine';
import { LockedMissionCardImage } from './LockedMissionCardImage';

interface ResultModalProps {
  assignment: PlayerAssignment | null;
  onClose: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  assignment,
  onClose,
}) => {
  if (!assignment) return null;
  const mission = MISSION_MAP[assignment.missionId];
  if (!mission) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
      data-testid="result-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-red-600/80 bg-[#0b0b10] shadow-[0_0_60px_rgba(220,38,38,0.35)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông báo kết quả"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-stone-800 bg-[#14141c] text-stone-400 transition-colors hover:border-red-500 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="pr-10">
            <p className="font-mono-tabular text-xs font-semibold tracking-wider text-red-400 uppercase">
              Lệnh Phân Công Chính Thức · Người chơi: {assignment.playerName}
            </p>
            <h2
              id="result-modal-title"
              className="mt-1 font-display text-2xl font-bold tracking-wide text-white uppercase sm:text-3xl"
            >
              Nhiệm vụ {mission.order}: {mission.title}
            </h2>
            <p className="mt-0.5 text-xs text-stone-400">
              Đề tài: {TOPIC_TITLE} · {mission.sectionCode}
            </p>
          </div>

          {/* Single Locked Spooky Mission Image + Save Feature */}
          <div className="mt-4">
            <LockedMissionCardImage
              mission={mission}
              playerNames={[assignment.playerName]}
            />
          </div>

          {/* Deadline highlight */}
          <div className="mt-4 rounded-xl border border-amber-600/60 bg-amber-950/25 p-3.5 text-xs leading-relaxed text-amber-100 sm:text-sm">
            <div className="mb-1 flex items-center gap-2 font-semibold text-amber-300">
              <Clock className="h-4 w-4 shrink-0" />
              <span>Hạn hoàn thành: {mission.deadline}</span>
            </div>
            <p className="text-xs text-amber-200/90">
              {mission.deadlineReason} (Hạn chót chung toàn đội:{' '}
              {FINAL_GROUP_DEADLINE}).
            </p>
          </div>

          {/* Special collaboration note for task 5 / task 7 / task 3 */}
          {mission.collaborationNote && (
            <div className="mt-3 rounded-xl border border-red-500/70 bg-red-950/45 p-3.5 text-xs leading-relaxed text-red-100 sm:text-sm">
              <div className="mb-1 flex items-center gap-2 font-semibold text-red-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Yêu cầu phối hợp bắt buộc</span>
              </div>
              <p>{mission.collaborationNote}</p>
            </div>
          )}

          {/* Mandatory report & penalty instructions */}
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-800 bg-[#13131b] p-3 text-xs leading-relaxed text-stone-200">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-white">
                <CheckCircle2 className="h-4 w-4 text-red-400" />
                <span>Nghĩa vụ báo cáo</span>
              </div>
              <p>{REPORT_TO_LEADER_NOTICE}</p>
            </div>

            <div className="rounded-xl border border-red-900/70 bg-[#190c10] p-3 text-xs leading-relaxed text-red-200">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-red-300">
                <ShieldAlert className="h-4 w-4 text-red-400" />
                <span>Hình phạt vi phạm</span>
              </div>
              <p>{PENALTY_NOTICE}</p>
            </div>
          </div>

          {/* Gợi ý section */}
          <div className="mt-3.5 rounded-xl border border-stone-800 bg-[#111118] p-4">
            <div className="mb-2.5 flex items-center gap-2 font-display text-base font-semibold tracking-wide text-white uppercase">
              <Lightbulb className="h-4 w-4 text-red-400" />
              <span>Gợi ý thực hiện nhiệm vụ</span>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-stone-300 sm:text-sm">
              {mission.hints.map((hint, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="font-mono-tabular text-xs font-bold text-red-400 pt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{hint}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 border-t border-stone-800 pt-2.5">
              <div className="mb-1.5 text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
                Danh mục kiểm tra nhanh
              </div>
              <ul className="space-y-1 text-xs text-stone-300">
                {mission.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-red-400" aria-hidden="true">
                      •
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-stone-800/90 bg-[#09090e] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            data-testid="close-result-modal-btn"
            className="min-h-[44px] cursor-pointer rounded-lg bg-red-600 px-6 py-2.5 font-display text-base font-semibold tracking-wider text-white uppercase transition-colors hover:bg-red-500"
          >
            Đã Nhận Lệnh — Xem Bảng Chính
          </button>
        </div>
      </div>
    </div>
  );
};
