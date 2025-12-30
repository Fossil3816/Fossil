
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SoundGrid } from './components/SoundGrid';
import { ZenPlayer } from './components/ZenPlayer';
import { AiMoodMixer } from './components/AiMoodMixer';
import { ProfileView } from './components/ProfileView';
import { FavoritesView } from './components/FavoritesView';
import { BreathGuide } from './components/BreathGuide';
import { BackgroundWaves } from './components/BackgroundWaves';
import { RainyEditor } from './components/RainyEditor';
import { INITIAL_SOUNDS } from './constants';
import { PERSONAS } from './components/PersonaSelector';
import { Sparkles, X, CloudRain, Check } from 'lucide-react';
import { zenAudio, MelodyThemeId } from './services/audioEngine';

type ViewMode = 'home' | 'profile' | 'favorites';

const GUIDE_KEY = 'aura_has_seen_rain_editor_guide';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewMode>('home');
  const [showAiModal, setShowAiModal] = useState(false);
  const [showBreathGuide, setShowBreathGuide] = useState(false);
  const [showRainyEditor, setShowRainyEditor] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const [activeSoundId, setActiveSoundId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const [volume, setVolume] = useState(80);
  const [timer, setTimer] = useState<number | null>(null);
  const [mixLayerActive, setMixLayerActive] = useState(false); 
  const [melodyActive, setMelodyActive] = useState(false); 
  const [melodyTheme, setMelodyTheme] = useState<MelodyThemeId>('morning'); 
  const [favorites, setFavorites] = useState<string[]>([]);

  // 检查是否显示引导
  useEffect(() => {
    const hasSeen = localStorage.getItem(GUIDE_KEY);
    if (!hasSeen) {
      const timer = setTimeout(() => setShowGuide(true), 1500); // 延迟显示，让首屏先稳定
      return () => clearTimeout(timer);
    }
  }, []);

  const dismissGuide = () => {
    setShowGuide(false);
    localStorage.setItem(GUIDE_KEY, 'true');
  };

  const openRainyEditor = () => {
    setShowRainyEditor(true);
    dismissGuide();
  };

  const handleSoundSelect = (id: string) => {
    if (activeSoundId === id) {
      setIsPlaying(!isPlaying);
    } else {
      setActiveSoundId(id);
      setIsPlaying(true);
      setMelodyActive(true);
    }
  };

  const handlePlayPause = () => {
    if (!activeSoundId && INITIAL_SOUNDS.length > 0) {
      setActiveSoundId(INITIAL_SOUNDS[0].id);
      setIsPlaying(true);
      setMelodyActive(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleToggleFavorite = () => {
    if (!activeSoundId) return;
    setFavorites(prev => prev.includes(activeSoundId) ? prev.filter(id => id !== activeSoundId) : [...prev, activeSoundId]);
  };

  const handleAiRecommend = (soundId: string, personaId?: string) => {
    setActiveSoundId(soundId);
    setIsPlaying(true);
    setShowAiModal(false);
    setMelodyActive(true);

    if (personaId) {
        const persona = PERSONAS.find(p => p.id === personaId);
        if (persona && persona.config) {
            setVolume(persona.config.baseVolume);
            setMixLayerActive(persona.config.mixLayer);
            return;
        }
    }
    setMixLayerActive(true); 
    setVolume(75);
  };

  const handleLocalSynthesis = (config: any, theme?: MelodyThemeId) => {
    if (theme) setMelodyTheme(theme);
    setMelodyActive(true);
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying && timer && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev && prev <= 1) {
             setIsPlaying(false);
             return null;
          }
          return prev ? prev - 1 : null;
        });
      }, 60000); 
    }
    return () => clearInterval(interval);
  }, [isPlaying, timer]);

  useEffect(() => {
    zenAudio.setMelodyActive(melodyActive && isPlaying, melodyTheme);
  }, [melodyActive, isPlaying, melodyTheme]);

  const activeSound = INITIAL_SOUNDS.find(s => s.id === activeSoundId);
  const isCurrentFavorite = activeSoundId ? favorites.includes(activeSoundId) : false;
  const backgroundClass = activeSound ? activeSound.theme.cardBg : 'bg-canvas';

  const toggleView = (view: ViewMode) => setCurrentView(prev => prev === view ? 'home' : view);

  const renderContent = () => {
      switch (currentView) {
          case 'home':
              return (
                <>
                    <div className="mb-6">
                        <h2 className="text-2xl font-semibold mb-2 text-primary-text">自然声景</h2>
                        <p className="text-secondary-text text-sm">选择你的专属氛围，或让 AI 为你调配。</p>
                    </div>
                    <SoundGrid sounds={INITIAL_SOUNDS} activeId={activeSoundId} isPlaying={isPlaying} onSelect={handleSoundSelect} />
                </>
              );
          case 'profile': return <ProfileView />;
          case 'favorites': return <FavoritesView favorites={favorites} allSounds={INITIAL_SOUNDS} activeSoundId={activeSoundId} isPlaying={isPlaying} onSelect={handleSoundSelect} onGoHome={() => setCurrentView('home')} />;
          default: return null;
      }
  };

  return (
    <div className={`min-h-screen ${backgroundClass} text-primary-text font-sans transition-colors duration-1000 overflow-x-hidden relative`}>
      <BackgroundWaves />

      <div className="max-w-md mx-auto min-h-screen flex flex-col relative pb-40 z-10">
        <Header onAiClick={() => setShowAiModal(true)} onProfileClick={() => toggleView('profile')} onFavoritesClick={() => toggleView('favorites')} currentView={currentView} />

        <main className="flex-1 px-6 pt-4 animate-fade-in relative z-10">
          {renderContent()}
        </main>

        {!showAiModal && !showBreathGuide && currentView === 'home' && (
          <div className="fixed bottom-32 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-3">
             <button 
                onClick={() => setShowAiModal(true)}
                className={`group flex items-center gap-2 bg-surface pl-4 pr-5 py-3 rounded-full shadow-soft border border-white/50 hover:shadow-glow hover:scale-105 active:scale-95 transition-all duration-300 ${activeSoundId ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
             >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-green-300 flex items-center justify-center text-primary-text group-hover:rotate-12 transition-transform">
                  <Sparkles size={16} fill="white" className="text-white" />
                </div>
                <span className="font-medium text-sm text-primary-text">AI 情绪调音</span>
             </button>

             <div className="relative">
                {/* 引导气泡 */}
                {showGuide && (
                    <div className="absolute bottom-[110%] left-1/2 -translate-x-1/2 w-64 animate-float-slow z-50">
                        <div className="bg-slate-900/90 backdrop-blur-xl rounded-[20px] p-4 shadow-2xl border border-white/10 relative">
                            <button 
                                onClick={(e) => { e.stopPropagation(); dismissGuide(); }}
                                className="absolute top-2 right-2 p-1 text-white/30 hover:text-white"
                            >
                                <X size={14} />
                            </button>
                            <h4 className="text-white font-bold text-sm mb-1 pr-4">打造你的专属雨窗</h4>
                            <p className="text-white/60 text-[11px] leading-relaxed mb-3">
                                点击开启沉浸调整：支持上传自定义背景图，并可自由调节降雨量、雾气厚度及玻璃折射指数。
                            </p>
                            <button 
                                onClick={(e) => { e.stopPropagation(); openRainyEditor(); }}
                                className="w-full py-1.5 bg-primary rounded-lg text-slate-900 text-[11px] font-bold flex items-center justify-center gap-1 hover:brightness-110 active:scale-95 transition-all"
                            >
                                <Check size={12} strokeWidth={3} />
                                立即体验
                            </button>
                            {/* 气泡小三角 */}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 border-[8px] border-transparent border-t-slate-900/90" />
                        </div>
                    </div>
                )}
                
                <button 
                    onClick={openRainyEditor}
                    className={`w-12 h-12 bg-white/80 backdrop-blur-md rounded-full shadow-soft flex items-center justify-center text-primary border border-white hover:scale-110 active:scale-95 transition-all group ${showGuide ? 'animate-pulse-subtle z-50 ring-4 ring-primary/20' : ''}`}
                >
                    <CloudRain size={20} className="group-hover:animate-bounce" />
                </button>
             </div>
          </div>
        )}
        
        <div className={`fixed bottom-0 left-0 right-0 z-40 transition-transform duration-500 ${activeSoundId ? 'translate-y-0' : 'translate-y-[120%]'}`}>
          <div className="max-w-md mx-auto px-4 pb-6">
             <ZenPlayer 
               isPlaying={isPlaying} onPlayPause={handlePlayPause} currentSound={activeSound}
               volume={volume} onVolumeChange={setVolume} timer={timer} onSetTimer={setTimer}
               mixLayerActive={mixLayerActive} onToggleMixLayer={() => setMixLayerActive(!mixLayerActive)}
               melodyActive={melodyActive} onToggleMelody={() => setMelodyActive(!melodyActive)}
               melodyTheme={melodyTheme} onCycleTheme={() => {
                  const themes: MelodyThemeId[] = ['morning', 'deep_ocean', 'zen_temple'];
                  const nextIdx = (themes.indexOf(melodyTheme) + 1) % themes.length;
                  setMelodyTheme(themes[nextIdx]);
               }}
               isFavorite={isCurrentFavorite} onToggleFavorite={handleToggleFavorite}
               onOpenBreathGuide={() => setShowBreathGuide(true)}
             />
          </div>
        </div>
      </div>

      {showAiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
          <div className="absolute inset-0 bg-white/60 backdrop-blur-xl animate-fade-in" onClick={() => setShowAiModal(false)} />
          <div className="relative w-full max-w-md bg-white/40 rounded-3xl p-1 animate-slide-up shadow-2xl ring-1 ring-white/50">
             <button onClick={() => setShowAiModal(false)} className="absolute -top-12 right-0 w-10 h-10 flex items-center justify-center rounded-full bg-white/50 text-secondary-text"><X size={20} /></button>
             <div className="bg-surface rounded-[20px] p-6 shadow-sm">
                <AiMoodMixer 
                  onRecommend={handleAiRecommend} 
                  onCustomSynthesis={handleLocalSynthesis}
                  onClose={() => setShowAiModal(false)} 
                />
             </div>
          </div>
        </div>
      )}

      {showBreathGuide && <BreathGuide onClose={() => setShowBreathGuide(false)} />}
      {showRainyEditor && <RainyEditor onClose={() => setShowRainyEditor(false)} />}
    </div>
  );
};

export default App;