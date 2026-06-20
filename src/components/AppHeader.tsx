import { 
  Undo, 
  Redo, 
  Download, 
  Languages, 
  Smartphone, 
  Tv, 
  RotateCcw, 
  Upload, 
  Camera 
} from "lucide-react";

interface AppHeaderProps {
  lang: 'ar' | 'en';
  setLang: (lang: 'ar' | 'en') => void;
  isMobileFrame: boolean;
  setIsMobileFrame: (val: boolean) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  onTriggerUpload: () => void;
  onTriggerCamera: () => void;
  onDownload: () => void;
  hasImage: boolean;
}

export default function AppHeader({
  lang,
  setLang,
  isMobileFrame,
  setIsMobileFrame,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  onTriggerUpload,
  onTriggerCamera,
  onDownload,
  hasImage
}: AppHeaderProps) {
  const isAr = lang === 'ar';

  return (
    <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 text-white px-4 py-3 shadow-md" id="app-main-header">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Title & Branding */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-tr from-cyan-500 to-teal-500 rounded-xl shadow-lg shadow-cyan-500/20 animate-soft-pulse">
            <Camera className="w-6 h-6 text-slate-950 stroke-[2.5]" />
          </div>
          <div className="text-right">
            <h1 className="text-xl font-bold font-display bg-gradient-to-r from-cyan-400 to-teal-300 bg-clip-text text-transparent">
              {isAr ? "محرر ومحسّن الصور الذكي" : "AI Photo Enhancer & Editor"}
            </h1>
            <p className="text-xs text-slate-400">
              {isAr ? "برنامج مجاني 100% للهواتف الذكية" : "100% Free Smart Application"}
            </p>
          </div>
        </div>

        {/* Global Toolbar Controls */}
        <div className="flex items-center flex-wrap gap-2 md:gap-3 justify-center md:justify-end w-full md:w-auto">
          {/* Language Toggle */}
          <button
            onClick={() => setLang(isAr ? 'en' : 'ar')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 transition-all text-xs rounded-lg text-emerald-400 font-medium"
            title={isAr ? "Switch to English" : "التحويل للغة العربية"}
            id="btn-lang-toggle"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{isAr ? "English" : "عربي"}</span>
          </button>

          {/* Device Frame View Switcher */}
          <button
            onClick={() => setIsMobileFrame(!isMobileFrame)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 transition-all text-xs rounded-lg text-slate-300 font-medium"
            title={isAr ? "تبديل المظهر (هاتف / شاشة كاملة)" : "Toggle Simulator View"}
            id="btn-view-toggle"
          >
            {isMobileFrame ? <Tv className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
            <span>{isMobileFrame ? (isAr ? "عرض شاشة كاملة" : "Full Screen") : (isAr ? "هاتف أندرويد" : "Android View")}</span>
          </button>

          {/* Undo/Redo - Only if there is an loaded image */}
          {hasImage && (
            <div className="flex items-center bg-slate-800 rounded-lg p-0.5">
              <button
                onClick={onUndo}
                disabled={!canUndo}
                className="p-1.5 rounded-md hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-transparent transition-all transition-colors"
                title={isAr ? "تراجع" : "Undo"}
                id="btn-undo"
              >
                <Undo className="w-4 h-4" />
              </button>
              <div className="w-[1px] h-4 bg-slate-700"></div>
              <button
                onClick={onRedo}
                disabled={!canRedo}
                className="p-1.5 rounded-md hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-transparent transition-all transition-colors"
                title={isAr ? "إعادة" : "Redo"}
                id="btn-redo"
              >
                <Redo className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Reset button */}
          {hasImage && (
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs rounded-lg transition-all"
              title={isAr ? "إعادة تعيين كافة التعديلات" : "Reset adjustments"}
              id="btn-reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? "تصفير" : "Reset"}</span>
            </button>
          )}

          {/* Primary Operations: Upload / Camera / Download */}
          <div className="flex items-center gap-2">
            {!hasImage ? (
              <>
                <button
                  onClick={onTriggerUpload}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-lg shadow-md transition-all active:scale-95"
                  id="btn-upload-init"
                >
                  <Upload className="w-4 h-4" />
                  <span>{isAr ? "اختر صورة" : "Upload Photo"}</span>
                </button>
                <button
                  onClick={onTriggerCamera}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 font-bold text-xs rounded-lg transition-all active:scale-95"
                  id="btn-camera-init"
                >
                  <Camera className="w-4 h-4" />
                  <span>{isAr ? "الكاميرا" : "Camera"}</span>
                </button>
              </>
            ) : (
              <button
                onClick={onDownload}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs rounded-lg shadow-md transition-all active:scale-95"
                id="btn-download"
              >
                <Download className="w-4 h-4" />
                <span>{isAr ? "حفظ وتصدير" : "Save Image"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
