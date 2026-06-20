import React, { useState } from "react";
import { 
  Sparkles, 
  RefreshCw, 
  Copy, 
  Check, 
  HelpCircle, 
  AlertCircle, 
  Volume2, 
  BadgeHelp,
  Compass,
  CheckCircle2
} from "lucide-react";
import { AIAnalysisResult, Adjustments } from "../types";

interface AIPanelProps {
  lang: 'ar' | 'en';
  image: string | null;
  adjustments: Adjustments;
  onChangeAdjustments: (newAdjustments: Adjustments) => void;
  onChangeFilter: (filterId: any) => void;
}

export default function AIPanel({
  lang,
  image,
  adjustments,
  onChangeAdjustments,
  onChangeFilter
}: AIPanelProps) {
  const isAr = lang === 'ar';
  
  // Local states
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPhrase, setLoadingPhrase] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Custom prompt filter state
  const [customPrompt, setCustomPrompt] = useState("");
  
  // Results saved state
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [promptExplanation, setPromptExplanation] = useState<string | null>(null);
  
  // Copied indicator
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const triggerCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const encouragingPhrasesAr = [
    "جاري فحص بكسلات الصورة والتعرف على مستويات الإضاءة...",
    "يتولى خبير الذكاء الاصطناعي تحليل درجات الألوان وتشبعها...",
    "تصميم توازن احترافي من السطوع والظلال لملائمة المشهد...",
    "استخراج تفاصيل فنية لابتكار عناوين وهاشتاجات مذهلة للنشر..."
  ];

  const encouragingPhrasesEn = [
    "Analyzing image pixels and reading color matrices...",
    "AI is evaluating ambient contrast and shadows distribution...",
    "Crafting optimal digital values for highlights and saturation...",
    "Generating professional captions and trending social hashtags..."
  ];

  // 1. Fetch AI Analysis & Recommendations
  const handleAIAnalysis = async () => {
    if (!image) return;
    setIsLoading(true);
    setErrorMessage(null);
    setPromptExplanation(null);
    
    // Stagger encouraging phrases for maximum UX delight!
    let phraseIndex = 0;
    const phrases = isAr ? encouragingPhrasesAr : encouragingPhrasesEn;
    setLoadingPhrase(phrases[0]);
    
    const phraseInterval = setInterval(() => {
      phraseIndex = (phraseIndex + 1) % phrases.length;
      setLoadingPhrase(phrases[phraseIndex]);
    }, 2800);

    try {
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base64Image: image,
          mimeType: "image/jpeg"
        })
      });

      const data = await response.json();
      
      if (response.status !== 200 && !data.fallback) {
        throw new Error(data.error || "Failed to analyze image.");
      }
      
      const payload: AIAnalysisResult = data.fallback || data;
      setAiResult(payload);
      
      // Auto-apply recommended filter and adjustments right away to provide hands-off smart enhancements!
      if (payload.adjustments) {
        const enhanced: Adjustments = {
          brightness: payload.adjustments.brightness || 0,
          contrast: payload.adjustments.contrast || 0,
          saturation: payload.adjustments.saturation || 0,
          warmth: payload.adjustments.warmth || 0,
          exposure: payload.adjustments.exposure || 0,
          blur: adjustments.blur,
          grayscale: adjustments.grayscale,
          sepia: adjustments.sepia,
          invert: adjustments.invert,
          hueRotate: adjustments.hueRotate
        };
        onChangeAdjustments(enhanced);
        
        if (payload.adjustments.recommendedFilter) {
          onChangeFilter(payload.adjustments.recommendedFilter);
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(isAr ? "فشل الاتصال بمحرك الذكاء الاصطناعي. تفضل بتجربتها لاحقاً أو تأكد من مفتاح الـ API." : "Failed to connect to the Gemini AI engine.");
    } finally {
      clearInterval(phraseInterval);
      setIsLoading(false);
    }
  };

  // 2. Fetch Prompt-to-Filter values
  const handlePromptFilter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim() || !image) return;
    
    setIsLoading(true);
    setErrorMessage(null);
    setAiResult(null);
    setLoadingPhrase(isAr ? `جاري ترجمة وصفك \"${customPrompt}\" إلى قيم فنية وتناغم دافئ...` : `Translating your text prompt \"${customPrompt}\" into live photo sliders...`);

    try {
      const response = await fetch("/api/gemini/filter-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: customPrompt,
          base64Image: image,
          mimeType: "image/jpeg"
        })
      });

      const data = await response.json();
      if (response.status !== 200) {
        throw new Error(data.error || "Failed to process custom styling.");
      }

      setPromptExplanation(data.explanation);
      
      if (data.adjustments) {
        const customAdjustments: Adjustments = {
          brightness: data.adjustments.brightness ?? 0,
          contrast: data.adjustments.contrast ?? 0,
          saturation: data.adjustments.saturation ?? 0,
          warmth: data.adjustments.warmth ?? 0,
          exposure: data.adjustments.exposure ?? 0,
          blur: data.adjustments.blur ?? 0,
          grayscale: data.adjustments.grayscale ?? 0,
          sepia: data.adjustments.sepia ?? 0,
          invert: data.adjustments.invert ?? 0,
          hueRotate: data.adjustments.hueRotate ?? 0
        };
        onChangeAdjustments(customAdjustments);
        onChangeFilter('none'); // Clear pre-saved filters to avoid conflict
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(isAr ? "حدث خطأ أثناء ابتكار الفلتر بالوصف." : "Error configuring custom filter parameters.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 text-white p-2" id="ai-smart-enhancements">
      {/* Title */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <Sparkles className="w-5 h-5 text-cyan-400" />
        <span className="font-bold text-sm font-display">
          {isAr ? "مساعد الذكاء الاصطناعي الذكي (Gemini Free)" : "Gemini AI Smart Assistant"}
        </span>
      </div>

      {!image ? (
        <div className="text-center py-6 px-4 bg-slate-900/30 border border-slate-800 rounded-xl">
          <p className="text-xs text-slate-400 leading-relaxed">
            {isAr 
              ? "الرجاء تحميل أو اختيار صورة أولاً لتتمكن من استخدام المحسّن الذكي وكتابة العناوين الفنية!" 
              : "Please select or upload a image first to unlock Gemini AI smart enhancement and copywriting."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          
          {/* ACTION BUTTON GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Auto-Enhance Button */}
            <button
              type="button"
              onClick={handleAIAnalysis}
              disabled={isLoading}
              className="flex items-center justify-center gap-2.5 px-4 py-3 bg-gradient-to-r from-cyan-600 via-teal-500 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50"
              id="btn-ai-auto-enhance"
            >
              <Sparkles className="w-4 h-4 animate-spin-slow stroke-[2.5]" />
              <span>{isAr ? "تحليل ذكي وموازنة الألوان التلقائية" : "AI Color Analysis & Auto Enhance"}</span>
            </button>

            {/* Prompt To Filter description box */}
            <form onSubmit={handlePromptFilter} className="flex gap-2">
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder={isAr ? "اكتب مزاج الفلتر (مثل: عتيق دافئ، فجر بارد...)" : "Describe a look (e.g. golden retro sunset)..."}
                required
                disabled={isLoading}
                className="flex-1 text-xs bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2 text-slate-100 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isLoading || !customPrompt.trim()}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 active:scale-95 transition-all text-xs text-cyan-400 border border-cyan-500/20 font-bold rounded-xl disabled:opacity-40 shrink-0"
              >
                {isAr ? "تطبيق" : "Apply"}
              </button>
            </form>
          </div>

          {/* Loading Animation Box */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center gap-3 p-6 bg-slate-900/60 border border-slate-800 rounded-xl">
              <div className="relative">
                <div className="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin"></div>
                <Sparkles className="w-4 h-4 text-teal-400 absolute inset-0 m-auto animate-soft-pulse" />
              </div>
              <p className="text-xs text-slate-100 text-center font-medium leading-relaxed max-w-xs transition-all">
                {loadingPhrase}
              </p>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="flex items-start gap-2 p-3 bg-red-950/20 border border-red-800/20 text-red-400 rounded-xl text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 1. Prompt customized explanations result */}
          {promptExplanation && (
            <div className="p-3.5 bg-slate-900/50 border border-cyan-500/20 rounded-xl flex flex-col gap-1.5 shadow-sm">
              <p className="text-xs text-cyan-400 font-bold flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                <span>{isAr ? "الفلتر المبتكر بالوصف" : "AI Customized Filter Applied"}</span>
              </p>
              <p className="text-xs text-slate-200 leading-relaxed font-sans font-medium">
                {promptExplanation}
              </p>
              <div className="flex items-center gap-1.5 text-[9px] text-emerald-400 mt-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isAr ? "تم تطبيق الإعدادات المخصصة على المنزلقات تلقائياً بنجاح!" : "Applied newly translated adjustments successfully!"}</span>
              </div>
            </div>
          )}

          {/* 2. Full AI Analysis breakdown results */}
          {aiResult && (
            <div className="flex flex-col gap-3">
              
              {/* Photo Analysis Description and Edit Tip */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Description and tags */}
                <div className="p-3.5 bg-slate-900/30 border border-slate-800 rounded-xl">
                  <p className="text-xs text-slate-400 font-bold mb-1.5">
                    {isAr ? "فحص وتحليل المحتويات" : "Visual AI Analysis"}
                  </p>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">
                    {aiResult.description}
                  </p>
                </div>

                {/* Technical Editing Advice */}
                <div className="p-3.5 bg-cyan-950/20 border border-cyan-800/10 rounded-xl">
                  <p className="text-xs text-cyan-400 font-bold mb-1.5 flex items-center gap-1">
                    <BadgeHelp className="w-3.5 h-3.5" />
                    <span>{isAr ? "نصيحة الخبير للتعديل" : "Creative Photography Tip"}</span>
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans italic">
                    "{aiResult.editingTip}"
                  </p>
                </div>
              </div>

              {/* Instagram copyable headlines column */}
              <div className="bg-slate-900/40 border border-slate-800 p-3.5 rounded-xl flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-bold">{isAr ? "تعليقات ملهمة لشبكات التواصل الاجتماعي" : "Suggested Social Captions"}</span>
                  <span className="text-[10px] bg-slate-800 text-slate-400 py-0.5 px-2 rounded-full">Copy-friendly</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {/* Arabic caption */}
                  <div className="p-2.5 bg-slate-950 rounded-lg flex items-start justify-between gap-2 border border-slate-800 hover:border-slate-700 transition-colors">
                    <div className="text-xs text-slate-200 leading-relaxed pr-6 text-right w-full">
                      <p className="font-sans font-medium text-right font-display text-cyan-100 mb-1">العربية (Arabic):</p>
                      <p className="text-slate-300">{aiResult.captionAr}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerCopyText(aiResult.captionAr, 'captionAr')}
                      className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded shrink-0 transition-all active:scale-90"
                      title={isAr ? "نسخ التعليق" : "Copy Caption"}
                    >
                      {copiedKey === 'captionAr' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {/* English caption */}
                  <div className="p-2.5 bg-slate-950 rounded-lg flex items-start justify-between gap-2 border border-slate-800 hover:border-slate-700 transition-colors">
                    <div className="text-xs text-slate-200 leading-relaxed text-left w-full">
                      <p className="font-sans font-medium text-left font-display text-teal-300 mb-1">English:</p>
                      <p className="text-slate-300">"{aiResult.captionEn}"</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerCopyText(aiResult.captionEn, 'captionEn')}
                      className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded shrink-0 transition-all active:scale-90"
                      title={isAr ? "نسخ التعليق" : "Copy Caption"}
                    >
                      {copiedKey === 'captionEn' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Hashtag cloud with safe copy */}
                {aiResult.hashtags && aiResult.hashtags.length > 0 && (
                  <div className="flex flex-col gap-2 border-t border-slate-800/60 pt-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] text-slate-400 font-bold">{isAr ? "وسوم وهاشتاجات مقترحة" : "Suggested Tags Cloud"}</p>
                      <button
                        type="button"
                        onClick={() => triggerCopyText(aiResult.hashtags.map(h => `#${h.replace('#', '')}`).join(' '), 'hashtags')}
                        className="flex items-center gap-1 text-[9px] text-cyan-400 hover:text-white bg-slate-950 hover:bg-slate-850 px-2 py-1 rounded transition-all active:scale-95"
                      >
                        {copiedKey === 'hashtags' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{isAr ? "نسخ كافة الهاشتاجات" : "Copy All Tags"}</span>
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {aiResult.hashtags.map((tag, idx) => {
                        const cleanedTag = tag.trim().startsWith('#') ? tag : `#${tag}`;
                        return (
                          <span
                            key={idx}
                            onClick={() => triggerCopyText(cleanedTag, `tag_${idx}`)}
                            className="bg-slate-950 border border-slate-800 hover:border-cyan-500 hover:text-cyan-300 transition-colors cursor-pointer text-[10px] py-1 px-2 rounded-lg text-slate-400 font-mono"
                            title={isAr ? "اضغط للنسخ" : "Click to copy"}
                          >
                            {cleanedTag}
                            {copiedKey === `tag_${idx}` && " ✓"}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
