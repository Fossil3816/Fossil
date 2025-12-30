
import React, { useState, useRef } from 'react';
import { Sparkles, Loader2, Volume2, Wand2, Zap } from 'lucide-react';
import { getMoodRecommendation, generateSpeech, decodePcmToBuffer } from '../services/geminiService';
import { zenAudio } from '../services/audioEngine';
import { EmotionInputCard } from './EmotionInputCard';
import { PersonaSelector, PERSONAS } from './PersonaSelector';

interface AiMoodMixerProps {
  onRecommend: (soundId: string, personaId: string) => void;
  onCustomSynthesis?: (config: any, melodyMode?: string) => void; // 增加 melodyMode 支持
  onClose?: () => void;
}

export const AiMoodMixer: React.FC<AiMoodMixerProps> = ({ onRecommend, onCustomSynthesis, onClose }) => {
  const [mood, setMood] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [selectedPersonaId, setSelectedPersonaId] = useState(PERSONAS[0].id);
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);
  const [isLocalSynthesis, setIsLocalSynthesis] = useState(false); 
  const audioCtxRef = useRef<AudioContext | null>(null);

  const voiceMap: Record<string, string> = {
    'yuki': 'Kore',
    'dr_k': 'Puck',
    'forest': 'Zephyr'
  };

  const handleMix = async () => {
    if (!mood.trim()) return;
    
    // 强制恢复 AudioContext，确保后续播放不被拦截
    await zenAudio.resumeContext();
    
    setLoading(true);
    setSuggestion(null);
    setIsLocalSynthesis(false);

    // --- 1. 拦截关键词 -> 本地映射系统 ---
    const localMatch = zenAudio.mapTextToSynthesis(mood);
    if (localMatch) {
      setIsLocalSynthesis(true);
      setSuggestion(localMatch.message);
      setLoading(false);
      setIsVoiceLoading(true);

      // 立即触发噪音合成引擎 (带有 2 秒淡入)
      zenAudio.play(
        localMatch.config.noiseType,
        { 
          frequency: localMatch.config.frequency, 
          q: localMatch.config.q, 
          type: localMatch.config.filterType 
        },
        localMatch.config.lfo
      );

      // 同步开启并调整旋律引擎模式
      // Fix: localMatch.melodyMode should be localMatch.theme based on audioEngine return type
      if (localMatch.theme) {
          zenAudio.setMelodyActive(true, localMatch.theme);
          // 这里我们假设本地合成会顺便开启旋律层以增加沉浸感
      }

      try {
        const voiceName = voiceMap[selectedPersonaId] || 'Kore';
        const base64Audio = await generateSpeech(localMatch.message, voiceName);
        if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        const buffer = await decodePcmToBuffer(base64Audio, audioCtxRef.current);
        const source = audioCtxRef.current.createBufferSource();
        const speechGain = audioCtxRef.current.createGain();
        speechGain.gain.setValueAtTime(0.6, audioCtxRef.current.currentTime);
        source.buffer = buffer;
        source.connect(speechGain);
        speechGain.connect(audioCtxRef.current.destination);
        source.start();
      } catch (e) {
        console.error("Local match voice error", e);
      }

      setIsVoiceLoading(false);
      setTimeout(() => onClose?.(), 5000);
      return;
    }

    // --- 2. Gemini 流程 ---
    try {
      const selectedPersona = PERSONAS.find(p => p.id === selectedPersonaId);
      const result = await getMoodRecommendation(mood, selectedPersona?.systemPrompt);
      
      setSuggestion(result.message);
      setLoading(false);
      setIsVoiceLoading(true);

      const voiceName = voiceMap[selectedPersonaId] || 'Kore';
      const base64Audio = await generateSpeech(result.message, voiceName);
      
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const buffer = await decodePcmToBuffer(base64Audio, audioCtxRef.current);
      const source = audioCtxRef.current.createBufferSource();
      const speechGain = audioCtxRef.current.createGain();
      speechGain.gain.setValueAtTime(0.6, audioCtxRef.current.currentTime);
      source.buffer = buffer;
      source.connect(speechGain);
      speechGain.connect(audioCtxRef.current.destination);
      source.start();

      setIsVoiceLoading(false);
      setTimeout(() => {
        onRecommend(result.soundId, selectedPersonaId);
      }, 1500);

    } catch (err) {
      console.error(err);
      setLoading(false);
      setIsVoiceLoading(false);
    }
  };

  return (
    <div className="relative w-full max-h-[70vh] overflow-y-auto no-scrollbar">
      <div className="text-center mb-6">
        <h3 className="font-bold text-xl text-primary-text flex items-center justify-center gap-2">
            {isLocalSynthesis ? (
               <Zap size={20} className="text-amber-400 fill-amber-100 animate-bounce" />
            ) : (
               <Wand2 size={20} className="text-primary fill-primary/20 animate-pulse" />
            )}
            <span>{isLocalSynthesis ? '本地瞬时合成' : 'AI 情绪调音师'}</span>
        </h3>
        <p className="text-xs text-secondary-text mt-1">
          {isLocalSynthesis ? '直接驱动 Web Audio 物理引擎' : 'Gemini AI 实时分析并推荐'}
        </p>
      </div>

      {!suggestion ? (
        <div className="animate-fade-in">
             <PersonaSelector 
                selectedId={selectedPersonaId}
                onSelect={setSelectedPersonaId}
                disabled={loading}
             />
             <EmotionInputCard 
                value={mood}
                onChange={setMood}
                onSubmit={handleMix}
                isLoading={loading}
                placeholder={isLocalSynthesis ? "输入'早晨'、'深海'、'放松'试试看..." : "描述您的状态，例如'压力很大'..."}
             />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-4 animate-fade-in text-center">
            <div className={`w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6 text-4xl shadow-glow transition-all ${isVoiceLoading ? 'animate-pulse scale-110' : ''}`}>
                {isLocalSynthesis ? '🔊' : PERSONAS.find(p => p.id === selectedPersonaId)?.icon || '✨'}
            </div>
            
            <p className="text-xl font-serif italic text-primary-text mb-6 leading-relaxed px-4">
                "{suggestion}"
            </p>
            
            <div className="flex items-center gap-3 text-xs text-secondary-text bg-gray-50 px-4 py-2 rounded-full border border-gray-100">
               {isVoiceLoading ? (
                 <>
                   <Loader2 size={14} className="animate-spin text-primary" />
                   <span>正在为您调配音频参数...</span>
                 </>
               ) : (
                 <>
                   <Volume2 size={14} className="text-primary animate-bounce" />
                   <span>正在为您倾情播报...</span>
                 </>
               )}
            </div>
            
            {isLocalSynthesis && (
              <div className="mt-4 text-[10px] text-primary font-bold uppercase tracking-widest opacity-60">
                Synthesis Active: Physical Engine Mode
              </div>
            )}
        </div>
      )}
    </div>
  );
};
