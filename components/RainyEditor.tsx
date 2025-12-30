
import React, { useState, useRef, useEffect } from 'react';
import { CloudRain, Upload, X, Sliders, Image as ImageIcon, Film, Loader2 } from 'lucide-react';
import { RainShader } from './RainShader';
import { zenAudio } from '../services/audioEngine';

interface RainyEditorProps {
  onClose: () => void;
}

const MOODY_KEYWORDS = [
  'foggy forest', 'rainy window', 'deep ocean', 'zen garden', 
  'minimalist landscape', 'cozy fireplace', 'northern lights', 
  'moody night', 'misty mountains', 'soft rain', 'abstract water'
];

const FALLBACK_WALLPAPERS = [
  'https://images.unsplash.com/photo-1493246507139-91e8bef99c02?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1518173946687-a4c8a07a7e8c?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1502481851512-e9e2529bbbf9?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1534067783941-51c9c23ceff3?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1532274402911-5a3b027c55b9?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1501630834273-4b5604d2ee31?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1470252649358-9646c80cc464?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1464802686167-b939a67e06d1?auto=format&fit=crop&w=1920&q=80'
];

export const RainyEditor: React.FC<RainyEditorProps> = ({ onClose }) => {
  const [showControls, setShowControls] = useState(false);
  const [rainAmount, setRainAmount] = useState(1.0);
  const [fogAmount, setFogAmount] = useState(0.5);
  const [refraction, setRefraction] = useState(0.3);
  const [mediaElement, setMediaElement] = useState<HTMLImageElement | HTMLVideoElement | null>(null);
  const [isChangingWallpaper, setIsChangingWallpaper] = useState(false);
  const [isDynamicActive, setIsDynamicActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef<number>(0);
  const baseParams = useRef({ rain: 1.0, fog: 0.5, refraction: 0.3 });

  // 呼吸模式的核心逻辑：Drift Algorithm
  useEffect(() => {
    if (isDynamicActive) {
      // 记录开启瞬间的基础设定值，以便在此基础上漂移
      baseParams.current = { rain: rainAmount, fog: fogAmount, refraction };
      
      const animate = (time: number) => {
        // 使用正弦波控制参数漂移，每个参数相位和频率略有不同，营造不可预测感
        const driftRain = baseParams.current.rain + Math.sin(time * 0.0005) * 0.3;
        const driftFog = baseParams.current.fog + Math.sin(time * 0.0003 + 2.0) * 0.2;
        const driftRef = baseParams.current.refraction + Math.sin(time * 0.0007 + 4.0) * 0.15;

        setRainAmount(Math.max(0.1, Math.min(2.0, driftRain)));
        setFogAmount(Math.max(0, Math.min(1.0, driftFog)));
        setRefraction(Math.max(0.05, Math.min(1.0, driftRef)));

        // 音频空间化漂移：在左右声道间 0.1Hz 极慢平移
        const pan = Math.sin(time * 0.0002);
        zenAudio.setPan(pan);

        requestRef.current = requestAnimationFrame(animate);
      };
      
      requestRef.current = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(requestRef.current);
      zenAudio.setPan(0); // 恢复中央声道
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [isDynamicActive]);

  const handleRandomWallpaper = async () => {
    if (isChangingWallpaper) return;
    setIsChangingWallpaper(true);
    try {
      const isApiStrategy = Math.random() > 0.4;
      let imageUrl = '';
      if (isApiStrategy) {
        const randomKeyword = MOODY_KEYWORDS[Math.floor(Math.random() * MOODY_KEYWORDS.length)];
        imageUrl = `https://images.unsplash.com/featured/1920x1080?${encodeURIComponent(randomKeyword)}&sig=${Math.random()}`;
      } else {
        imageUrl = FALLBACK_WALLPAPERS[Math.floor(Math.random() * FALLBACK_WALLPAPERS.length)];
      }
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = imageUrl;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        setTimeout(() => reject(new Error('Timeout')), 10000);
      });
      setMediaElement(img);
    } catch (error) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = FALLBACK_WALLPAPERS[Math.floor(Math.random() * FALLBACK_WALLPAPERS.length)];
      setMediaElement(img);
    } finally {
      setIsChangingWallpaper(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (file.type.startsWith('video/')) {
      const video = document.createElement('video');
      video.src = url;
      video.muted = true;
      video.loop = true;
      video.play();
      setMediaElement(video);
    } else {
      const img = new Image();
      img.src = url;
      img.onload = () => setMediaElement(img);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden flex flex-col items-center justify-center animate-fade-in">
      <div 
        key={mediaElement?.src || 'default'} 
        className="absolute inset-0 z-0 animate-fade-in transition-opacity duration-1000"
      >
        <RainShader 
          backgroundTexture={mediaElement}
          rainAmount={rainAmount}
          fogAmount={fogAmount}
          refraction={refraction}
        />
      </div>

      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20">
                <CloudRain size={20} className="animate-pulse" />
            </div>
            <div className="hidden sm:block">
                <h2 className="text-white font-bold tracking-wider">Aura沉浸编辑器</h2>
                <p className="text-white/40 text-[10px] uppercase font-medium">Immersive Atmosphere Lab</p>
            </div>
        </div>

        <div className="flex items-center gap-3">
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="group w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 hover:bg-white/20 transition-all"
                title="上传背景"
            >
                <Upload size={18} className="group-hover:-translate-y-0.5 transition-transform" />
            </button>
            <button 
                onClick={onClose}
                className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 hover:bg-rose-500/20 hover:text-rose-400 transition-all"
            >
                <X size={20} />
            </button>
        </div>
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept="image/*,video/*"
      />

      <div className="absolute bottom-8 z-20 flex flex-col items-center">
        {!showControls ? (
          <button 
            onClick={() => setShowControls(true)}
            className="w-14 h-14 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center text-white border border-white/20 shadow-2xl animate-bounce hover:scale-110 transition-transform"
          >
            <Sliders size={24} />
          </button>
        ) : (
          <div className="w-72 bg-black/40 backdrop-blur-2xl rounded-[32px] p-6 border border-white/10 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between mb-6">
                <span className="text-white/60 text-xs font-bold uppercase tracking-widest">环境调优</span>
                <button onClick={() => setShowControls(false)} className="text-white/30 hover:text-white">
                    <X size={16} />
                </button>
            </div>

            <div className={`space-y-6 transition-opacity duration-300 ${isDynamicActive ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                <div className="space-y-2">
                    <div className="flex justify-between text-[10px] text-white/40 font-bold uppercase">
                        <span>降雨量</span>
                        <span className="text-primary">{Math.round(rainAmount * 100)}%</span>
                    </div>
                    <input 
                        type="range" min="0" max="2" step="0.1" 
                        value={rainAmount} onChange={(e) => setRainAmount(parseFloat(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-full appearance-none accent-primary"
                    />
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-[10px] text-white/40 font-bold uppercase">
                        <span>雾气厚度</span>
                        <span className="text-primary">{Math.round(fogAmount * 100)}%</span>
                    </div>
                    <input 
                        type="range" min="0" max="1" step="0.05" 
                        value={fogAmount} onChange={(e) => setFogAmount(parseFloat(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-full appearance-none accent-primary"
                    />
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-[10px] text-white/40 font-bold uppercase">
                        <span>折射指数</span>
                        <span className="text-primary">{refraction.toFixed(2)}</span>
                    </div>
                    <input 
                        type="range" min="0" max="1" step="0.01" 
                        value={refraction} onChange={(e) => setRefraction(parseFloat(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-full appearance-none accent-primary"
                    />
                </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/5 flex gap-2">
                <button 
                  onClick={handleRandomWallpaper}
                  disabled={isChangingWallpaper}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-white/60 text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {isChangingWallpaper ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <ImageIcon size={12} />
                    )}
                    {isChangingWallpaper ? '寻觅中...' : '随机美图'}
                </button>
                <button 
                    onClick={() => setIsDynamicActive(!isDynamicActive)}
                    className={`flex-1 py-2 rounded-xl text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-2 ${isDynamicActive ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
                >
                    <Film size={12} className={isDynamicActive ? 'animate-pulse' : ''} /> 
                    {isDynamicActive ? '模式: 呼吸' : '动态声景'}
                </button>
            </div>
            
            {isDynamicActive && (
              <div className="mt-4 text-[9px] text-primary/60 text-center font-medium animate-pulse">
                系统接管中：环境参数正在自然漂移...
              </div>
            )}
          </div>
        )}
      </div>

      {!mediaElement && !showControls && (
        <div className="z-10 text-center animate-fade-in pointer-events-none">
            <h1 className="text-4xl sm:text-6xl font-black text-white/10 mb-4 italic tracking-tighter uppercase">Rainy Mood</h1>
            <p className="text-white/20 text-xs font-medium uppercase tracking-[0.5em]">点击下方按钮开启私人窗景</p>
        </div>
      )}
    </div>
  );
};
