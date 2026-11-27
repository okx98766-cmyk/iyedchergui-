import React from 'react';
import {PlacedSticker} from '../types/lunora';

interface StickerOverlayProps {
  stickers?: PlacedSticker[];
  onRemoveSticker?: (stickerId: string) => void;
}

export const StickerOverlay: React.FC<StickerOverlayProps> = ({
  stickers,
  onRemoveSticker,
}) => {
  if (!stickers || stickers.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {stickers.map((sticker) =>
        onRemoveSticker ? (
          <button
            key={sticker.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemoveSticker(sticker.id);
            }}
            title={`إزالة ملصق ${sticker.label}`}
            aria-label={`إزالة ملصق ${sticker.label}`}
            style={{
              left: `${sticker.x}%`,
              top: `${sticker.y}%`,
            }}
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4C2FC]/30 bg-[#140B26]/70 px-2 py-1 text-xl shadow-[0_6px_18px_rgba(10,5,20,0.65)] backdrop-blur-md transition-transform hover:scale-110 active:scale-95"
          >
            {sticker.emoji}
          </button>
        ) : (
          <span
            key={sticker.id}
            role="img"
            aria-label={sticker.label}
            style={{
              left: `${sticker.x}%`,
              top: `${sticker.y}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#160D2B]/55 px-2 py-0.5 text-lg shadow-[0_4px_14px_rgba(10,5,20,0.55)] backdrop-blur-sm"
          >
            {sticker.emoji}
          </span>
        )
      )}
    </div>
  );
};
