import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = 3000;

// Set up larger limits for base64 images upload
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Helper function to lazily initialize Gemini Client and recover if missing key
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY. Please provide your API key in the Settings > Secrets panel.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// 1. AI Analysis and recommendations endpoint
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { base64Image, mimeType } = req.body;
    if (!base64Image) {
      return res.status(400).json({ error: "لا توجد صورة للتحليل / No image provided for analysis." });
    }

    const ai = getGeminiClient();
    
    // Clean base64 prefix if present
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");
    
    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: base64Data,
      },
    };

    const textPart = {
      text: `Analyze this image as a professional digital creator/photographer and photo editing expert. 
Provide a brief analysis in Arabic. Suggest creative, engaging social media captions (one in Arabic, one in English) 
and top hashtags. Recommend optimal slider enhancement values (values should range from -100 to 100, where 0 is neutral) 
and suggest a creative preset filter. Finally, give an expert editing advice tip in Arabic. 
You must respond with raw JSON matching the required schema exactly.`,
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [imagePart, textPart],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING, description: "وصف موجز للمشهد ومحتوى الصورة باللغة العربية" },
            captionAr: { type: Type.STRING, description: "تعليق إبداعي ملائم للصورة للنشر على إنستغرام/تيك توك بالعربية" },
            captionEn: { type: Type.STRING, description: "A creative caption for social media in English" },
            hashtags: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "أبرز الهاشتاجات الرائجة والمناسبة للصورة" 
            },
            adjustments: {
              type: Type.OBJECT,
              properties: {
                brightness: { type: Type.NUMBER, description: "السطوع المقترح من -100 إلى 100" },
                contrast: { type: Type.NUMBER, description: "التباين المقترح من -100 إلى 100" },
                saturation: { type: Type.NUMBER, description: "التشبع اللوني المقترح من -100 إلى 100" },
                warmth: { type: Type.NUMBER, description: "الدفء اللوني المقترح من -100 إلى 100" },
                exposure: { type: Type.NUMBER, description: "التعرض الضوئي المقترح من -100 إلى 100" },
                recommendedFilter: { 
                  type: Type.STRING, 
                  description: "أفضل فلتر جاهز ملائم للمشهد: vintage, dramatic, cinematic, warm, cool, cyberpunk, grayscale, none" 
                },
              },
              required: ["brightness", "contrast", "saturation", "warmth", "exposure", "recommendedFilter"],
            },
            editingTip: { type: Type.STRING, description: "نصيحة فنية واحترافية من خبير لتعديل هذه الصورة باللغة العربية" },
          },
          required: ["description", "captionAr", "captionEn", "hashtags", "adjustments", "editingTip"],
        },
      },
    });

    if (!response.text) {
      throw new Error("Empty response from AI model.");
    }

    const data = JSON.parse(response.text.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Error in /api/gemini/analyze:", error);
    return res.status(500).json({
      error: error.message || "حدث خطأ أثناء الاتصال بالذكاء الاصطناعي لتأطير الصورة.",
      fallback: {
        description: "تعذر تحليل الصورة بالذكاء الاصطناعي بسبب غياب المفتاح أو خطأ تقني.",
        captionAr: "لحظة ملهمة تلتقطها العين الباسرة في دقة الحياة.",
        captionEn: "A beautiful perspective captured in the details of life.",
        hashtags: ["معدل_الصور", "صوري", "الذكاء_الاصطناعي", "تصميم", "تعديل_صور"],
        adjustments: {
          brightness: 10,
          contrast: 15,
          saturation: 5,
          warmth: -5,
          exposure: 8,
          recommendedFilter: "cinematic"
        },
        editingTip: "حاول زيادة التباين قليلاً لإبراز التفاصيل الحية وتعديل السطوع حسب الإضاءة المحيطة."
      }
    });
  }
});

// 2. AI prompt-to-filter endpoint
app.post("/api/gemini/filter-prompt", async (req, res) => {
  try {
    const { prompt, base64Image, mimeType } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "الرجاء كتاية وصف للتأثير المطلوب / Prompt is required." });
    }

    const ai = getGeminiClient();
    let contents: any[] = [];

    // Optional: Include image context if provided, to adjust filter factors smartly
    if (base64Image) {
      const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");
      contents.push({
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: base64Data,
        },
      });
    }

    contents.push({
      text: `The user wants to transform a photo with this mood/theme: "${prompt}" (which might be in Arabic or English).
Analyze the intent and translate this into a cohesive set of adjustments values representing a dynamic custom photo filter.
Provide an explanation in Arabic of why you chose this design.
The output MUST be raw JSON matching the schema:
- brightness: from -100 to 100 (where 0 is neutral)
- contrast: from -100 to 100
- saturation: from -100 to 100
- warmth: from -100 to 100
- exposure: from -100 to 100
- blur: 0 to 15 (pixels, number, default is 0)
- grayscale: 0 to 100 (percentage, number, default is 0)
- sepia: 0 to 100 (percentage, number, default is 0)
- invert: 0 to 100 (percentage, number, default is 0)
- hueRotate: -180 to 180 (degrees, number, default is 0)

Ensure the look matches the input description. For example, "golden hour" should have high warmth and light brightness, "matrix/hacker" should have green hue shift or cool tone, "night" should have negative exposure/brightness and deep blue tones etc.`,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: { type: Type.STRING, description: "شرح باللغة العربية لكيفية تطبيق هذا التأثير وملاءمته لوصفك" },
            adjustments: {
              type: Type.OBJECT,
              properties: {
                brightness: { type: Type.NUMBER },
                contrast: { type: Type.NUMBER },
                saturation: { type: Type.NUMBER },
                warmth: { type: Type.NUMBER },
                exposure: { type: Type.NUMBER },
                blur: { type: Type.NUMBER },
                grayscale: { type: Type.NUMBER },
                sepia: { type: Type.NUMBER },
                invert: { type: Type.NUMBER },
                hueRotate: { type: Type.NUMBER },
              },
              required: [
                "brightness", "contrast", "saturation", "warmth", "exposure",
                "blur", "grayscale", "sepia", "invert", "hueRotate"
              ],
            },
          },
          required: ["explanation", "adjustments"],
        },
      },
    });

    if (!response.text) {
      throw new Error("Empty response from prompt model.");
    }

    const data = JSON.parse(response.text.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Error in /api/gemini/filter-prompt:", error);
    
    // Quick fallback mapping for typical Arabic themes
    const lowerPrompt = req.body.prompt.toLowerCase();
    let fallbackAdjustments = {
      brightness: 10,
      contrast: 15,
      saturation: 25,
      warmth: 15,
      exposure: 0,
      blur: 0,
      grayscale: 0,
      sepia: 10,
      invert: 0,
      hueRotate: 0
    };
    
    let explanation = "تم تطبيق فلتر إبداعي مخصص كخيار بديل.";
    
    if (lowerPrompt.includes("غروب") || lowerPrompt.includes("دافئ") || lowerPrompt.includes("sunset") || lowerPrompt.includes("warm")) {
      fallbackAdjustments.warmth = 35;
      fallbackAdjustments.saturation = 30;
      fallbackAdjustments.sepia = 15;
      fallbackAdjustments.brightness = 5;
      explanation = "تم موازنة مستويات الدفء والتشبع لتمثيل ألوان غروب الشمس الذهبية الأخاذة.";
    } else if (lowerPrompt.includes("بارد") || lowerPrompt.includes("ثلج") || lowerPrompt.includes("cool") || lowerPrompt.includes("blue")) {
      fallbackAdjustments.warmth = -30;
      fallbackAdjustments.saturation = 10;
      fallbackAdjustments.contrast = 20;
      fallbackAdjustments.hueRotate = 10;
      explanation = "تصميم الفلتر يركز على درجات اللون الأزرق البارد والظلال المتباينة ليعطي طابع الشتاء الهزيل.";
    } else if (lowerPrompt.includes("قديم") || lowerPrompt.includes("أتاري") || lowerPrompt.includes("retro") || lowerPrompt.includes("vintage")) {
      fallbackAdjustments.sepia = 40;
      fallbackAdjustments.contrast = -10;
      fallbackAdjustments.brightness = -5;
      fallbackAdjustments.warmth = 15;
      explanation = "أضفنا درجة من فلتر السيبيا العتيق مع تخفيف طفيف للتباين لإكساب الصورة مظهراً ناعماً يعود للتسعينات.";
    } else if (lowerPrompt.includes("دراما") || lowerPrompt.includes("سينما") || lowerPrompt.includes("cinema") || lowerPrompt.includes("movie")) {
      fallbackAdjustments.contrast = 35;
      fallbackAdjustments.saturation = -15;
      fallbackAdjustments.brightness = -10;
      fallbackAdjustments.exposure = -5;
      explanation = "تم زيادة التباين بقوة مع خفض طفيف للتشبع والسطوع لإضفاء طابع سينمائي حاد وعميق.";
    } else if (lowerPrompt.includes("أسود") || lowerPrompt.includes("أبيض") || lowerPrompt.includes("black") || lowerPrompt.includes("white") || lowerPrompt.includes("mono")) {
      fallbackAdjustments.grayscale = 100;
      fallbackAdjustments.contrast = 25;
      fallbackAdjustments.brightness = 5;
      explanation = "تم سحب الألوان تماماً وزيادة التباين لمنحك صورة كلاسيكية مهيبة بمثالية تامة.";
    }

    return res.json({
      explanation: `${explanation} (وضع محاكاة محلي لغياب أو انقضاء المفتاح)`,
      adjustments: fallbackAdjustments,
    });
  }
});

async function startServer() {
  // Vite middleware integration for beautiful development flow
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Express static asset serving for deployed builds
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
