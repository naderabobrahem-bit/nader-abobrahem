import { Adjustments } from "../types";
import { Sliders, RotateCcw, Sun, Contrast, Droplets, Flame, Sparkles, EyeOff, Radio } from "lucide-react";

interface AdjustPanelProps {
  lang: 'ar' | 'en';
  adjustments: Adjustments;
  onChangeAdjustments: (newAdjustments: Adjustments) => void;
}

export default function AdjustPanel({
  lang,
  adjustments,
  onChangeAdjustments
}: AdjustPanelProps) {
  const isAr = lang === 'ar';

  const updateField = (key: keyof Adjustments, value: number) => {
    onChangeAdjustments({
      ...adjustments,
      [key]: value
    });
  };

  const handleResetField = (key: keyof Adjustments) => {
    const defaults: Adjustments = {
      brightness: 0,
      contrast: 0,
      saturation: 0,
      warmth: 0,
      exposure: 0,
      blur: 0,
      grayscale: 0,
      sepia: 0,
      invert: 0,
      hueRotate: 0,
    };
    updateField(key, defaults[key]);
  };

  interface AdjustmentControl {
    key: keyof Adjustments;
    labelAr: string;
    labelEn: string;
    min: number;
    max: number;
    unit: string;
    icon: any;
    color: string;
  }

  const controls: AdjustmentControl[] = [
    { key: 'brightness', labelAr: "السطوع", labelEn: "Brightness", min: -100, max: 100, unit: "%", icon: Sun, color: "text-amber-400" },
    { key: 'contrast', labelAr: "التباين", labelEn: "Contrast", min: -100, max: 100, unit: "%", icon: Contrast, color: "text-orange-400" },
    { key: 'saturation', labelAr: "تشبع الألوان", labelEn: "Saturation", min: -100, max: 100, unit: "%", icon: Droplets, color: "text-emerald-400" },
    { key: 'warmth', labelAr: "حرارة اللون", labelEn: "Temperature", min: -100, max: 100, unit: "%", icon: Flame, color: "text-rose-400" },
    { key: 'exposure', labelAr: "التعرض الضوئي", labelEn: "Exposure", min: -100, max: 100, unit: "%", icon: Sparkles, color: "text-yellow-300" },
    { key: 'blur', labelAr: "تغبيش وضبابية", labelEn: "Gaussian Blur", min: 0, max: 15, unit: "px", icon: EyeOff, color: "text-indigo-400" },
    { key: 'grayscale', labelAr: "أبيض وأسود", labelEn: "Grayscale", min: 0, max: 100, unit: "%", icon: Sliders, color: "text-stone-400" },
    { key: 'sepia', labelAr: "عتيق (سيبيا)", labelEn: "Sepia", min: 0, max: 100, unit: "%", icon: Sliders, color: "text-yellow-600" },
    { key: 'invert', labelAr: "عكس الألوان", labelEn: "Invert Colors", min: 0, max: 100, unit: "%", icon: Sliders, color: "text-purple-400" },
    { key: 'hueRotate', labelAr: "درجة اللون", labelEn: "Hue Rotate", min: -180, max: 180, unit: "°", icon: Radio, color: "text-cyan-400" },
  ];

  return (
    <div className="flex flex-col gap-4 text-white p-2" id="adjustment-controls-panel">
      {/* Panel header instructions */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-cyan-400" />
          <span className="font-bold text-sm font-display">
            {isAr ? "أدوات الضبط المتطورة" : "Advanced Adjustments"}
          </span>
        </div>
        <button
          onClick={() => {
            onChangeAdjustments({
              brightness: 0,
              contrast: 0,
              saturation: 0,
              warmth: 0,
              exposure: 0,
              blur: 0,
              grayscale: 0,
              sepia: 0,
              invert: 0,
              hueRotate: 0,
            });
          }}
          className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-white transition-all bg-slate-800/40 px-2 py-1 rounded"
          title={isAr ? "تصفير كل القيم" : "Reset all sliders"}
        >
          <RotateCcw className="w-3 h-3" />
          <span>{isAr ? "إعادة تعيين الكل" : "Reset All"}</span>
        </button>
      </div>

      {/* Grid structure of sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
        {controls.map((control) => {
          const IconComponent = control.icon;
          const val = adjustments[control.key];
          const isModified = val !== (control.key === 'blur' || control.key === 'grayscale' || control.key === 'sepia' || control.key === 'invert' ? 0 : 0);
          
          return (
            <div 
              key={control.key} 
              className={`p-3 rounded-xl transition-all border ${
                isModified 
                  ? 'bg-slate-800/60 border-cyan-500/20 shadow-[0_2px_8px_rgba(6,182,212,0.05)]' 
                  : 'bg-slate-900/30 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <IconComponent className={`w-4 h-4 ${control.color}`} />
                  <span className="text-xs font-semibold">
                    {isAr ? control.labelAr : control.labelEn}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-medium text-slate-300">
                    {val > 0 ? `+${val}` : val}
                    <span className="text-[10px] text-slate-500 ml-0.5">{control.unit}</span>
                  </span>
                  {isModified && (
                    <button
                      type="button"
                      onClick={() => handleResetField(control.key)}
                      className="p-0.5 rounded hover:bg-slate-700 text-slate-500 hover:text-slate-300 transition-colors"
                      title={isAr ? "تصفير المنزلق" : "Reset slider"}
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              </div>

              <input
                type="range"
                min={control.min}
                max={control.max}
                value={val}
                onChange={(e) => updateField(control.key, Number(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
