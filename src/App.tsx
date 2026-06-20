import { useState, useRef, useEffect } from "react";
import { 
  Sliders, 
  Sparkles, 
  Palette, 
  Smile, 
  Type, 
  Frame, 
  Undo,
  Redo,
  RefreshCw,
  Camera,
  Check,
  X,
  Smartphone,
  CheckCircle,
  AlertCircle,
  Music
} from "lucide-react";
import AppHeader from "./components/AppHeader";
import EditorCanvas from "./components/EditorCanvas";
import AdjustPanel from "./components/AdjustPanel";
import FilterPanel from "./components/FilterPanel";
import DrawingPanel from "./components/DrawingPanel";
import TextStickerPanel from "./components/TextStickerPanel";
import FramePanel from "./components/FramePanel";
import AIPanel from "./components/AIPanel";
import MusicPanel from "./components/MusicPanel";
// @ts-ignore
import appBg from "./assets/images/app_dark_bg_1781991171377.jpg";

import { 
  Adjustments, 
  PresetFilterID, 
  FrameID, 
  DrawPath, 
  TextItem, 
  StickerItem, 
  ImageEditorState 
} from "./types";

const INITIAL_ADJUSTMENTS: Adjustments = {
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

export default function App() {
  // Localization: 'ar' (Arabic is default as requested) or 'en' (English)
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const isAr = lang === 'ar';

  // Layout View Mode: Toggle between responsive simulated phone shell vs standard widescreen layout
  const [isMobileFrame, setIsMobileFrame] = useState(true);

  // Core Editor states
  const [image, setImage] = useState<string | null>(null);
  const [adjustments, setAdjustments] = useState<Adjustments>(INITIAL_ADJUSTMENTS);
  const [activeFilter, setActiveFilter] = useState<PresetFilterID>('none');
  const [activeFrame, setActiveFrame] = useState<FrameID>('none');
  const [drawPaths, setDrawPaths] = useState<DrawPath[]>([]);
  const [texts, setTexts] = useState<TextItem[]>([]);
  const [stickers, setStickers] = useState<StickerItem[]>([]);

  // Selection states
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);

  // Active Tool Tab
  const [activeTab, setActiveTab] = useState<'adjust' | 'filter' | 'draw' | 'text' | 'frame' | 'ai' | 'music'>('adjust');

  // Brush styling
  const [brushColor, setBrushColor] = useState<string>("#ef4444");
  const [brushSize, setBrushSize] = useState<number>(10);
  const [brushOpacity, setBrushOpacity] = useState<number>(100);

  // Loading/Operation states
  const [isSaving, setIsSaving] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Hidden native file and camera triggers
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Undo/Redo historical state machine
  const [history, setHistory] = useState<ImageEditorState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Record current snapshot into history
  const saveToHistory = (
    currentImage: string | null,
    currentAdjusts: Adjustments,
    currentFilter: PresetFilterID,
    currentFrame: FrameID,
    currentDraws: DrawPath[],
    currentTexts: TextItem[],
    currentStickers: StickerItem[]
  ) => {
    const currentState: ImageEditorState = {
      image: currentImage,
      adjustments: { ...currentAdjusts },
      activeFilter: currentFilter,
      activeFrame: currentFrame,
      drawPaths: [...currentDraws],
      texts: [...currentTexts],
      stickers: [...currentStickers]
    };

    // Remove any redone revisions if we make new edits mid-way
    const updatedHistory = history.slice(0, historyIndex + 1);
    setHistory([...updatedHistory, currentState]);
    setHistoryIndex(updatedHistory.length);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const state = history[prevIndex];
      setHistoryIndex(prevIndex);
      
      // Load values
      setAdjustments(state.adjustments);
      setActiveFilter(state.activeFilter);
      setActiveFrame(state.activeFrame);
      setDrawPaths(state.drawPaths);
      setTexts(state.texts);
      setStickers(state.stickers);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const state = history[nextIndex];
      setHistoryIndex(nextIndex);
      
      // Load values
      setAdjustments(state.adjustments);
      setActiveFilter(state.activeFilter);
      setActiveFrame(state.activeFrame);
      setDrawPaths(state.drawPaths);
      setTexts(state.texts);
      setStickers(state.stickers);
    }
  };

  // Listen to mouseUp of sliders or changes of modifiers elements to save state
  const pushModificationSnapshot = (
    newAdjusts = adjustments,
    newFilter = activeFilter,
    newFrame = activeFrame,
    newPaths = drawPaths,
    newTexts = texts,
    newStickers = stickers
  ) => {
    saveToHistory(image, newAdjusts, newFilter, newFrame, newPaths, newTexts, newStickers);
  };

  // Reset editor
  const handleReset = () => {
    setAdjustments(INITIAL_ADJUSTMENTS);
    setActiveFilter('none');
    setActiveFrame('none');
    setDrawPaths([]);
    setTexts([]);
    setStickers([]);
    setSelectedTextId(null);
    setSelectedStickerId(null);
    pushModificationSnapshot(INITIAL_ADJUSTMENTS, 'none', 'none', [], [], []);
    showToast(isAr ? "تم إعادة تعيين كافة التعديلات!" : "All edits resetted!");
  };

  // Handle Image loaded/changed
  const handleImageChange = (newImage: string | null) => {
    setImage(newImage);
    setAdjustments(INITIAL_ADJUSTMENTS);
    setActiveFilter('none');
    setActiveFrame('none');
    setDrawPaths([]);
    setTexts([]);
    setStickers([]);
    setSelectedTextId(null);
    setSelectedStickerId(null);

    if (newImage) {
      // Seed initial history
      const initialState: ImageEditorState = {
        image: newImage,
        adjustments: INITIAL_ADJUSTMENTS,
        activeFilter: 'none',
        activeFrame: 'none',
        drawPaths: [],
        texts: [],
        stickers: []
      };
      setHistory([initialState]);
      setHistoryIndex(0);
    } else {
      setHistory([]);
      setHistoryIndex(-1);
    }
  };

  // Utilities for Toast notification alerts
  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => {
      setSuccessToast(null);
    }, 4000);
  };

  // Master Canvas Rendering & High Resolution Exporter!
  const handleDownload = async () => {
    if (!image) return;
    setIsSaving(true);
    showToast(isAr ? "جاري دمج الفلاتر وتصدير الصورة بجودة فائقة..." : "Composing filters and exporting in high definition...");

    try {
      const srcImg = new Image();
      // Allow loading CORS Unsplash demo images safely
      srcImg.crossOrigin = "anonymous";
      srcImg.src = image;

      await new Promise((resolve, reject) => {
        srcImg.onload = resolve;
        srcImg.onerror = reject;
      });

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize canvas context.");

      // Set dimensions to exact full high-resolution of original image!
      const width = srcImg.naturalWidth;
      const height = srcImg.naturalHeight;
      canvas.width = width;
      canvas.height = height;

      // 1. Convert our CSS adjustments to canvas filter representation!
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

      // Translate exposure boost to brightness & contrast variables
      const finalBrightness = 100 + brightness + (exposure * 0.7);
      const finalContrast = 100 + contrast + (exposure * 0.2);
      const finalSaturation = 100 + saturation;

      // Standard context filters support! Supported in Android Webview & modern Safari/Chrome
      const filterStr = `
        brightness(${finalBrightness}%) 
        contrast(${finalContrast}%) 
        saturate(${finalSaturation}%) 
        blur(${blur}px) 
        grayscale(${grayscale}%) 
        sepia(${sepia}%) 
        invert(${invert}%) 
        hue-rotate(${hueRotate}deg)
      `.replace(/\s+/g, ' ').trim();

      try {
        ctx.filter = filterStr;
      } catch (e) {
        console.warn("Canvas filters not supported on this device fallback applied.", e);
      }

      // Draw baseline image
      ctx.drawImage(srcImg, 0, 0, width, height);

      // Disable photographic filters so we don't accidentally apply photo filters to overlays!
      try {
        ctx.filter = "none";
      } catch (e) {}

      // 2. Temperature/Warmth Overlay
      const warmth = adjustments.warmth;
      if (warmth !== 0) {
        const isWarm = warmth > 0;
        const opacity = Math.min(0.4, Math.abs(warmth) / 300);
        ctx.fillStyle = isWarm ? `rgba(251, 146, 60, ${opacity})` : `rgba(96, 165, 250, ${opacity})`;
        ctx.globalCompositeOperation = isWarm ? 'color-burn' : 'multiply';
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'source-over'; // Reset blend mode
      }

      // 3. Render SVG / Drawing Brush Paths
      drawPaths.forEach((path) => {
        if (path.points.length === 0) return;
        ctx.beginPath();
        ctx.strokeStyle = path.color;
        ctx.lineWidth = (path.size / 10) * (width / 100); // Scale line size dynamically with image size!
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = path.opacity;

        // Convert 0-100 relative percentages back to actual pixel locations
        const startX = (path.points[0].x / 100) * width;
        const startY = (path.points[0].y / 100) * height;
        ctx.moveTo(startX, startY);

        for (let i = 1; i < path.points.length; i++) {
          const nextX = (path.points[i].x / 100) * width;
          const nextY = (path.points[i].y / 100) * height;
          ctx.lineTo(nextX, nextY);
        }
        ctx.stroke();
      });
      ctx.globalAlpha = 1.0; // Reset opacity

      // 4. Render Emoji Stickers placed
      stickers.forEach((sticker) => {
        const pX = (sticker.x / 100) * width;
        const pY = (sticker.y / 100) * height;
        // Scale brush size with actual high-res dimensions
        const computedSize = (sticker.size / 100) * width;

        ctx.save();
        ctx.translate(pX, pY);
        ctx.rotate((sticker.rotation * Math.PI) / 180);
        
        ctx.font = `${computedSize}px Arial, Apple Color Emoji, Segoe UI Emoji, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(sticker.emoji, 0, 0);
        
        ctx.restore();
      });

      // 5. Render Custom Texts written
      texts.forEach((text) => {
        const pX = (text.x / 100) * width;
        const pY = (text.y / 100) * height;
        const computedSize = (text.size / 100) * width;

        ctx.save();
        ctx.translate(pX, pY);
        ctx.rotate((text.rotation * Math.PI) / 180);

        ctx.font = `bold ${computedSize}px "Segoe UI", Cairo, Arial, sans-serif`;
        ctx.fillStyle = text.color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        
        // Multi-line support
        const lines = text.text.split("\n");
        const lineHeight = computedSize * 1.15;
        const totalHeight = lines.length * lineHeight;
        const startY = -totalHeight / 2 + lineHeight / 2;

        lines.forEach((line, index) => {
          ctx.fillText(line, 0, startY + index * lineHeight);
        });

        ctx.restore();
      });

      // 6. Export file download triggers!
      const dataUrl = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `photo_editor_${Date.now()}.png`;
      downloadLink.href = dataUrl;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      showToast(isAr ? "✓ تم تحميل الصورة بنجاح!" : "✓ Saved successfully!");
    } catch (e: any) {
      console.error(e);
      alert(isAr ? "عذراً فشل تجهيز الصورة للتصدير." : "Error synthesizing files.");
    } finally {
      setIsSaving(false);
    }
  };

  // Helper selectors for triggering hidden file/camera popups
  const triggerNativeUpload = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const triggerNativeCamera = () => {
    if (cameraInputRef.current) cameraInputRef.current.click();
  };

  return (
    <div 
      className="min-h-screen font-sans flex flex-col text-slate-100 bg-center bg-cover bg-no-repeat relative" 
      style={{ backgroundImage: `url(${appBg})`, backgroundAttachment: 'fixed' }} 
      id="applet-main-frame"
    >
      {/* Dark tint overlay with low blur to keep design beautiful but maintain 100% contrast */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-[5px] pointer-events-none z-0"></div>
      
      {/* Unified relative container structure for sub-modules */}
      <div className="relative z-10 flex flex-col min-h-screen w-full">
      
      {/* 1. Header controls */}
      <AppHeader
        lang={lang}
        setLang={setLang}
        isMobileFrame={isMobileFrame}
        setIsMobileFrame={setIsMobileFrame}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onReset={handleReset}
        onTriggerUpload={triggerNativeUpload}
        onTriggerCamera={triggerNativeCamera}
        onDownload={handleDownload}
        hasImage={image !== null}
      />

      {/* Hidden File System Hooks for Android Storage & Android Camera */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (evt) => {
              if (evt.target?.result) handleImageChange(evt.target.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
          }
        }}
        className="hidden"
        id="native-storage-picker"
      />
      <input
        type="file"
        ref={cameraInputRef}
        accept="image/*"
        capture="environment" // Instantly launches Android's camera app!
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (evt) => {
              if (evt.target?.result) handleImageChange(evt.target.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
          }
        }}
        className="hidden"
        id="native-camera-picker"
      />

      {/* Success Notification Toasts */}
      {successToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-bounce flex items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-bold px-4 py-2.5 rounded-full shadow-xl text-xs font-display">
          <CheckCircle className="w-4 h-4 text-slate-950 stroke-[3]" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Main Container Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col lg:flex-row gap-6 items-stretch">
        
        {/* Left Side: Canvas display - Can be nested inside a Phone Simulator Frame */}
        <div className="flex-1 flex flex-col justify-center items-center">
          {isMobileFrame ? (
            /* PHONE MOCKUP SIMULATOR SHELL (For premium custom Android vibe!) */
            <div className="relative border-[10px] border-slate-800 rounded-[48px] bg-slate-950 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden max-w-md w-full aspect-[9/18] flex flex-col">
              {/* Top notch cut-out */}
              <div className="absolute top-0 inset-x-0 h-6 bg-slate-800 rounded-b-xl max-w-[140px] mx-auto z-40 flex items-center justify-center">
                <div className="w-12 h-1 bg-slate-950 rounded-full mb-1"></div>
                <div className="w-2.5 h-2.5 bg-slate-950 rounded-full absolute right-3 top-1.5 border border-slate-800"></div>
              </div>

              {/* Status bar mock */}
              <div className="h-6 bg-slate-900 border-b border-slate-850 px-6 pt-1 text-[10px] text-slate-400 flex justify-between items-center z-30 font-mono">
                <span>02:14 PM</span>
                <div className="flex items-center gap-1.5">
                  <span>5G</span>
                  <div className="w-4 h-2.5 bg-cyan-400 rounded-xs"></div>
                </div>
              </div>

              {/* Client Canvas content */}
              <div className="flex-1 bg-slate-950 flex items-center justify-center relative overflow-hidden">
                <EditorCanvas
                  lang={lang}
                  image={image}
                  adjustments={adjustments}
                  activeFrame={activeFrame}
                  drawPaths={drawPaths}
                  texts={texts}
                  stickers={stickers}
                  activeTab={activeTab}
                  onImageChange={handleImageChange}
                  onUpdateTexts={(val) => { setTexts(val); pushModificationSnapshot(adjustments, activeFilter, activeFrame, drawPaths, val, stickers); }}
                  onUpdateStickers={(val) => { setStickers(val); pushModificationSnapshot(adjustments, activeFilter, activeFrame, drawPaths, texts, val); }}
                  onAddDrawPath={(val) => { const updated = [...drawPaths, val]; setDrawPaths(updated); pushModificationSnapshot(adjustments, activeFilter, activeFrame, updated, texts, stickers); }}
                  selectedTextId={selectedTextId}
                  setSelectedTextId={setSelectedTextId}
                  selectedStickerId={selectedStickerId}
                  setSelectedStickerId={setSelectedStickerId}
                  brushColor={brushColor}
                  brushSize={brushSize}
                  brushOpacity={brushOpacity}
                  containerRef={containerRef}
                />
              </div>

              {/* Android virtual navigation bar bottom notch */}
              <div className="h-7 bg-slate-900 flex items-center justify-center gap-20 border-t border-slate-850 z-30">
                <div className="w-3 h-3 border-2 border-slate-500 rounded-sm"></div>
                <div className="w-3.5 h-3.5 border-2 border-slate-500 rounded-full"></div>
                <div className="w-3 h-3 border-l-2 border-b-2 border-slate-500 rotate-45"></div>
              </div>
            </div>
          ) : (
            /* FLAT FULL DESIGN STAGE */
            <div className="w-full h-full min-h-[380px] bg-slate-900/10 border border-slate-800 rounded-2xl overflow-hidden flex items-center justify-center">
              <EditorCanvas
                lang={lang}
                image={image}
                adjustments={adjustments}
                activeFrame={activeFrame}
                drawPaths={drawPaths}
                texts={texts}
                stickers={stickers}
                activeTab={activeTab}
                onImageChange={handleImageChange}
                onUpdateTexts={(val) => { setTexts(val); pushModificationSnapshot(adjustments, activeFilter, activeFrame, drawPaths, val, stickers); }}
                onUpdateStickers={(val) => { setStickers(val); pushModificationSnapshot(adjustments, activeFilter, activeFrame, drawPaths, texts, val); }}
                onAddDrawPath={(val) => { const updated = [...drawPaths, val]; setDrawPaths(updated); pushModificationSnapshot(adjustments, activeFilter, activeFrame, updated, texts, stickers); }}
                selectedTextId={selectedTextId}
                setSelectedTextId={setSelectedTextId}
                selectedStickerId={selectedStickerId}
                setSelectedStickerId={setSelectedStickerId}
                brushColor={brushColor}
                brushSize={brushSize}
                brushOpacity={brushOpacity}
                containerRef={containerRef}
              />
            </div>
          )}
        </div>

        {/* Right Side: Tab controllers on mobile bottom, desktop right pane */}
        <div className="w-full lg:w-[410px] flex flex-col bg-slate-900/50 border border-slate-800 rounded-3xl p-4 lg:p-5 shadow-xl justify-between shrink-0">
          
          {/* Active Panel content wrapper */}
          <div className="flex-1 mb-6">
            {activeTab === 'adjust' && (
              <AdjustPanel
                lang={lang}
                adjustments={adjustments}
                onChangeAdjustments={(val) => { setAdjustments(val); pushModificationSnapshot(val, activeFilter, activeFrame, drawPaths, texts, stickers); }}
              />
            )}
            
            {activeTab === 'filter' && (
              <FilterPanel
                lang={lang}
                activeFilter={activeFilter}
                onChangeFilter={setActiveFilter}
                adjustments={adjustments}
                onChangeAdjustments={(val) => { setAdjustments(val); pushModificationSnapshot(val, activeFilter, activeFrame, drawPaths, texts, stickers); }}
              />
            )}

            {activeTab === 'draw' && (
              <DrawingPanel
                lang={lang}
                brushColor={brushColor}
                setBrushColor={setBrushColor}
                brushSize={brushSize}
                setBrushSize={setBrushSize}
                brushOpacity={brushOpacity}
                setBrushOpacity={setBrushOpacity}
                drawPathsCount={drawPaths.length}
                onClearDrawingPaths={() => { setDrawPaths([]); pushModificationSnapshot(adjustments, activeFilter, activeFrame, [], texts, stickers); }}
                onUndoLastDrawingPath={() => { const updated = drawPaths.slice(0, -1); setDrawPaths(updated); pushModificationSnapshot(adjustments, activeFilter, activeFrame, updated, texts, stickers); }}
              />
            )}

            {activeTab === 'text' && (
              <TextStickerPanel
                lang={lang}
                texts={texts}
                onUpdateTexts={(val) => { setTexts(val); pushModificationSnapshot(adjustments, activeFilter, activeFrame, drawPaths, val, stickers); }}
                stickers={stickers}
                onUpdateStickers={(val) => { setStickers(val); pushModificationSnapshot(adjustments, activeFilter, activeFrame, drawPaths, texts, val); }}
              />
            )}

            {activeTab === 'frame' && (
              <FramePanel
                lang={lang}
                activeFrame={activeFrame}
                onChangeFrame={(val) => { setActiveFrame(val); pushModificationSnapshot(adjustments, activeFilter, val, drawPaths, texts, stickers); }}
              />
            )}

            {activeTab === 'ai' && (
              <AIPanel
                lang={lang}
                image={image}
                adjustments={adjustments}
                onChangeAdjustments={(val) => { setAdjustments(val); pushModificationSnapshot(val, activeFilter, activeFrame, drawPaths, texts, stickers); }}
                onChangeFilter={(val) => { setActiveFilter(val); pushModificationSnapshot(adjustments, val, activeFrame, drawPaths, texts, stickers); }}
              />
            )}

            {activeTab === 'music' && (
              <MusicPanel
                lang={lang}
              />
            )}
          </div>

          {/* Touch-Friendly Navigation tab items (Arabic predominants) */}
          <div className="grid grid-cols-6 gap-1 bg-slate-950 border border-slate-800 p-1.5 rounded-2xl shrink-0" id="editor-nav-bar-tabs">
            {/* 1. Slide Adjust */}
            <button
              onClick={() => setActiveTab('adjust')}
              className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${
                activeTab === 'adjust' ? 'bg-cyan-900/35 border border-cyan-500/30 text-cyan-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sliders className="w-4 h-4 stroke-[2]" />
              <span className="text-[10px] font-bold">{isAr ? "ضبط" : "Adjust"}</span>
            </button>

            {/* 2. Preset filters */}
            <button
              onClick={() => setActiveTab('filter')}
              className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${
                activeTab === 'filter' ? 'bg-cyan-900/35 border border-cyan-500/30 text-cyan-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <RefreshCw className="w-4 h-4 stroke-[2]" />
              <span className="text-[10px] font-bold">{isAr ? "فلاتر" : "Filters"}</span>
            </button>

            {/* 3. Brush Drawing */}
            <button
              onClick={() => setActiveTab('draw')}
              className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${
                activeTab === 'draw' ? 'bg-cyan-900/35 border border-cyan-500/30 text-cyan-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Palette className="w-4 h-4 stroke-[2]" />
              <span className="text-[10px] font-bold">{isAr ? "رسم" : "Brush"}</span>
            </button>

            {/* 4. Stickers & Text overlays */}
            <button
              onClick={() => setActiveTab('text')}
              className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${
                activeTab === 'text' ? 'bg-cyan-900/35 border border-cyan-500/30 text-cyan-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smile className="w-4 h-4 stroke-[2]" />
              <span className="text-[10px] font-bold">{isAr ? "ملصقات" : "Labels"}</span>
            </button>

            {/* 5. Frames */}
            <button
              onClick={() => setActiveTab('frame')}
              className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${
                activeTab === 'frame' ? 'bg-cyan-900/35 border border-cyan-500/30 text-cyan-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Frame className="w-4 h-4 stroke-[2]" />
              <span className="text-[10px] font-bold">{isAr ? "إطارات" : "Frames"}</span>
            </button>

            {/* 6. Gemini Smart AI */}
            <button
              onClick={() => setActiveTab('ai')}
              className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all relative ${
                activeTab === 'ai' ? 'bg-gradient-to-tr from-cyan-950/40 to-teal-950/40 border border-teal-500/45 text-teal-300' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 stroke-[2] animate-pulse" />
              <span className="text-[10px] font-bold">{isAr ? "ذكاء" : "AI Tech"}</span>
              <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
            </button>
          </div>

        </div>
      </main>
      </div>
    </div>
  );
}
