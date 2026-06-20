import { PresetFilterID, Adjustments } from "../types";
import { PRESET_FILTERS } from "../lib/constants";
import { Sparkles, Check } from "lucide-react";

interface FilterPanelProps {
  lang: 'ar' | 'en';
  activeFilter: PresetFilterID;
  onChangeFilter: (filterId: PresetFilterID) => void;
  adjustments: Adjustments;
  onChangeAdjustments: (newAdjustments: Adjustments) => void;
}

export default function FilterPanel({
  lang,
  activeFilter,
  onChangeFilter,
  adjustments,
  onChangeAdjustments
}: FilterPanelProps) {
  const isAr = lang === 'ar';

  const applyPresetFilter = (filterId: PresetFilterID) => {
    onChangeFilter(filterId);
    
    // Find preset and apply its precise values
    const filter = PRESET_FILTERS.find(f => f.id === filterId);
    if (filter) {
      // Start with clean slate and replace with filter properties
      const defaultState: Adjustments = {
        brightness: 0,
        contrast: 0,
        saturation: 0,
        warmth: 0,
        exposure: 0,
        blur: 0,
        grayscale: 0,
        sepia: 0,
        invert: 0,
        hueRotate: 0
      };
      
      const mergedAdjustments = {
        ...defaultState,
        ...filter.adjustments
      };
      
      onChangeAdjustments(mergedAdjustments);
    }
  };

  return (
    <div className="flex flex-col gap-4 text-white p-2" id="filter-selection-panel">
      {/* Header title */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <Sparkles className="w-5 h-5 text-cyan-400" />
        <span className="font-bold text-sm font-display">
          {isAr ? "مرشحات وفلاتر ذكية جاهزة" : "Creative Preset Filters"}
        </span>
      </div>

      {/* Horizontally scrolling list of preset filters */}
      <div className="flex gap-3 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin scrollbar-thumb-slate-800">
        {PRESET_FILTERS.map((filter) => {
          const isActive = activeFilter === filter.id;
          
          return (
            <button
              key={filter.id}
              onClick={() => applyPresetFilter(filter.id)}
              className={`snap-start min-w-[100px] flex flex-col items-center gap-2 p-2.5 rounded-xl border transition-all hover:scale-102 ${
                isActive 
                  ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-cyan-500 shadow-md shadow-cyan-500/10' 
                  : 'bg-slate-900/40 border-slate-800 hover:bg-slate-800/40 hover:border-slate-700'
              }`}
            >
              {/* Filter preview circle/square simulation applying CSS filter effects */}
              <div 
                className="w-16 h-16 rounded-lg bg-cover bg-center overflow-hidden relative shadow"
                style={{
                  backgroundImage: `url('https://images.unsplash.com/photo-1472214222541-d510753a4907?auto=format&fit=crop&w=150&q=80')`
                }}
              >
                {/* Apply CSS filter dynamically on preview wrapper */}
                <div 
                  className={`w-full h-full bg-cover bg-center`}
                  style={{
                    backgroundImage: `url('https://images.unsplash.com/photo-1472214222541-d510753a4907?auto=format&fit=crop&w=150&q=80')`,
                    filter: `
                      brightness(${100 + (filter.adjustments.brightness || 0)}%) 
                      contrast(${100 + (filter.adjustments.contrast || 0)}%) 
                      saturate(${100 + (filter.adjustments.saturation || 0)}%) 
                      grayscale(${filter.adjustments.grayscale || 0}%) 
                      sepia(${filter.adjustments.sepia || 0}%) 
                      hue-rotate(${filter.adjustments.hueRotate || 0}deg)
                    `
                  }}
                />

                {isActive && (
                  <div className="absolute inset-0 bg-cyan-900/60 flex items-center justify-center backdrop-blur-3xs text-white">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                )}
              </div>

              {/* Filter Label Arabic & English */}
              <div className="text-center w-full">
                <p className="text-xs font-bold leading-tight truncate">
                  {isAr ? filter.nameAr : filter.nameEn}
                </p>
                <p className="text-[9px] text-slate-500 uppercase font-mono tracking-wider pt-0.5">
                  {filter.id}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
