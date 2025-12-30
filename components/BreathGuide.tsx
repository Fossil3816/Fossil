import React, { useState, useEffect, useRef } from 'react';
import { X, Zap, ZapOff, Wind } from 'lucide-react';

interface BreathGuideProps {
  onClose: () => void;
}

type Phase = 'inhale' | 'hold' | 'exhale';

export const BreathGuide: React.FC<BreathGuideProps> = ({ onClose }) => {
  const [phase, setPhase] = useState<Phase>('inhale');
  const [timeLeft, setTimeLeft] = useState(4); // Seconds
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [isActive, setIsActive] = useState(true);

  // Refs for cleanup
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const vibeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(0);

  // Haptic Helper for Web
  const triggerHaptic = (duration: number) => {
    if (hapticsEnabled && navigator.vibrate) {
      navigator.vibrate(duration);
    }
  };

  // === Core Breathing Loop ===
  useEffect(() => {
    if (!isActive) return;

    const runCycle = () => {
      // 1. Inhale (4s)
      setPhase('inhale');
      setTimeLeft(4);
      startTimeRef.current = Date.now();
      scheduleInhaleHaptics();

      timerRef.current = setTimeout(() => {
        // 2. Exhale (8s) - Skipping 'hold' for smoother flow per prompt request for 2 phases logic
        // But visual usually needs a split second transition. 
        // We will jump straight to exhale as per prompt "Inhale 4s... Exhale 8s"
        setPhase('exhale');
        setTimeLeft(8);
        startTimeRef.current = Date.now();
        scheduleExhaleHaptics();

        timerRef.current = setTimeout(() => {
           // Loop back
           runCycle();
        }, 8000);
      }, 4000);
    };

    runCycle();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (vibeRef.current) clearTimeout(vibeRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]); // Re-run if active toggles, but mainly runs once on mount

  // === Haptic Logic ===
  
  // Inhale: Vibrate faster and faster
  const scheduleInhaleHaptics = () => {
    if (!hapticsEnabled) return;
    
    const duration = 4000;
    const now = Date.now();
    const elapsed = now - startTimeRef.current;
    
    if (elapsed >= duration) return;

    // Logic: Interval decreases from 400ms to 100ms
    const progress = elapsed / duration; // 0 to 1
    const nextInterval = 400 - (progress * 300); // Gets faster
    
    triggerHaptic(15); // Light tap

    vibeRef.current = setTimeout(() => {
        scheduleInhaleHaptics();
    }, nextInterval);
  };

  // Exhale: Vibrate slower and slower
  const scheduleExhaleHaptics = () => {
    if (!hapticsEnabled) return;

    const duration = 8000;
    const now = Date.now();
    const elapsed = now - startTimeRef.current;

    if (elapsed >= duration) return;

    // Logic: Interval increases from 200ms to 800ms
    const progress = elapsed / duration;
    const nextInterval = 200 + (progress * 600); // Gets slower

    triggerHaptic(30); // Medium thud

    vibeRef.current = setTimeout(() => {
        scheduleExhaleHaptics();
    }, nextInterval);
  };

  // === Visual Countdown ===
  useEffect(() => {
      const interval = setInterval(() => {
          setTimeLeft(prev => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(interval);
  }, [phase]);


  // Styles
  const getCircleStyle = () => {
      if (phase === 'inhale') return 'scale-150 opacity-100 duration-[4000ms] ease-out'; // Expanding
      if (phase === 'exhale') return 'scale-100 opacity-80 duration-[8000ms] ease-in-out'; // Shrinking
      return '';
  };

  const getPhaseText = () => {
      if (phase === 'inhale') return '吸气';
      if (phase === 'exhale') return '呼气';
      return '准备';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 backdrop-blur-xl animate-fade-in">
        {/* Controls */}
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
            <button 
                onClick={() => setHapticsEnabled(!hapticsEnabled)}
                className={`p-3 rounded-full transition-colors ${hapticsEnabled ? 'bg-primary/20 text-primary-text' : 'bg-gray-100 text-gray-400'}`}
            >
                {hapticsEnabled ? <Zap size={20} fill="currentColor" /> : <ZapOff size={20} />}
            </button>
            <button 
                onClick={onClose}
                className="p-3 rounded-full bg-gray-100 text-secondary-text hover:bg-gray-200"
            >
                <X size={20} />
            </button>
        </div>

        {/* Animation Center */}
        <div className="relative flex items-center justify-center">
            {/* Outer Glow Ring */}
            <div className={`
                absolute w-64 h-64 rounded-full bg-primary/20 blur-3xl transition-all
                ${phase === 'inhale' ? 'scale-150 opacity-60' : 'scale-100 opacity-20'}
                duration-[4000ms]
            `} />

            {/* Breathing Circle */}
            <div className={`
                w-48 h-48 rounded-full bg-gradient-to-br from-primary to-green-300 shadow-glow flex items-center justify-center
                transition-all transform will-change-transform
                ${getCircleStyle()}
            `}>
                <div className="text-white text-center">
                    <div className="text-3xl font-bold mb-1">{getPhaseText()}</div>
                    <div className="text-sm opacity-80 font-medium tracking-widest uppercase">
                        {phase === 'inhale' ? 'Inhale' : 'Exhale'}
                    </div>
                </div>
            </div>

            {/* Instruction Text */}
            <div className="absolute top-[120%] text-center">
                 <p className="text-secondary-text text-sm mb-2">跟随震动节奏呼吸</p>
                 <div className="flex items-center gap-2 justify-center text-xs font-mono text-gray-400">
                     <Wind size={12} />
                     <span>4-7-8 Zen Breathing</span>
                 </div>
            </div>
        </div>
    </div>
  );
};
