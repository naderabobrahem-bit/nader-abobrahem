import React, { useState, useRef, useEffect } from "react";
import { 
  Music, 
  Upload, 
  Youtube, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Link2, 
  FileAudio, 
  SkipForward, 
  RefreshCw,
  Library,
  Radio,
  Sparkles
} from "lucide-react";

interface MusicPanelProps {
  lang: 'ar' | 'en';
}

interface AudioPreset {
  id: string;
  nameAr: string;
  nameEn: string;
  url: string;
  duration: string;
}

const AUDIO_PRESETS: AudioPreset[] = [
  {
    id: "lofi",
    nameAr: "لوفاي هادئ للدراسة والتركيز",
    nameEn: "Lofi Study Chill Beats",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: "6:12"
  },
  {
    id: "piano",
    nameAr: "معزوفة بيانو كلاسيكية هادئة",
    nameEn: "Classical Calm Piano",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: "5:44"
  },
  {
    id: "ambient",
    nameAr: "أجواء سينمائية عميقة",
    nameEn: "Cinematic Deep Ambient",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    duration: "5:18"
  }
];

interface YoutubePreset {
  id: string;
  titleAr: string;
  titleEn: string;
  videoId: string;
}

const YOUTUBE_PRESETS: YoutubePreset[] = [
  {
    id: "lofigirl",
    titleAr: "بث لوفاي جيرل المباشر 🎧",
    titleEn: "Lofi Girl Live Beats 🎧",
    videoId: "jfKfPfyJRdk"
  },
  {
    id: "rainpiano",
    titleAr: "موسيقى بيانو مع صوت المطر 🌧️",
    titleEn: "Piano Music with Rain 🌧️",
    videoId: "v7BnYy_O_mY"
  },
  {
    id: "nature",
    titleAr: "أصوات طبيعية وغابة هادئة 🌲",
    titleEn: "Deep Nature Forest Sounds 🌲",
    videoId: "eZe4Q_58UTU"
  }
];

export default function MusicPanel({ lang }: MusicPanelProps) {
  const isAr = lang === 'ar';
  
  // Tabs: presets, local, youtube
  const [musicTab, setMusicTab] = useState<'presets' | 'local' | 'youtube'>('presets');
  
  // Custom states
  const [isPlaying, setIsPlaying] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [currentTrackName, setCurrentTrackName] = useState<string>("");
  
  // Native HTML5 Audio state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioProgress, setAudioProgress] = useState(0); // 0 to 100
  const [currentTimeStr, setCurrentTimeStr] = useState("0:00");
  const [durationStr, setDurationStr] = useState("0:00");
  const [volume, setVolume] = useState(80); // 0 to 100
  const [isMuted, setIsMuted] = useState(false);
  
  // Local File states
  const [localFile, setLocalFile] = useState<File | null>(null);
  const [localAudioUrl, setLocalAudioUrl] = useState<string | null>(null);
  
  // YouTube states
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Parse YouTube video id
  const extractYoutubeId = (url: string): string | null => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  // Setup HTML5 audio listener
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      if (audio.duration) {
        setAudioProgress((audio.currentTime / audio.duration) * 100);
        setCurrentTimeStr(formatTime(audio.currentTime));
      }
    };

    const handleLoadedMetadata = () => {
      setDurationStr(formatTime(audio.duration));
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setAudioProgress(0);
      setCurrentTimeStr("0:00");
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [localAudioUrl, activePresetId]);

  // Handle play/pause toggle for HTML5 Audio
  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.error("Audio play failed:", err);
      });
    }
  };

  // Format time in mm:ss
  const formatTime = (secs: number): string => {
    if (isNaN(secs)) return "0:00";
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  // Adjust volume
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setVolume(value);
    if (audioRef.current) {
      audioRef.current.volume = value / 100;
    }
    if (value > 0) setIsMuted(false);
  };

  // Toggle Mute
  const toggleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.volume = volume / 100;
        setIsMuted(false);
      } else {
        audioRef.current.volume = 0;
        setIsMuted(true);
      }
    }
  };

  // Seek bar
  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setAudioProgress(value);
    if (audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = (value / 100) * audioRef.current.duration;
    }
  };

  // Action play preset track
  const playPreset = (preset: AudioPreset) => {
    // If Youtube was active, close it
    setActiveVideoId(null);
    
    if (activePresetId === preset.id) {
      togglePlayPause();
    } else {
      // Pause current
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      setActivePresetId(preset.id);
      setLocalAudioUrl(null);
      setLocalFile(null);
      setCurrentTrackName(isAr ? preset.nameAr : preset.nameEn);
      
      // Delay briefly to allow useEffect ref update
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.src = preset.url;
          audioRef.current.load();
          audioRef.current.volume = volume / 100;
          audioRef.current.play().then(() => {
            setIsPlaying(true);
          }).catch(e => console.warn(e));
        }
      }, 50);
    }
  };

  // Setup local audio upload
  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files ? e.target.files[0] : null;
    if (file) {
      // If Youtube was active, close it
      setActiveVideoId(null);
      
      if (localAudioUrl) {
        URL.revokeObjectURL(localAudioUrl);
      }
      
      if (audioRef.current) {
        audioRef.current.pause();
      }

      const fileUrl = URL.createObjectURL(file);
      setLocalFile(file);
      setLocalAudioUrl(fileUrl);
      setActivePresetId(null);
      setCurrentTrackName(file.name);
      
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.src = fileUrl;
          audioRef.current.load();
          audioRef.current.volume = volume / 100;
          audioRef.current.play().then(() => {
            setIsPlaying(true);
          }).catch(e => console.warn(e));
        }
      }, 50);
    }
  };

  // Handle triggering local file
  const selectLocalFile = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  // Load YouTube Video ID
  const handleLoadYoutube = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const vidId = extractYoutubeId(youtubeUrl);
    if (vidId) {
      // Turn off HTML5 Audio player
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
      setActivePresetId(null);
      setActiveVideoId(vidId);
      setYoutubeUrl("");
    } else if (youtubeUrl.length === 11) {
      // Direct Video ID typed
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
      setActivePresetId(null);
      setActiveVideoId(youtubeUrl);
      setYoutubeUrl("");
    } else {
      alert(isAr ? "رابط يوتيوب غير صالح! يرجى إدخال رابط يوتيوب صحيح." : "Invalid YouTube link. Please input a correct link.");
    }
  };

  const playYoutubePreset = (presetVideoId: string) => {
    // Turn off HTML5 Audio player
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    setActivePresetId(null);
    setActiveVideoId(presetVideoId);
  };

  return (
    <div className="flex flex-col gap-4 text-white p-2" id="music-player-panel">
      {/* Header Topic */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 justify-between">
        <div className="flex items-center gap-2">
          <Music className="w-5 h-5 text-cyan-400 animate-soft-pulse animate-spin-slow" />
          <span className="font-bold text-sm font-display">
            {isAr ? "المشغل الموسيقي المحيطي" : "Ambient Music Space"}
          </span>
        </div>
        <span className="text-[10px] bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded-full font-mono">
          BG Music
        </span>
      </div>

      {/* Sub tabs switches */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-850">
        <button
          onClick={() => setMusicTab('presets')}
          className={`flex flex-col items-center gap-1 py-2 text-[11px] font-bold rounded-lg transition-all ${
            musicTab === 'presets' ? 'bg-cyan-900/40 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>{isAr ? "ألحان جاهزة" : "Presets"}</span>
        </button>

        <button
          onClick={() => setMusicTab('local')}
          className={`flex flex-col items-center gap-1 py-2 text-[11px] font-bold rounded-lg transition-all ${
            musicTab === 'local' ? 'bg-cyan-900/40 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Library className="w-3.5 h-3.5" />
          <span>{isAr ? "ملف محلي" : "My Device"}</span>
        </button>

        <button
          onClick={() => setMusicTab('youtube')}
          className={`flex flex-col items-center gap-1 py-2 text-[11px] font-bold rounded-lg transition-all ${
            musicTab === 'youtube' ? 'bg-cyan-900/40 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Youtube className="w-3.5 h-3.5" />
          <span>{isAr ? "يوتيوب" : "YouTube"}</span>
        </button>
      </div>

      {/* Main Tab Panels Content */}
      <div className="flex-1 min-h-[160px]">
        {/* 1. Presets Panel */}
        {musicTab === 'presets' && (
          <div className="flex flex-col gap-2 animate-fade-in">
            <p className="text-[10px] text-slate-400 mb-1 leading-relaxed">
              {isAr ? "شغّل مقاطع كلاسيكية مريحة للأعصاب لزيادة التركيز أثناء تعديل الصور:" : "Listen to calming, royalty-free audio tracks to focus while design editing:"}
            </p>
            <div className="flex flex-col gap-1.5">
              {AUDIO_PRESETS.map((preset) => {
                const isThisActive = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => playPreset(preset)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-right transition-all group ${
                      isThisActive 
                        ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-300 shadow-md' 
                        : 'bg-slate-900/30 border-slate-850 hover:bg-slate-900/50 hover:border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 text-right flex-1 min-w-0">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                        isThisActive ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400 group-hover:text-white'
                      }`}>
                        {isThisActive && isPlaying ? (
                          <div className="flex items-end gap-0.5 h-3.5">
                            <span className="w-0.5 h-2 bg-slate-950 animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                            <span className="w-0.5 h-3.5 bg-slate-950 animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                            <span className="w-0.5 h-1.5 bg-slate-950 animate-bounce" style={{ animationDelay: '0.5s' }}></span>
                          </div>
                        ) : (
                          <Play className="w-3.5 h-3.5 stroke-[2.5]" />
                        )}
                      </div>
                      <div className="flex flex-col text-right min-w-0 flex-1">
                        <span className="text-xs font-semibold truncate leading-tight">
                          {isAr ? preset.nameAr : preset.nameEn}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono mt-0.5">
                          {isAr ? "صوت افتراضي" : "System Preset"} • {preset.duration}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Local Media Library Panel */}
        {musicTab === 'local' && (
          <div className="flex flex-col gap-3 animate-fade-in">
            <p className="text-[10px] text-slate-400 mb-1 leading-relaxed">
              {isAr 
                ? "اختر أي ملف صوتي مسجل أو محفوظ في مستندات جهازك الذكي لتشغيله في الخلفية:" 
                : "Select any sound, melody, or music file stored in your device's library:"}
            </p>

            <input
              type="file"
              ref={fileInputRef}
              accept="audio/*"
              onChange={handleLocalFileChange}
              className="hidden"
            />

            {!localFile ? (
              <button
                type="button"
                onClick={selectLocalFile}
                className="flex flex-col items-center justify-center gap-2.5 p-6 border-2 border-dashed border-slate-800 hover:border-cyan-500/50 bg-slate-900/20 hover:bg-slate-950 rounded-2xl transition-all cursor-pointer text-slate-400 hover:text-cyan-400"
              >
                <Upload className="w-7 h-7" />
                <div className="flex flex-col text-center">
                  <span className="text-xs font-bold">{isAr ? "تحميل صوت من جهازي" : "Load Audio File"}</span>
                  <span className="text-[9px] text-slate-500 mt-1">MP3, WAV, M4A, AAC, etc.</span>
                </div>
              </button>
            ) : (
              <div className="border border-cyan-500/15 bg-slate-950 rounded-xl p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-bold text-cyan-400">
                  <span className="flex items-center gap-1">
                    <FileAudio className="w-3.5 h-3.5 shrink-0" />
                    <span>{isAr ? "الملف النشط:" : "Active Local File:"}</span>
                  </span>
                  <button 
                    onClick={selectLocalFile}
                    className="text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 py-1 px-2.5 rounded-md transition-all active:scale-95"
                  >
                    {isAr ? "تغيير الملف" : "Substitute File"}
                  </button>
                </div>
                <p className="text-xs font-medium text-slate-200 truncate mt-1 leading-tight">
                  {localFile.name}
                </p>
                <p className="text-[9px] text-slate-500 font-mono">
                  {(localFile.size / (1024 * 1024)).toFixed(2)} MB • {isAr ? "تم التحميل بنجاح" : "Loaded Successfully"}
                </p>
              </div>
            )}
          </div>
        )}

        {/* 3. YouTube Search Stream Panel */}
        {musicTab === 'youtube' && (
          <div className="flex flex-col gap-3 animate-fade-in">
            <p className="text-[10px] text-slate-400 leading-relaxed">
              {isAr 
                ? "أدخل رابط فيديو يوتيوب أو اختر من الاقتراحات المجهزة لتشغيل البث الصوتي:" 
                : "Enter any YouTube link or pick from recommended focus background channels:"}
            </p>

            <form onSubmit={handleLoadYoutube} className="flex gap-1.5">
              <div className="relative flex-1">
                <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder={isAr ? "ألصق رابط يوتيوب هنا..." : "Paste YouTube link here..."}
                  className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl pl-9 pr-3 py-2 text-slate-100 focus:outline-none font-sans"
                />
              </div>
              <button
                type="submit"
                disabled={!youtubeUrl.trim()}
                className="px-3 py-2 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1 active:scale-95 disabled:opacity-40 transition-all shrink-0"
              >
                <span>{isAr ? "تشغيل" : "Listen"}</span>
              </button>
            </form>

            <div className="flex flex-col gap-1.5 mt-1">
              <span className="text-[9px] text-slate-400 font-bold">{isAr ? "قنوات بث مقترحة:" : "Recommended Channels:"}</span>
              <div className="grid grid-cols-1 gap-1.5">
                {YOUTUBE_PRESETS.map((preset) => {
                  const isActiveYt = activeVideoId === preset.videoId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => playYoutubePreset(preset.videoId)}
                      className={`flex items-center justify-between p-2 rounded-xl text-right transition-all text-xs border ${
                        isActiveYt 
                          ? 'bg-red-950/20 border-red-500/35 text-red-300' 
                          : 'bg-slate-900/30 border-slate-850 hover:bg-slate-900/50 text-slate-300'
                      }`}
                    >
                      <span className="truncate flex-1 font-sans font-semibold">
                        {isAr ? preset.titleAr : preset.titleEn}
                      </span>
                      <div className="flex items-center gap-1 text-[9px] font-bold text-red-400">
                        <Radio className={`w-3 h-3 ${isActiveYt ? 'animate-pulse' : ''}`} />
                        <span>Live</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Hidden HTML5 Audio Element */}
      {(localAudioUrl || activePresetId) && (
        <audio
          ref={audioRef}
          src={localAudioUrl || undefined}
          loop
          className="hidden"
        />
      )}

      {/* HTML5 Customized Embedded Player Card */}
      {(localAudioUrl || activePresetId) && (
        <div className="border border-cyan-500/20 bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl p-3 flex flex-col gap-2 mt-2 shadow-inner">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
              <Music className={`w-4 h-4 text-cyan-400 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[10px] text-cyan-400 font-bold">{isAr ? "المشغّل الصوتي النشط:" : "Active Player:"}</span>
              <span className="text-xs font-semibold truncate text-slate-100">
                {currentTrackName || (isAr ? "مسار بدون عنوان" : "Untitled Track")}
              </span>
            </div>
          </div>

          {/* Progress Slider */}
          <div className="flex flex-col gap-1">
            <input
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={audioProgress}
              onChange={handleProgressChange}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
            <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono">
              <span>{currentTimeStr}</span>
              <span>{durationStr}</span>
            </div>
          </div>

          {/* Controls bar */}
          <div className="flex items-center justify-between gap-2.5">
            {/* Play/Pause */}
            <button
              onClick={togglePlayPause}
              className="w-8 h-8 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center font-bold hover:bg-cyan-400 hover:scale-105 active:scale-95 transition-all outline-none"
            >
              {isPlaying ? <Pause className="w-4 h-4 stroke-[2.5]" /> : <Play className="w-4 h-4 fill-slate-950 stroke-[2.5]" />}
            </button>

            {/* Volume section */}
            <div className="flex items-center gap-1.5 flex-1 max-w-[120px]">
              <button onClick={toggleMute} className="text-slate-400 hover:text-white transition-all">
                {isMuted || volume === 0 ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* YouTube Live mini player container */}
      {activeVideoId && (
        <div className="flex flex-col gap-1.5 border border-red-500/15 bg-slate-950/80 rounded-2xl p-2.5 mt-2 animate-fade-in shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-red-400 mb-1">
            <span className="flex items-center gap-1">
              <Youtube className="w-3.5 h-3.5 fill-red-500 stroke-none" />
              <span>{isAr ? "مشغل اليوتيوب المصغر" : "YouTube Audio Player"}</span>
            </span>
            <button 
              onClick={() => setActiveVideoId(null)}
              className="text-[9px] bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 py-0.5 px-2 rounded"
            >
              {isAr ? "إغلاق" : "Close"}
            </button>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-slate-900 aspect-video w-full bg-slate-950">
            <iframe
              src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1&enablejsapi=1&origin=${window.location.origin}`}
              title="YouTube background stream"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            ></iframe>
          </div>
          <p className="text-[9px] text-slate-500 text-center leading-relaxed mt-1">
            {isAr 
              ? "يتم تشغيل الصوت من يوتيوب مباشرة. يرجى كتم أو رفع الصوت باستخدام مشغل الفيديو أعلاه." 
              : "Audio is streaming directly from YouTube. Control the parameters directly on the player."}
          </p>
        </div>
      )}
    </div>
  );
}
