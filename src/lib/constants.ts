import { PresetFilter, FrameType, FrameID } from "../types";

export const PRESET_FILTERS: PresetFilter[] = [
  {
    id: 'none',
    nameAr: 'الأصلي',
    nameEn: 'Original',
    adjustments: {}
  },
  {
    id: 'vintage',
    nameAr: 'عتيق',
    nameEn: 'Vintage',
    adjustments: { sepia: 30, contrast: -10, warmth: 20, brightness: 5 }
  },
  {
    id: 'dramatic',
    nameAr: 'درامي',
    nameEn: 'Dramatic',
    adjustments: { contrast: 30, saturation: -20, brightness: -5 }
  },
  {
    id: 'cinematic',
    nameAr: 'سينمائي',
    nameEn: 'Cinematic',
    adjustments: { contrast: 15, saturation: 10, warmth: -10, brightness: -2, exposure: -5 }
  },
  {
    id: 'warm',
    nameAr: 'دافئ',
    nameEn: 'Warm Sun',
    adjustments: { warmth: 30, saturation: 15, sepia: 10, brightness: 2 }
  },
  {
    id: 'cool',
    nameAr: 'بارد',
    nameEn: 'Cool Ice',
    adjustments: { warmth: -30, saturation: -5, brightness: 3 }
  },
  {
    id: 'cyberpunk',
    nameAr: 'نيون مستقبلي',
    nameEn: 'Cyberpunk',
    adjustments: { saturation: 50, hueRotate: 45, contrast: 15, brightness: 5 }
  },
  {
    id: 'grayscale',
    nameAr: 'أبيض وأسود',
    nameEn: 'Grayscale',
    adjustments: { grayscale: 100, contrast: 20 }
  },
  {
    id: 'lomo',
    nameAr: 'لوموغرافيا',
    nameEn: 'Lomo',
    adjustments: { contrast: 25, brightness: -10, saturation: 35 }
  }
];

export const FRAMES: FrameType[] = [
  {
    id: 'none',
    nameAr: 'بدون إطار',
    nameEn: 'No Frame',
    className: ''
  },
  {
    id: 'thin-white',
    nameAr: 'حدود بيضاء ناعمة',
    nameEn: 'Thin White',
    className: 'border-8 border-white shadow-md'
  },
  {
    id: 'bold-black',
    nameAr: 'حدود سوداء عريضة',
    nameEn: 'Bold Black',
    className: 'border-12 border-slate-900 shadow-lg'
  },
  {
    id: 'neon',
    nameAr: 'إطار نيون مضيء',
    nameEn: 'Neon Glow',
    className: 'border border-cyan-400 outline-4 outline-cyan-500/50 shadow-[0_0_20px_rgba(34,211,238,0.6)]'
  },
  {
    id: 'vintage-wood',
    nameAr: 'إطار خشبي دافئ',
    nameEn: 'Classic Wood',
    className: 'border-12 border-amber-950/90 shadow-[inset_0_4px_10px_rgba(0,0,0,0.6)] outline outline-1 outline-amber-700/50'
  },
  {
    id: 'polaroid',
    nameAr: 'نمط بولارويد الكلاسيكي',
    nameEn: 'Retro Polaroid',
    className: 'border-t-8 border-x-8 border-b-28 border-stone-100 shadow-2xl bg-stone-100'
  },
  {
    id: 'classic-shadow',
    nameAr: 'ظل ناعم عائم',
    nameEn: 'Floating Shadow',
    className: 'shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/10'
  }
];

export const STICKER_TEMPLATES = [
  '🌟', '✨', '🔥', '❤️', '😎', '📸', '🎨', '🎉',
  '🌸', '👑', '🚀', '💡', '🎵', '🐱', '🐶', '🦄',
  '🎈', '🍀', '🍕', '🍩', '🥑', '🕶️', '⚡', '💯',
  '🤩', '🤪', '😍', '🧸', '🌈', '🌍', '⛺', '🏖️'
];

export const DEMO_IMAGES = [
  {
    name: 'مدينة نيويورك',
    url: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'طبيعة وجبال',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'غروب هادئ',
    url: 'https://images.unsplash.com/photo-1472214222541-d510753a4907?auto=format&fit=crop&w=800&q=80',
  }
];
