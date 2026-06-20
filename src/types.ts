export interface Adjustments {
  brightness: number;  // -100 to 100
  contrast: number;    // -100 to 100
  saturation: number;  // -100 to 100
  warmth: number;      // -100 to 100
  exposure: number;    // -100 to 100
  blur: number;        // 0 to 15 (px)
  grayscale: number;   // 0 to 100 (%)
  sepia: number;       // 0 to 100 (%)
  invert: number;      // 0 to 100 (%)
  hueRotate: number;   // -180 to 180 (deg)
}

export type PresetFilterID = 
  | 'none' 
  | 'vintage' 
  | 'dramatic' 
  | 'cinematic' 
  | 'warm' 
  | 'cool' 
  | 'cyberpunk' 
  | 'grayscale' 
  | 'lomo' 
  | 'neon';

export interface PresetFilter {
  id: PresetFilterID;
  nameAr: string;
  nameEn: string;
  adjustments: Partial<Adjustments>;
}

export type FrameID = 'none' | 'thin-white' | 'bold-black' | 'neon' | 'vintage-wood' | 'polaroid' | 'classic-shadow';

export interface FrameType {
  id: FrameID;
  nameAr: string;
  nameEn: string;
  className: string;
}

export interface DrawPath {
  points: { x: number; y: number }[];
  color: string;
  size: number;
  opacity: number;
}

export interface TextItem {
  id: string;
  text: string;
  color: string;
  size: number;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  rotation: number;
}

export interface StickerItem {
  id: string;
  emoji: string;
  size: number;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  rotation: number;
}

export interface ImageEditorState {
  image: string | null;  // DataUrl
  adjustments: Adjustments;
  activeFilter: PresetFilterID;
  activeFrame: FrameID;
  drawPaths: DrawPath[];
  texts: TextItem[];
  stickers: StickerItem[];
}

export interface AIAnalysisResult {
  description: string;
  captionAr: string;
  captionEn: string;
  hashtags: string[];
  adjustments: {
    brightness: number;
    contrast: number;
    saturation: number;
    warmth: number;
    exposure: number;
    recommendedFilter: string;
  };
  editingTip: string;
}
