import React, { useRef, useState, useEffect } from "react";
import { 
  Trash2, 
  RotateCw, 
  Type, 
  Smile, 
  Image as ImageIcon, 
  Camera, 
  Sparkles,
  Info,
  Upload
} from "lucide-react";
import { 
  Adjustments, 
  DrawPath, 
  TextItem, 
  StickerItem, 
  FrameID 
} from "../types";
import { FRAMES, DEMO_IMAGES } from "../lib/constants";

interface EditorCanvasProps {
  lang: 'ar' | 'en';
  image: string | null;
  adjustments: Adjustments;
  activeFrame: FrameID;
  drawPaths: DrawPath[];
  texts: TextItem[];
  stickers: StickerItem[];
  activeTab: string;
  
  // Modifiers
  onImageChange: (image: string | null) => void;
  onUpdateTexts: (texts: TextItem[]) => void;
  onUpdateStickers: (stickers: StickerItem[]) => void;
  onAddDrawPath: (path: DrawPath) => void;
  
  // Selection
  selectedTextId: string | null;
  setSelectedTextId: (id: string | null) => void;
  selectedStickerId: string | null;
  setSelectedStickerId: (id: string | null) => void;
  
  // Brush config
  brushColor: string;
  brushSize: number;
  brushOpacity: number;
  
  // Custom container ref
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export default function EditorCanvas({
  lang,
  image,
  adjustments,
  activeFrame,
  drawPaths,
  texts,
  stickers,
  activeTab,
  onImageChange,
  onUpdateTexts,
  onUpdateStickers,
  onAddDrawPath,
  selectedTextId,
  setSelectedTextId,
  selectedStickerId,
  setSelectedStickerId,
  brushColor,
  brushSize,
  brushOpacity,
  containerRef
}: EditorCanvasProps) {
  const isAr = lang === 'ar';
  const imgRef = useRef<HTMLImageElement | null>(null);
  const drawingSvgRef = useRef<SVGSVGElement | null>(null);
  
  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPathPoints, setCurrentPathPoints] = useState<{ x: number; y: number }[]>([]);
  
  // Drag states for items
  const [draggingItemId, setDraggingItemId] = useState<string | null>(null);
  const [draggingItemType, setDraggingItemType] = useState<'text' | 'sticker' | null>(null);
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });

  // Reset selected bounds when clicking outside
  const handleCanvasClick = (e: React.MouseEvent) => {
    if (activeTab === 'draw') return;
    
    // Check if clicked element is an interactive item
    const target = e.target as HTMLElement;
    if (target.closest('.interactive-item')) return;
    
    setSelectedTextId(null);
    setSelectedStickerId(null);
  };

  // Convert adjustments to CSS Filter String
  const getFilterCSS = () => {
    const {
      brightness,
      contrast,
      saturation,
      blur,
      grayscale,
      sepia,
      invert,
      hueRotate,
      exposure
    } = adjustments;

    // Map exposure directly as a boost to brightness and moderate contrast tweak
    const computedBrightness = 100 + brightness + (exposure * 0.7);
    const computedContrast = 100 + contrast + (exposure * 0.2);
    const computedSaturation = 100 + saturation;

    return `
      brightness(${computedBrightness}%) 
      contrast(${computedContrast}%) 
      saturate(${computedSaturation}%) 
      blur(${blur}px) 
      grayscale(${grayscale}%) 
      sepia(${sepia}%) 
      invert(${invert}%) 
      hue-rotate(${hueRotate}deg)
    `.replace(/\s+/g, ' ').trim();
  };

  // Warmth filter overlay color mapping
  const getWarmthOverlayStyle = (): React.CSSProperties => {
    const { warmth } = adjustments;
    if (warmth === 0) return {};
    
    const isWarm = warmth > 0;
    const opacity = Math.min(0.4, Math.abs(warmth) / 300);
    // Orange for positive warmth, Cool Blue for negative warmth
    const color = isWarm ? '251, 146, 60' : '96, 165, 250';
    
    return {
      backgroundColor: `rgba(${color}, ${opacity})`,
      mixBlendMode: isWarm ? 'color-burn' : 'multiply'
    };
  };

  // Drag and drop image loading from outside
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onImageChange(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Compute SVG / canvas coordinates from pointer coordinates
  const getRelativeCoords = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawingSvgRef.current) return { x: 0, y: 0 };
    const rect = drawingSvgRef.current.getBoundingClientRect();
    
    let clientX = 0;
    let clientY = 0;
    
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    // Relative coordinates by percentage 0-100 for responsive stability
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    
    return { x, y };
  };

  // Drawing event controls
  const handleDrawingStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (activeTab !== 'draw') return;
    e.preventDefault();
    setIsDrawing(true);
    const coords = getRelativeCoords(e);
    setCurrentPathPoints([coords]);
  };

  const handleDrawingMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || activeTab !== 'draw') return;
    e.preventDefault();
    const coords = getRelativeCoords(e);
    setCurrentPathPoints(prev => [...prev, coords]);
  };

  const handleDrawingEnd = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    
    if (currentPathPoints.length > 1) {
      onAddDrawPath({
        points: currentPathPoints,
        color: brushColor,
        size: brushSize,
        opacity: brushOpacity / 100
      });
    }
    setCurrentPathPoints([]);
  };

  // Draggable Items logic (Text and Stickers)
  const handleItemDragStart = (
    e: React.MouseEvent, 
    id: string, 
    type: 'text' | 'sticker'
  ) => {
    e.stopPropagation();
    if (activeTab === 'draw') return;
    
    setDraggingItemId(id);
    setDraggingItemType(type);
    
    if (type === 'text') setSelectedTextId(id);
    else setSelectedStickerId(id);

    setDragStartPos({ x: e.clientX, y: e.clientY });
  };

  const handleItemDragMove = (e: MouseEvent) => {
    if (!draggingItemId || !draggingItemType || !drawingSvgRef.current) return;
    
    const rect = drawingSvgRef.current.getBoundingClientRect();
    const deltaX = ((e.clientX - dragStartPos.x) / rect.width) * 100;
    const deltaY = ((e.clientY - dragStartPos.y) / rect.height) * 100;
    
    if (draggingItemType === 'text') {
      const updated = texts.map(t => {
        if (t.id === draggingItemId) {
          return {
            ...t,
            x: Math.max(0, Math.min(100, t.x + deltaX)),
            y: Math.max(0, Math.min(100, t.y + deltaY))
          };
        }
        return t;
      });
      onUpdateTexts(updated);
    } else {
      const updated = stickers.map(s => {
        if (s.id === draggingItemId) {
          return {
            ...s,
            x: Math.max(0, Math.min(100, s.x + deltaX)),
            y: Math.max(0, Math.min(100, s.y + deltaY))
          };
        }
        return s;
      });
      onUpdateStickers(updated);
    }
    
    setDragStartPos({ x: e.clientX, y: e.clientY });
  };

  const handleItemDragEnd = () => {
    setDraggingItemId(null);
    setDraggingItemType(null);
  };

  useEffect(() => {
    if (draggingItemId) {
      window.addEventListener('mousemove', handleItemDragMove);
      window.addEventListener('mouseup', handleItemDragEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleItemDragMove);
      window.removeEventListener('mouseup', handleItemDragEnd);
    };
  }, [draggingItemId, dragStartPos]);

  // Rotator modifiers
  const handleItemRotate = (e: React.MouseEvent, id: string, type: 'text' | 'sticker') => {
    e.stopPropagation();
    if (type === 'text') {
      const updated = texts.map(t => t.id === id ? { ...t, rotation: (t.rotation + 45) % 360 } : t);
      onUpdateTexts(updated);
    } else {
      const updated = stickers.map(s => s.id === id ? { ...s, rotation: (s.rotation + 45) % 360 } : s);
      onUpdateStickers(updated);
    }
  };

  // Resize modifiers
  const handleItemResize = (e: React.MouseEvent, id: string, type: 'text' | 'sticker', direction: 'up' | 'down') => {
    e.stopPropagation();
    const factor = direction === 'up' ? 1.15 : 0.85;
    if (type === 'text') {
      const updated = texts.map(t => t.id === id ? { ...t, size: Math.max(10, Math.min(120, Math.round(t.size * factor))) } : t);
      onUpdateTexts(updated);
    } else {
      const updated = stickers.map(s => s.id === id ? { ...s, size: Math.max(14, Math.min(150, Math.round(s.size * factor))) } : s);
      onUpdateStickers(updated);
    }
  };

  // Delete labels
  const handleItemDelete = (e: React.MouseEvent, id: string, type: 'text' | 'sticker') => {
    e.stopPropagation();
    if (type === 'text') {
      onUpdateTexts(texts.filter(t => t.id !== id));
      setSelectedTextId(null);
    } else {
      onUpdateStickers(stickers.filter(s => s.id !== id));
      setSelectedStickerId(null);
    }
  };

  // Convert coordinate path points list to SVG path string
  const drawPathToSvgD = (path: DrawPath) => {
    if (path.points.length === 0) return '';
    let d = `M ${path.points[0].x} ${path.points[0].y}`;
    for (let i = 1; i < path.points.length; i++) {
      d += ` L ${path.points[i].x} ${path.points[i].y}`;
    }
    return d;
  };

  const activeFrameData = FRAMES.find(f => f.id === activeFrame) || FRAMES[0];

  return (
    <div 
      className="flex-1 bg-slate-950 flex items-center justify-center p-4 min-h-[380px] lg:min-h-[480px] select-none"
      onClick={handleCanvasClick}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      id="root-canvas-container"
    >
      {image ? (
        <div 
          ref={containerRef}
          className={`relative max-w-full max-h-[70vh] aspect-auto flex items-center justify-center transition-all bg-black rounded-lg overflow-hidden ${activeFrameData.className}`}
          id="editor-canvas-stage"
        >
          {/* Main Visual Image Layer */}
          <img
            ref={imgRef}
            src={image}
            alt="Source photo to edit"
            style={{ filter: getFilterCSS() }}
            className="pointer-events-none max-w-full max-h-[66vh] object-contain select-none"
            id="editor-src-image"
          />

          {/* Warmth & Temperature Translucent Layer */}
          <div 
            className="absolute inset-0 pointer-events-none"
            style={getWarmthOverlayStyle()}
          />

          {/* Drawing & Interactions Overlay Layer */}
          <svg
            ref={drawingSvgRef}
            className={`absolute inset-0 w-full h-full ${activeTab === 'draw' ? 'cursor-brush' : 'pointer-events-auto'}`}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            onMouseDown={handleDrawingStart}
            onMouseMove={handleDrawingMove}
            onMouseUp={handleDrawingEnd}
            onMouseLeave={handleDrawingEnd}
            onTouchStart={handleDrawingStart}
            onTouchMove={handleDrawingMove}
            onTouchEnd={handleDrawingEnd}
            id="editor-overlay-svg"
          >
            {/* Saved Drawing Paths */}
            {drawPaths.map((p, idx) => (
              <path
                key={idx}
                d={drawPathToSvgD(p)}
                stroke={p.color}
                strokeWidth={p.size / 10}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                opacity={p.opacity}
              />
            ))}

            {/* Current Active Drawing Path */}
            {currentPathPoints.length > 1 && (
              <path
                d={drawPathToSvgD({
                  points: currentPathPoints,
                  color: brushColor,
                  size: brushSize,
                  opacity: brushOpacity / 100
                })}
                stroke={brushColor}
                strokeWidth={brushSize / 10}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                opacity={brushOpacity / 100}
              />
            )}
          </svg>

          {/* Render Vector Emojis / Stickers */}
          {stickers.map((s) => {
            const isSelected = selectedStickerId === s.id;
            return (
              <div
                key={s.id}
                onMouseDown={(e) => handleItemDragStart(e, s.id, 'sticker')}
                style={{
                  left: `${s.x}%`,
                  top: `${s.y}%`,
                  transform: `translate(-50%, -50%) rotate(${s.rotation}deg)`,
                  fontSize: `${s.size}px`,
                }}
                className={`absolute interactive-item cursor-grab active:cursor-grabbing select-none ${
                  isSelected ? 'ring-2 ring-cyan-400 p-1 bg-slate-900/40 rounded-lg backdrop-blur-xs z-30' : 'z-20'
                }`}
              >
                {s.emoji}

                {/* Vector Sticker Utility Controls */}
                {isSelected && activeTab !== 'draw' && (
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 flex items-center bg-slate-900 text-white rounded-md shadow-lg border border-slate-700 p-0.5 gap-1 text-[10px]">
                    <button
                      onClick={(e) => handleItemResize(e, s.id, 'sticker', 'up')}
                      className="p-1 hover:bg-slate-800 rounded text-cyan-400 font-bold"
                      title={isAr ? "تكبير" : "Enlarge"}
                    >
                      +
                    </button>
                    <button
                      onClick={(e) => handleItemResize(e, s.id, 'sticker', 'down')}
                      className="p-1 hover:bg-slate-800 rounded text-cyan-400 font-bold"
                      title={isAr ? "تصغير" : "Shrink"}
                    >
                      -
                    </button>
                    <button
                      onClick={(e) => handleItemRotate(e, s.id, 'sticker')}
                      className="p-1 hover:bg-slate-800 rounded text-amber-400"
                      title={isAr ? "تدوير" : "Rotate"}
                    >
                      <RotateCw className="w-2.5 h-2.5" />
                    </button>
                    <button
                      onClick={(e) => handleItemDelete(e, s.id, 'sticker')}
                      className="p-1 hover:bg-red-950 rounded text-red-400"
                      title={isAr ? "حذف" : "Remove"}
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {/* Render Custom Draggable Texts */}
          {texts.map((t) => {
            const isSelected = selectedTextId === t.id;
            return (
              <div
                key={t.id}
                onMouseDown={(e) => handleItemDragStart(e, t.id, 'text')}
                style={{
                  left: `${t.x}%`,
                  top: `${t.y}%`,
                  color: t.color,
                  transform: `translate(-50%, -50%) rotate(${t.rotation}deg)`,
                  fontSize: `${t.size}px`,
                }}
                className={`absolute interactive-item cursor-grab active:cursor-grabbing font-bold font-display px-2 py-1 leading-tight text-center whitespace-pre select-none ${
                  isSelected ? 'outline-dashed outline-2 outline-cyan-400 bg-slate-900/60 rounded backdrop-blur-xs z-30' : 'z-20'
                }`}
              >
                {t.text}

                {/* Vector Text Utility Controls */}
                {isSelected && activeTab !== 'draw' && (
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 flex items-center bg-slate-900 text-white rounded-md shadow-lg border border-slate-700 p-0.5 gap-1 text-[10px]">
                    <button
                      onClick={(e) => handleItemResize(e, t.id, 'text', 'up')}
                      className="p-1 hover:bg-slate-800 rounded text-cyan-400 font-bold"
                      title={isAr ? "تكبير الخط" : "Larger Font"}
                    >
                      +
                    </button>
                    <button
                      onClick={(e) => handleItemResize(e, t.id, 'text', 'down')}
                      className="p-1 hover:bg-slate-800 rounded text-cyan-400 font-bold"
                      title={isAr ? "تصغير الخط" : "Smaller Font"}
                    >
                      -
                    </button>
                    <button
                      onClick={(e) => handleItemRotate(e, t.id, 'text')}
                      className="p-1 hover:bg-slate-800 rounded text-amber-400"
                      title={isAr ? "تدوير" : "Rotate"}
                    >
                      <RotateCw className="w-2.5 h-2.5" />
                    </button>
                    <button
                      onClick={(e) => handleItemDelete(e, t.id, 'text')}
                      className="p-1 hover:bg-red-950 rounded text-red-400"
                      title={isAr ? "حذف" : "Remove"}
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State with Drag/Upload Options */
        <div 
          className="max-w-md w-full border-2 border-dashed border-slate-700 rounded-2xl p-8 bg-slate-900/40 backdrop-blur-sm flex flex-col items-center justify-center text-center transition-all hover:border-cyan-500/50"
          id="canvas-upload-card"
        >
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center shadow-lg text-cyan-400 mb-4 animate-soft-pulse">
            <ImageIcon className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold font-display text-white mb-2">
            {isAr ? "ابدأ بتعديل صورتك الآن مجاناً" : "Start editing your photo for free"}
          </h3>
          <p className="text-xs text-slate-400 mb-5 max-w-xs leading-relaxed">
            {isAr 
              ? "اسحب صورتك هنا وأفلتها، أو اخترها من ملفات جهاز الأندرويد، أو استخدم الكاميرا مباشرة." 
              : "Drag and drop your image here, choose from your storage, or use your live camera."}
          </p>
          
          <div className="flex flex-col gap-2 w-full max-w-[240px]">
            <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-slate-950 font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all active:scale-95">
              <Upload className="w-4 h-4" />
              <span>{isAr ? "تصفح الصور" : "Browse Files"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="my-6 flex items-center justify-center gap-3 w-full">
            <div className="h-[1px] bg-slate-800 flex-1"></div>
            <span className="text-[10px] text-slate-500 font-mono uppercase">
              {isAr ? "أو جرب صورة عينة" : "Or Try Demo Photo"}
            </span>
            <div className="h-[1px] bg-slate-800 flex-1"></div>
          </div>

          {/* Quick Demo Pre-designed Images selection */}
          <div className="grid grid-cols-3 gap-2.5 w-full">
            {DEMO_IMAGES.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onImageChange(img.url)}
                className="group relative h-16 overflow-hidden rounded-lg bg-slate-800 border border-slate-700/50 hover:border-cyan-500 transition-all shadow"
              >
                <img
                  src={img.url}
                  alt={img.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110 opacity-70 group-hover:opacity-100"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-x-0 bottom-0 bg-slate-950/70 py-0.5 px-1 truncate">
                  <span className="text-[9px] text-slate-300 font-sans font-medium">
                    {isAr ? img.name : ['NYC', 'Nature', 'Sunset'][idx]}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-1.5 p-2 bg-cyan-950/20 border border-cyan-800/20 rounded-lg text-slate-400 text-[10px] leading-relaxed max-w-sm">
            <Info className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              {isAr 
                ? "تأثير الفلاتر والرسم وإضافة الملصقات يتم إجراؤه بسلاسة على المتصفح بشكل فوري ومجاني." 
                : "All edits, filters and drawing happen client-side immediately in high quality."}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
