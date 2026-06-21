import { useState, useRef, useEffect } from "react";

export const Card = ({
  data,
  onOpenDetails,
  variant,
  isMuted = true,
  onToggleMute,
}) => {
  const { id, title, img, videoSrc, date, tags, description } = data;
  const [isHovered, setIsHovered] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isHovered) {
        videoRef.current.muted = isMuted;
        videoRef.current.play().catch((err) => {
          console.log("Воспроизведение заблокировано:", err);
        });
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
  }, [isHovered, isMuted]);

  useEffect(() => {
    if (videoRef.current && isHovered) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted, isHovered]);

  // =========================================================
  // 📐 СТРОГИЕ КЛАССЫ СЕТКИ ДЛЯ РАЗНЫХ ВАРИАНТОВ КАРТОЧЕК
  // =========================================================
  const styles = {
    post: {
      container: "sm:min-h-[335px] p-5 sm:p-6 border border-gray-200/40 rounded-2xl mb-6",
      title: "mb-4 sm:mb-6 font-bold text-[26px] sm:text-2xl",
      image: "hidden",
      infoWrapper: "flex gap-2 mb-4 flex-nowrap",
      date: "mb-4 text-lg",
      tags: "text-lg",
      description: "sm:text-[17px] line-clamp-3",
    },
    work: {
      container: "flex flex-col gap-[18px] sm:flex-row pb-6 sm:pb-9 border-b border-gray-200/40 mb-6 sm:mb-7",
      title: "mb-4 text-2xl font-bold sm:text-2xl",
      imgWrapper: "w-full sm:w-[246px] relative aspect-video overflow-hidden rounded-xl bg-gray-100 shrink-0",
      image: "w-full h-full object-cover rounded-xl absolute top-0 left-0 z-10",
      video: "w-full h-full object-cover rounded-xl absolute top-0 left-0 z-20",
      infoWrapper: "mb-4 flex gap-6 sm:gap-7 text-[20px]",
      date: "px-3 bg-[#1A1A1A] rounded-3xl text-white flex items-center justify-center text-sm font-medium",
      tags: "text-gray-400",
      description: "text-[17px] line-clamp-3",
    },
    postBlog: {
      container: "pt-6 pb-6 sm:pt-8 sm:pb-7 border-b border-gray-200/40",
      title: "text-[26px]/[30px] sm:text-[30px] mb-3 sm:mb-4 font-bold",
      image: "hidden",
      infoWrapper: "flex gap-4 sm:gap-5 mb-3 sm:mb-4 font-bold text-gray-400",
      date: "text-lg",
      tags: "text-lg",
      description: "text-[17px] line-clamp-3",
    },
  };
 

  const s = styles[variant] || styles.post;

  return (
    <article
      onClick={() => onOpenDetails && onOpenDetails?.(id)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      // ЖЕСТКО: Инлайн-стилями возвращаем ваш роскошный цвет плашки и бархатный цвет текста
      style={{
        backgroundColor: "#FBFBFA", // Возвращен любимый молочный шелк!
        color: "#222222",            // Возвращен мягкий графитовый цвет текста вместо едкого черного
      }}
      className={`${s.container} cursor-pointer transition-all duration-300 ${!videoSrc ? "hover:opacity-85" : ""}`}
    >
      {variant === "work" && (
        <div className={s.imgWrapper}>
          {img && <img src={img} alt={title} className={s.image} />}

          {videoSrc && isHovered && (
            <>
              <video
                ref={videoRef}
                src={videoSrc}
                className={`${s.video} animate-fade-in`}
                playsInline
                autoPlay
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback"
                onEnded={() => setIsHovered(false)}
              />

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMute?.();
                }}
                className="absolute bottom-3 right-3 z-30 bg-black/40 hover:bg-black/70 text-white p-2 rounded-full transition-colors cursor-pointer flex items-center justify-center w-8 h-8"
                title={isMuted ? "Включить звук" : "Выключить звук"}
              >
                {isMuted ? (
                  <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
                  </svg>
                ) : (
                  <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
                  </svg>
                )}
              </button>
            </>
          )}
        </div>
      )}
      <div className="flex-1">
        {/* Жестко прописываем цвет заголовка в бархатный глубокий уголь */}
        {title && <h3 style={{ color: "#1A1A1A" }} className={s.title}>{title}</h3>}
        
        <div className={s.infoWrapper}>
          {date && <span className={s.date}>{date}</span>}
          <span>|</span>
          {tags && <span className={s.tags}>{tags?.join(" ")}</span>}
        </div>
        
        {description && <p style={{ color: "#444444" }} className={s.description}>{description}</p>}
      </div>
    </article>
  );
};

