import { FrameID } from "../types";
import { FRAMES } from "../lib/constants";
import { Frame, Check } from "lucide-react";

interface FramePanelProps {
  lang: 'ar' | 'en';
  activeFrame: FrameID;
  onChangeFrame: (frameId: FrameID) => void;
}

export default function FramePanel({
  lang,
  activeFrame,
  onChangeFrame
}: FramePanelProps) {
  const isAr = lang === 'ar';

  return (
    <div className="flex flex-col gap-4 text-white p-2" id="frame-decorations-panel">
      {/* Title */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <Frame className="w-5 h-5 text-cyan-400" />
        <span className="font-bold text-sm font-display">
          {isAr ? "إطارات وخلفيات فنية" : "Artistic Frames & Overlays"}
        </span>
      </div>

      {/* Frame cards list */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-[220px] overflow-y-auto pr-1">
        {FRAMES.map((f) => {
          const isActive = activeFrame === f.id;
          return (
            <button
              key={f.id}
              onClick={() => onChangeFrame(f.id)}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition-all hover:scale-102 ${
                isActive
                  ? 'bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-900 border-cyan-500 shadow-lg'
                  : 'bg-slate-900/40 border-slate-800 hover:bg-slate-800/40 hover:border-slate-700'
              }`}
            >
              {/* Frame representation icon */}
              <div className="w-12 h-10 border border-slate-700 bg-slate-950 flex items-center justify-center rounded-lg relative overflow-hidden">
                {/* Visual mockup helper */}
                {f.id === 'none' && <div className="w-8 h-6 bg-slate-800/60 rounded" />}
                {f.id === 'thin-white' && <div className="w-10 h-8 border-2 border-white rounded bg-slate-800/40" />}
                {f.id === 'bold-black' && <div className="w-10 h-8 border-4 border-slate-900 bg-slate-800/40" />}
                {f.id === 'neon' && <div className="w-10 h-8 border border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.5)] rounded bg-cyan-900/10" />}
                {f.id === 'vintage-wood' && <div className="w-10 h-8 border-4 border-amber-950 bg-amber-900/10" />}
                {f.id === 'polaroid' && <div className="w-8 h-8 border-t border-x border-b-4 border-white bg-slate-800/40" />}
                {f.id === 'classic-shadow' && <div className="w-8 h-6 shadow-md shadow-white/5 border border-white/10 rounded" />}

                {isActive && (
                  <div className="absolute right-0.5 bottom-0.5 bg-emerald-500 text-slate-950 rounded-full p-0.5">
                    <Check className="w-2.5 h-2.5 stroke-[4]" />
                  </div>
                )}
              </div>

              <div className="text-[11px] leading-tight font-bold">
                {isAr ? f.nameAr : f.nameEn}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
