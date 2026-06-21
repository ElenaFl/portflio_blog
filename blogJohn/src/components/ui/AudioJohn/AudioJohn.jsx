import { useRef, useState } from 'react';
import { Volume2, Square } from 'lucide-react'; // Красивые иконки звука

export const AudioJohn = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const toggleAudio = () => {
    if (isPlaying) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0; // При остановке возвращаем в начало
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="inline-flex items-center">
      {/* Путь к файлу из папки public */}
      <audio 
        ref={audioRef} 
        src="/audio/john-voice.wav"
        onEnded={() => setIsPlaying(false)} 
        onError={(e) => console.error("Ошибка загрузки аудио:", e)}
      />

      <button
        onClick={toggleAudio}
        // ЖЕСТКО: Применяем матовый фон под цвет шелка #FBFBFA и мягкий графитовый текст
        style={{
          backgroundColor: "#FBFBFA",
          color: "#222222",
        }}
        // Убрали amber-цвета и кричащий пульс. Добавили изящную микро-анимацию hover:scale
        className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-semibold tracking-wide border border-gray-200/50 shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] group cursor-pointer
          ${isPlaying 
            ? 'border-[#00A8CC]/40 shadow-[0_4px_15px_rgba(0,168,204,0.05)]' 
            : 'hover:border-gray-300/80'
          }`}
      >
        {/* Иконки мягко подсвечиваются фирменным цветом при проигрывании */}
        {isPlaying ? (
          <Square size={14} className="text-[#00A8CC]" fill="currentColor" />
        ) : (
          <Volume2 size={14} className="text-gray-400 group-hover:text-[#222222] transition-colors" />
        )}
        
        <span className="uppercase text-[11px] tracking-widest">
          {isPlaying ? 'Stop Listening' : 'Hear John'}
        </span>
      </button>
    </div>
  );
};
