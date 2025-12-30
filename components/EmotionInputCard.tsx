import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Loader2, Mic, MicOff } from 'lucide-react';

interface EmotionInputCardProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading?: boolean;
  placeholder?: string; // New prop for dynamic text
}

export const EmotionInputCard: React.FC<EmotionInputCardProps> = ({
  value,
  onChange,
  onSubmit,
  isLoading = false,
  placeholder
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const maxLength = 100;

  useEffect(() => {
    // Initialize Speech Recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false; // Stop after one sentence/pause
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'zh-CN';

      recognitionInstance.onstart = () => {
        setIsRecording(true);
      };

      recognitionInstance.onend = () => {
        setIsRecording(false);
      };

      recognitionInstance.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join('');
        
        if (event.results[0].isFinal) {
             onChange(value + (value ? ' ' : '') + transcript);
        }
      };

      recognitionInstance.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
      };

      setRecognition(recognitionInstance);
    }
  }, [value, onChange]);

  const toggleRecording = () => {
    if (!recognition) {
        alert("您的浏览器不支持语音输入功能。");
        return;
    }

    if (isRecording) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (newValue.length <= maxLength) {
      onChange(newValue);
    }
  };

  const hasContent = value.trim().length > 0;
  
  // Default placeholder if none provided
  const displayPlaceholder = isRecording 
    ? "正在聆听您的心声..." 
    : (placeholder || "在此刻，把你的焦虑或疲惫告诉我...");

  return (
    <div
      className={`
        relative w-full bg-surface rounded-card shadow-soft transition-all duration-500 ease-out
        ${isFocused ? 'ring-2 ring-primary/20 shadow-lg' : 'ring-0'}
      `}
    >
      {/* Input Area */}
      <div className="relative p-4 pb-16">
        <textarea
          className="w-full h-32 bg-transparent resize-none border-none focus:outline-none text-primary-text placeholder:text-gray-300 text-base leading-relaxed"
          placeholder={displayPlaceholder}
          value={value}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={isLoading}
        />
        
        {/* Character Count */}
        <div className="absolute bottom-16 right-6 text-[10px] text-gray-300 pointer-events-none select-none">
          {value.length}/{maxLength}
        </div>
      </div>

      {/* Action Bar - Floating at bottom */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
         
         {/* Voice Input Button */}
         <button
            onClick={toggleRecording}
            disabled={isLoading}
            className={`
                w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
                ${isRecording 
                    ? 'bg-rose-50 text-rose-500 ring-2 ring-rose-100 animate-pulse' 
                    : 'bg-gray-50 text-secondary-text hover:bg-gray-100 hover:text-primary-text'
                }
            `}
            title="语音输入"
         >
            {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
         </button>

         {/* Submit Button */}
         <button
            onClick={onSubmit}
            disabled={!hasContent || isLoading}
            className={`
              flex items-center gap-2 px-5 py-2.5 rounded-btn transition-all duration-300 font-medium text-sm
              ${hasContent 
                ? 'bg-primary text-white shadow-glow translate-y-0 opacity-100 hover:brightness-105 active:scale-95' 
                : 'bg-gray-100 text-gray-300 pointer-events-none' 
              }
            `}
         >
            {isLoading ? (
               <div className="flex items-center gap-2">
                 <Loader2 size={16} className="animate-spin" />
                 <span>思考中...</span>
               </div>
            ) : (
               <>
                 <Sparkles size={16} />
                 <span>生成治愈声景</span>
               </>
            )}
         </button>
      </div>
    </div>
  );
};