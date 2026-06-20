import { Palette, Trash2, Undo } from "lucide-react";

interface DrawingPanelProps {
  lang: 'ar' | 'en';
  brushColor: string;
  setBrushColor: (val: string) => void;
  brushSize: number;
  setBrushSize: (val: number) => void;
  brushOpacity: number;
  setBrushOpacity: (val: number) => void;
  drawPathsCount: number;
  onClearDrawingPaths: () => void;
  onUndoLastDrawingPath: () => void;
}

export default function DrawingPanel({
  lang,
  brushColor,
  setBrushColor,
  brushSize,
  setBrushSize,
  brushOpacity,
  setBrushOpacity,
  drawPathsCount,
  onClearDrawingPaths,
  onUndoLastDrawingPath
}: DrawingPanelProps) {
  const isAr = lang === 'ar';

  const defaultColors = [
    '#ef4444', // Red
    '#f97316', // Orange
    '#eab308', // Yellow
    '#22c55e', // Green
    '#3b82f6', // Blue
    '#ec4899', // Pink
    '#a855f7', // Purple
    '#06b6d4', // Cyan
    '#ffffff', // White
    '#0f172a', // Slate Dark
  ];

  return (
    <div className="flex flex-col gap-4 text-white p-2" id="brush-drawing-controls">
      {/* Panel header and clear buttons */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-2">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-cyan-400" />
          <span className="font-bold text-sm font-display">
            {isAr ? "الرسم وحياكة الألوان" : "Brush Drawing Tool"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={onUndoLastDrawingPath}
            disabled={drawPathsCount === 0}
            className="flex items-center gap-1 text-[10px] text-amber-400 disabled:opacity-40 hover:bg-slate-800/60 px-2 py-1 rounded border border-slate-800"
            title={isAr ? "تراجع عن آخر خطوة رسم" : "Undo last drawing line"}
          >
            <Undo className="w-3 h-3" />
            <span>{isAr ? "تراجع" : "Undo"}</span>
          </button>
          <button
            onClick={onClearDrawingPaths}
            disabled={drawPathsCount === 0}
            className="flex items-center gap-1 text-[10px] text-red-400 disabled:opacity-40 hover:bg-slate-800/60 px-2 py-1 rounded border border-slate-800"
            title={isAr ? "مسح الرسم بالكامل" : "Clear all drawings"}
          >
            <Trash2 className="w-3 h-3" />
            <span>{isAr ? "مسح الكل" : "Clear"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Color palette picker */}
        <div className="flex flex-col gap-2">
          <p className="text-xs text-slate-400 font-bold mb-1">
            {isAr ? "لون الفرشاة" : "Brush Color"}
          </p>
          <div className="flex flex-wrap gap-2 items-center">
            {defaultColors.map((color) => {
              const isSelected = brushColor === color;
              return (
                <button
                  key={color}
                  onClick={() => setBrushColor(color)}
                  style={{ backgroundColor: color }}
                  className={`w-7 h-7 rounded-full transition-all active:scale-90 border-2 ${
                    isSelected ? 'border-cyan-400 scale-110 shadow-lg' : 'border-slate-800 hover:border-slate-400'
                  }`}
                  title={color}
                />
              );
            })}
            
            {/* Direct selector color picker */}
            <div className="relative group w-7 h-7 rounded-full border-2 border-slate-700 bg-slate-800 flex items-center justify-center overflow-hidden hover:border-slate-400 transition-all cursor-pointer">
              <input
                type="color"
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
                className="absolute inset-0 w-20 h-20 -translate-x-3 -translate-y-3 cursor-pointer"
                title={isAr ? "اختر لون مخصص" : "Pick Custom Color"}
              />
              <span className="text-[10px] pointer-events-none text-slate-400 font-bold">＋</span>
            </div>
          </div>
        </div>

        {/* Brush Sliders */}
        <div className="flex flex-col gap-3">
          {/* Brush Size */}
          <div>
            <div className="flex justify-between items-center mb-1.5 text-xs">
              <span className="text-slate-400 font-bold">{isAr ? "حجم الفرشاة" : "Brush Size"}</span>
              <span className="font-mono text-cyan-400">{brushSize}px</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>

          {/* Opacity slider */}
          <div>
            <div className="flex justify-between items-center mb-1.5 text-xs">
              <span className="text-slate-400 font-bold">{isAr ? "شفافية الفرشاة" : "Opacity"}</span>
              <span className="font-mono text-cyan-400">{brushOpacity}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={brushOpacity}
              onChange={(e) => setBrushOpacity(Number(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>
        </div>
      </div>

      <div className="text-[10px] text-slate-500 leading-relaxed bg-slate-900/30 p-2 rounded-xl mt-1">
        💡 {isAr 
          ? "ارسم بإصبعك أو الماوس مباشرة فوق الصورة على مربع المعاينة. يتغير مقياس الرسم تلقائياً ليلائم حجم الأندرويد." 
          : "Draw with your mouse or finger directly on the image. Your drawings are fully responsive."}
      </div>
    </div>
  );
}
