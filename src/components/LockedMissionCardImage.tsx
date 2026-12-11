import React, { useEffect, useState } from 'react';
import { Download, Skull } from 'lucide-react';
import type { MissionDefinition } from '../game/missions';
import {
  downloadMissionCardDataUrl,
  renderMissionCardDataUrl,
} from '../utils/missionCardImage';

const FALLBACK_DOSSIER_IMG =
  '/src/assets/images/mission_blood_dossier_1796992305251.jpg';

interface LockedMissionCardImageProps {
  mission: MissionDefinition;
  playerNames: string[];
  compact?: boolean;
}

export const LockedMissionCardImage: React.FC<LockedMissionCardImageProps> = ({
  mission,
  playerNames,
  compact = false,
}) => {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [generating, setGenerating] = useState<boolean>(true);

  const playerKey = playerNames.join('|');

  useEffect(() => {
    let active = true;
    setGenerating(true);
    renderMissionCardDataUrl(mission, playerNames)
      .then((url) => {
        if (active && url) {
          setImageUrl(url);
        }
      })
      .finally(() => {
        if (active) setGenerating(false);
      });
    return () => {
      active = false;
    };
  }, [mission, playerKey]);

  const handleSave = () => {
    if (!imageUrl) return;
    downloadMissionCardDataUrl(
      imageUrl,
      mission.order,
      playerNames.join('-') || mission.shortTitle,
    );
  };

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-red-700/80 bg-[#080609] shadow-[0_0_32px_rgba(185,28,28,0.3)]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`Ảnh lệnh nhiệm vụ ${mission.order}: ${mission.title} — ${playerNames.join(', ')}`}
            referrerPolicy="no-referrer"
            data-testid={`locked-mission-image-${mission.id}`}
            className="block aspect-[4/3] w-full bg-[#060507] object-contain"
          />
        ) : (
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#080609]">
            <img
              src={FALLBACK_DOSSIER_IMG}
              alt={`Hồ sơ nhiệm vụ ${mission.title}`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 p-4 text-center">
              <Skull className="mb-2 h-8 w-8 text-red-500" />
              <div className="font-display text-lg font-bold text-white uppercase">
                {generating ? 'Đang niêm phong ảnh nhiệm vụ...' : mission.title}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-red-300/90">
          Nhiệm vụ đã khóa — Lưu ảnh này về máy làm bằng chứng
        </span>
        <button
          type="button"
          onClick={handleSave}
          disabled={!imageUrl}
          data-testid={`save-mission-image-btn-${mission.id}`}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-red-600/80 bg-red-950/60 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Lưu Ảnh Nhiệm Vụ (.PNG)</span>
        </button>
      </div>
    </div>
  );
};
