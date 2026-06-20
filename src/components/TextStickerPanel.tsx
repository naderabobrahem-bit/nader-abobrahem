import React, { useState } from "react";
import { Smile, Type, PlusCircle } from "lucide-react";
import { STICKER_TEMPLATES } from "../lib/constants";
import { TextItem, StickerItem } from "../types";

interface TextStickerPanelProps {
  lang: 'ar' | 'en';
  texts: TextItem[];
  onUpdateTexts: (texts: TextItem[]) => void;
  stickers: StickerItem[];
  onUpdateStickers: (stickers: StickerItem[]) => void;
}

export default function TextStickerPanel({
  lang,
  texts,
  onUpdateTexts,
  stickers,
  onUpdateStickers
}: TextStickerPanelProps) {
  const isAr = lang === 'ar';
  
  // Local text controls state
  const [inputText, setInputText] = useState("");
  const [textColor, setTextColor] = useState("#ffffff");
  
  const textColors = [
    '#ffffff', // White
    '#000000', // Black
    '#ef4444', // Red
    '#f59e0b', // Amber
    '#10b981', // Emerald
    '#3b82f6', // Blue
    '#ec4899', // Pink
    '#8b5cf6', // Violet
  ];

  // Spawn new Text Node in center
  const handleAddText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newText: TextItem = {
      id: `text_${Date.now()}`,
      text: inputText,
      color: textColor,
      size: 28,
      x: 50, // Center
      y: 50, // Center
      rotation: 0
    };

    onUpdateTexts([...texts, newText]);
    setInputText(""); // Reset
  };

  // Spawn new Sticker Node in center
  const handleAddSticker = (emoji: string) => {
    const newSticker: StickerItem = {
      id: `sticker_${Date.now()}`,
      emoji: emoji,
      size: 40,
      x: 50, // Center
      y: 50, // Center
      rotation: 0
    };

    onUpdateStickers([...stickers, newSticker]);
  };

  return (
    <div className="flex flex-col gap-4 text-white p-2" id="text-stickers-composite-panel">
      {/* Panel header */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <Smile className="w-5 h-5 text-cyan-400" />
        <span className="font-bold text-sm font-display">
          {isAr ? "الكتابة والملصقات اللطيفة" : "Text Overlays & Stickers"}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* ADD TEXT FORM */}
        <div className="bg-slate-900/30 border border-slate-800 p-3.5 rounded-xl flex flex-col gap-3">
          <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-bold">
            <Type className="w-3.5 h-3.5" />
            <span>{isAr ? "إضافة نص جديد" : "Add New Text"}</span>
          </div>

          <form onSubmit={handleAddText} className="flex flex-col gap-3">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isAr ? "اكتب هنا شيئاً جميلاً..." : "Type text here..."}
              maxLength={150}
              className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2.5 text-slate-100 placeholder-slate-600 focus:outline-none"
            />

            {/* Quick Text Color Palette Selector */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] text-slate-400 font-bold">{isAr ? "شكل ولون النص" : "Text Color"}</span>
              <div className="flex flex-wrap gap-1.5 items-center">
                {textColors.map((color) => {
                  const isSelected = textColor === color;
                  return (
                    <button
                      type="button"
                      key={color}
                      onClick={() => setTextColor(color)}
                      style={{ backgroundColor: color }}
                      className={`w-6 h-6 rounded-md transition-all active:scale-90 border ${
                        isSelected ? 'border-cyan-400 scale-105' : 'border-slate-800 hover:border-slate-400'
                      }`}
                      title={color}
                    />
                  );
                })}
                
                {/* HTML Color Picker for custom color */}
                <div className="relative w-6 h-6 rounded-md border border-slate-700 bg-slate-800 flex items-center justify-center overflow-hidden hover:border-slate-400 transition-all cursor-pointer">
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="absolute inset-0 w-16 h-16 -translate-x-3 -translate-y-3 cursor-pointer"
                    title={isAr ? "لون مخصص" : "Pick Custom Color"}
                  />
                  <span className="text-[10px] pointer-events-none text-slate-400 font-bold">＋</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!inputText.trim()}
              className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 font-bold text-xs rounded-lg transition-all border border-cyan-500/20 disabled:opacity-40 disabled:hover:bg-slate-800 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isAr ? "إدراج النص على الصورة" : "Insert onto Image"}</span>
            </button>
          </form>
        </div>

        {/* SPARK EMOJIS/STICKERS PANEL */}
        <div className="bg-slate-900/30 border border-slate-800 p-3.5 rounded-xl flex flex-col gap-2.5">
          <p className="text-xs text-teal-400 font-bold flex items-center gap-1.5">
            <span>😎</span>
            <span>{isAr ? "الملصقات الرائجة" : "Sticker Marketplace"}</span>
          </p>
          <p className="text-[10px] text-slate-500">
            {isAr ? "اضغط على الملصق لإدراجه في المنتصف وثم اسحبه بحرية:" : "Click on any emoji sticker to insert in center of the image:"}
          </p>

          <div className="grid grid-cols-8 gap-1.5 max-h-[140px] overflow-y-auto pr-1">
            {STICKER_TEMPLATES.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleAddSticker(emoji)}
                className="h-9 rounded-lg bg-slate-950/50 hover:bg-slate-800 text-lg flex items-center justify-center transition-all hover:scale-108 border border-slate-800/60 active:scale-90"
                title={isAr ? "إضافة الملصق" : "Spawn sticker"}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="text-[10px] text-slate-500 leading-relaxed bg-slate-900/30 p-2 rounded-xl mt-1">
        💡 {isAr 
          ? "بعد إضافة النص أو الملصق، اضغط عليه في ساحة المعاينة لتتمكن من تدويره، تكبيره، تصغيره، أو حذفه بالكامل." 
          : "Once placed, click on any element in the workspace preview to rotate, enlarge, or delete it."}
      </div>
    </div>
  );
}
