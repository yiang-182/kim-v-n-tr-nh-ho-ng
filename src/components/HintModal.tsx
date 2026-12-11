import React from 'react';
import { AlertTriangle, Clock, Lightbulb, X } from 'lucide-react';
import {
  FINAL_GROUP_DEADLINE,
  TOPIC_TITLE,
  type MissionDefinition,
} from '../game/missions';

interface HintModalProps {
  mission: MissionDefinition | null;
  onClose: () => void;
}

export const HintModal: React.FC<HintModalProps> = ({ mission, onClose }) => {
  if (!mission) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hint-modal-title"
      data-testid="hint-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-red-900/80 bg-[#0b0b10] p-6 shadow-[0_0_48px_rgba(185,28,28,0.28)] sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bảng gợi ý"
          className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-stone-800 bg-[#14141c] text-stone-400 transition-colors hover:border-red-500 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="pr-10">
          <div className="flex items-center gap-2 text-xs font-mono-tabular text-red-400">
            <Lightbulb className="h-4 w-4" />
            <span>
              Gợi ý · Nhiệm vụ {mission.order} ({mission.sectionCode})
            </span>
          </div>
          <h2
            id="hint-modal-title"
            className="mt-1.5 font-display text-2xl font-bold tracking-wide text-white uppercase sm:text-3xl"
          >
            {mission.title}
          </h2>
          <p className="mt-1 text-xs text-stone-400">
            Chủ đề Ngữ văn: {TOPIC_TITLE}
          </p>
        </div>

        <div className="mt-4 rounded-xl border border-amber-700/60 bg-amber-950/25 p-3.5 text-xs leading-relaxed text-amber-100">
          <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-300">
            <Clock className="h-4 w-4 shrink-0" />
            <span>Thời hạn: {mission.deadline}</span>
          </div>
          <p className="text-amber-200/90">
            {mission.deadlineReason} (Chốt toàn nhóm: {FINAL_GROUP_DEADLINE}).
          </p>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-stone-300">
          {mission.summary}
        </p>

        {mission.collaborationNote && (
          <div className="mt-4 rounded-xl border border-red-700/70 bg-red-950/35 p-3.5 text-sm leading-relaxed text-red-100">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-red-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Lưu ý hợp tác</span>
            </div>
            <p>{mission.collaborationNote}</p>
          </div>
        )}

        <div className="mt-5 space-y-3 rounded-xl border border-stone-800 bg-[#121219] p-4">
          <h3 className="font-display text-base font-semibold tracking-wide text-white uppercase">
            Định hướng nội dung (Kiến thức Ngữ văn 10–12)
          </h3>
          <ul className="space-y-2.5 text-sm leading-relaxed text-stone-300">
            {mission.hints.map((hint, idx) => (
              <li key={idx} className="flex gap-2.5">
                <span className="font-mono-tabular text-xs font-bold text-red-400 pt-1">
                  0{idx + 1}.
                </span>
                <span>{hint}</span>
              </li>
            ))}
          </ul>

          <div className="border-t border-stone-800 pt-3">
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-stone-400">
              Tiêu chí cần đạt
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

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] cursor-pointer rounded-lg border border-stone-700 bg-[#181822] px-5 py-2 text-sm font-medium text-white transition-colors hover:border-red-500"
          >
            Đóng gợi ý
          </button>
        </div>
      </div>
    </div>
  );
};
