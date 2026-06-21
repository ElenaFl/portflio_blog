import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";

export const WorkDetails = () => {
  const [work, setWork] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();
  const mainVideoRef = useRef(null);

  const [isMainHovered, setIsMainHovered] = useState(false);
  const [mainCoords, setMainCoords] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);

  // Состояния для видео внутри последовательной галереи
  const galleryVideoRef = useRef(null);
  const [isGalleryHovered, setIsGalleryHovered] = useState(false);
  const [galleryCoords, setGalleryCoords] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [isMuted, setIsMuted] = useState(() => {
    const savedMuteStatus = localStorage.getItem("video_muted");
    return savedMuteStatus ? JSON.parse(savedMuteStatus) : false;
  });

  // Синхронизация звука для всех видеокассет на странице
  useEffect(() => {
    localStorage.setItem("video_muted", JSON.stringify(isMuted));
    if (mainVideoRef.current) mainVideoRef.current.muted = isMuted;
    if (galleryVideoRef.current) galleryVideoRef.current.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    const fetchWork = async () => {
      try {
        const response = await fetch(`http://localhost:3000/works/${id}`);
        if (!response.ok) throw Error("Ошибка загрузки");
        const data = await response.json();
        setWork(data);
      } catch (err) {
        console.error(err.message);
      }
    };
    fetchWork();
  }, [id]);

  // Управление воспроизведением верхнего видео (например, у девушки)
  useEffect(() => {
    if (!mainVideoRef.current || !work?.detailVideoSrc) return;

    if (isMainHovered) {
      mainVideoRef.current.play().catch((err) => {
        console.log("Автоплей заблокирован:", err);
        setIsMuted(true);
      });
    } else {
      mainVideoRef.current.pause();
      mainVideoRef.current.currentTime = 0;
    }
  }, [isMainHovered, work]);

  // Управление воспроизведением видео в галерее (например, у машины)
  useEffect(() => {
    if (!galleryVideoRef.current) return;

    if (isGalleryHovered) {
      galleryVideoRef.current.play().catch((err) => {
        console.log("Автоплей заблокирован:", err);
        setIsMuted(true);
      });
    } else {
      galleryVideoRef.current.pause();
      galleryVideoRef.current.currentTime = 0;
    }
  }, [isGalleryHovered]);

  const toggleMute = (e) => {
    e.stopPropagation();
    setIsMuted((prev) => !prev);
  };

  if (!work)
    return (
      <p className="text-center py-20 text-gray-500">Загрузка проекта...</p>
    );

  return (
    <div className="sm:max-w-[858px] ml-auto mr-auto pt-6 sm:pt-36 pl-3 pr-3 sm:pl-0 sm:pr-0 mb-6 sm:mb-8 text-black">
      {/* Кнопка назад */}
      <button
        onClick={() => navigate(-1)}
        // ИСПРАВЛЕНО: Убрали едкий неон hover:text-[#00D8DD].
        // Теперь при ховере цвет становится глубоким бирюзовым (#00809B). Добавлен журнальный шрифт UPPERCASE.
        className="mb-8 text-[var(--accent)] hover:text-[#00809B] cursor-pointer flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest transition-colors"
      >
        ← back to work
      </button>

      {/* Заголовок проекта */}
      <h2 className="mt-3 sm:mt-[18px] text-3xl sm:text-[44px] text-black font-bold mb-4">
        {work.title}
      </h2>

      <div className="pt-6 sm:pt-[36px]">
        {/* Метаданные */}
        {/* ИСПРАВЛЕНО: Перевели размеры на наши точные оригинальные пиксели и смягчили цвета текста */}
        <div className="flex gap-6 items-center mb-6 text-[20px] text-gray-400">
          {/* ИСПРАВЛЕНО: Розовый цвет заменен на благородный матовый графит var(--text-h) */}
          {work.date && (
            <span className="px-4 py-0.5 bg-[var(--text-h)] text-white rounded-3xl text-sm font-medium flex items-center justify-center">
              {work.date}
            </span>
          )}

          <span>|</span>
          <span className="text-gray-500 font-medium">
            {work.tags &&
              work.tags.map((tag, idx) => <span key={idx}>{tag} </span>)}
          </span>
        </div>

        {/* Описание проекта */}
        <p className="text-[17px] leading-relaxed whitespace-pre-line mb-10 text-gray-800">
          {work.description}
        </p>

        {/* СЕКЦИЯ МЕДИА (ВЕРХНЯЯ ОБЛОЖКА ПРОЕКТА) */}
        <div className="max-w-3xl mx-auto p-6 mb-10">
          <div
            onMouseEnter={() => setIsMainHovered(true)}
            onMouseLeave={() => setIsMainHovered(false)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setMainCoords({
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
              });
            }}
            className="relative w-full aspect-video overflow-hidden rounded-md bg-white cursor-none group"
          >
            {work.detailVideoSrc && work.detailVideoSrc.trim() !== "" ? (
              <>
                <video
                  ref={mainVideoRef}
                  src={work.detailVideoSrc}
                  playsInline
                  muted={isMuted}
                  controls={!isMobile}
                  preload="auto"
                  className="absolute top-1/2 left-1/2 w-[132%] min-w-[132%] h-auto -translate-x-1/2 -translate-y-1/2 object-cover z-10 cursor-none"
                />

                {/* Кастомный ГЕОМЕТРИЧЕСКИЙ 3D ЖЕЛТЫЙ ЛОТОС */}
                {isMainHovered && (
                  <div
                    className="absolute z-40 pointer-events-none transition-all duration-75 ease-out flex items-center justify-center"
                    style={{
                      left: `${mainCoords.x}px`,
                      top: `${mainCoords.y}px`,
                      width: "60px",
                      height: "60px",
                      transform: "translate(-50%, -50%)",
                      perspective: "600px", // Глубокая перспектива для слоев
                    }}
                  >
                    <div
                      className="relative w-8 h-8 flex items-center justify-center"
                      style={{
                        transformStyle: "preserve-3d",
                        animation: "spinLotus 8s linear infinite", // Чуть более медленное, благородное вращение
                      }}
                    >
                      <style>{`
        @keyframes spinLotus {
          0% { transform: rotateX(25deg) rotateY(0deg) rotateZ(0deg); }
          100% { transform: rotateX(25deg) rotateY(0deg) rotateZ(360deg); }
        }
        .lotus-petal {
          position: absolute;
          width: 10px;
          height: 20px;
          background: linear-gradient(to top, #eab308, #facc15);
          /* ИЗМЕНЕНО: Острая геометрическая форма вместо округлой */
          clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%); 
          transform-origin: bottom center;
          border: 1px solid rgba(202, 138, 4, 0.4);
        }
        .lotus-center {
          position: absolute;
          width: 10px;
          height: 10px;
          background: #fef08a;
          border-radius: 50%;
          transform: translateZ(8px); /* Выносим центр еще выше вперед */
          box-shadow: 0 0 8px rgba(234, 179, 8, 0.6);
        }
      `}</style>

                      {/* Яркая сердцевина */}
                      <div className="lotus-center"></div>

                      {/* ПЕРВЫЙ РЯД ЛЕПЕСТКОВ (Внешний, 4 штуки, сильнее наклонены) */}
                      <div
                        className="lotus-petal"
                        style={{
                          transform:
                            "rotateZ(0deg) rotateX(-25deg) translateY(-10px) translateZ(0px)",
                        }}
                      ></div>
                      <div
                        className="lotus-petal"
                        style={{
                          transform:
                            "rotateZ(90deg) rotateX(-25deg) translateY(-10px) translateZ(0px)",
                        }}
                      ></div>
                      <div
                        className="lotus-petal"
                        style={{
                          transform:
                            "rotateZ(180deg) rotateX(-25deg) translateY(-10px) translateZ(0px)",
                        }}
                      ></div>
                      <div
                        className="lotus-petal"
                        style={{
                          transform:
                            "rotateZ(270deg) rotateX(-25deg) translateY(-10px) translateZ(0px)",
                        }}
                      ></div>

                      {/* ВТОРЫЙ РЯД ЛЕПЕСТКОВ (Внутренний, 4 штуки, повернуты на 45° и приподняты в 3D) */}
                      <div
                        className="lotus-petal"
                        style={{
                          transform:
                            "rotateZ(45deg) rotateX(-15deg) translateY(-9px) translateZ(4px) scale(0.8)",
                        }}
                      ></div>
                      <div
                        className="lotus-petal"
                        style={{
                          transform:
                            "rotateZ(135deg) rotateX(-15deg) translateY(-9px) translateZ(4px) scale(0.8)",
                        }}
                      ></div>
                      <div
                        className="lotus-petal"
                        style={{
                          transform:
                            "rotateZ(225deg) rotateX(-15deg) translateY(-9px) translateZ(4px) scale(0.8)",
                        }}
                      ></div>
                      <div
                        className="lotus-petal"
                        style={{
                          transform:
                            "rotateZ(315deg) rotateX(-15deg) translateY(-9px) translateZ(4px) scale(0.8)",
                        }}
                      ></div>
                    </div>
                  </div>
                )}

                <button
                  onClick={toggleMute}
                  className="absolute bottom-3 right-3 sm:bottom-8 sm:right-8 z-30 bg-black/10 hover:bg-purple-600 hover:shadow-[0_0_15px_rgba(147,51,234,0.8)] text-white p-2 rounded-full transition-all cursor-pointer flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 shadow-md"
                  title={isMuted ? "Включить звук" : "Выключить звук"}
                >
                  {isMuted ? (
                    <svg
                      xmlns="http://w3.org"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-4 h-4 sm:w-5 sm:h-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z"
                      />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://w3.org"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-4 h-4 sm:w-5 sm:h-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z"
                      />
                    </svg>
                  )}
                </button>
              </>
            ) : (
              work.img && (
                <img
                  className="w-full h-full object-cover"
                  src={work.img}
                  alt={work.title}
                />
              )
            )}
            <div className="absolute inset-0 z-20 pointer-events-none border-8 border-white rounded-md"></div>
          </div>
        </div>

        {/* СЕКЦИЯ ДЕТАЛЕЙ */}
        {work.sectionTitle && (
          <h3 className="text-2xl sm:text-[26px] text-black font-bold mt-12 mb-4 text-left">
            {work.sectionTitle}
          </h3>
        )}

        {work.processText && (
          <p className="text-[16px] leading-relaxed whitespace-pre-line mb-10 text-gray-800 text-left">
            {work.processText}
          </p>
        )}
        {/* --- НАЧАЛО ВСТАВКИ: УМНЫЙ КОНСТРУКТОР ГАЛЕРЕИ СО СМЕЩЕНИЕМ ВЛЕВО --- */}
        {work.gallery && work.gallery.length > 0 && (
          <div className="flex flex-col gap-8 mt-8 mb-10 items-start w-full">
            {work.gallery.map((item, index) => {
              // 1. Рендеринг встроенных заголовков
              if (item.type === "heading") {
                return (
                  <h4
                    key={index}
                    className="text-xl sm:text-2xl text-black font-bold mt-6 mb-2 text-left"
                  >
                    {item.text}
                  </h4>
                );
              }

              // 2. Рендеринг встроенных абзацев текста
              if (item.type === "text") {
                return (
                  <p
                    key={index}
                    className="text-[16px] leading-relaxed text-gray-800 text-left mb-2"
                  >
                    {item.text}
                  </p>
                );
              }

              // 3. Рендеринг ВИДЕО (стиль как у девушки, смещен влево)
              if (item.type === "video") {
                return (
                  <div key={index} className="w-full mb-6 text-left">
                    <div
                      onMouseEnter={() => setIsGalleryHovered(true)}
                      onMouseLeave={() => setIsGalleryHovered(false)}
                      onMouseMove={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setGalleryCoords({
                          x: e.clientX - rect.left,
                          y: e.clientY - rect.top,
                        });
                      }}
                      className="relative w-full aspect-video overflow-hidden rounded-md bg-white cursor-none group"
                    >
                      <video
                        ref={galleryVideoRef}
                        src={item.src}
                        playsInline
                        muted={isMuted}
                        controls={!isMobile}
                        preload="auto"
                        className="absolute top-1/2 left-1/2 w-[132%] min-w-[132%] h-auto -translate-x-1/2 -translate-y-1/2 object-cover z-10 cursor-none"
                      />
                      {/* Кастомный ВРАЩАЮЩИЙСЯ 3D-КУБИК вместо ромба */}
                      {isGalleryHovered && (
                        <div
                          className="absolute z-40 pointer-events-none transition-all duration-75 ease-out flex items-center justify-center"
                          style={{
                            left: `${galleryCoords.x}px`,
                            top: `${galleryCoords.y}px`,
                            width: "40px",
                            height: "40px",
                            transform: "translate(-50%, -50%)",
                            perspective: "400px", // Задает глубину 3D-пространства
                          }}
                        >
                          <div
                            className="relative w-6 h-6"
                            style={{
                              transformStyle: "preserve-3d",
                              // Анимация непрерывного вращения по всем осям
                              animation: "rotate3DBox 4s linear infinite",
                            }}
                          >
                            {/* СТИЛИ ДЛЯ ВСЕХ 6 ГРАНЕЙ КУБА */}
                            <style>{`
        @keyframes rotate3DBox {
          0% { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); }
          100% { transform: rotateX(360deg) rotateY(360deg) rotateZ(180deg); }
        }
        .cube-face {
          position: absolute;
          width: 100%;
          height: 100%;
          background: rgba(220, 38, 38, 0.75); /* Полупрозрачный красный */
          border: 1px solid rgba(255, 255, 255, 0.9); /* Четкие белые ребра */
          box-shadow: inset 0 0 6px rgba(255, 0, 0, 0.5);
        }
      `}</style>

                            {/* 6 граней куба с их точным позиционированием в 3D */}
                            <div
                              className="cube-face"
                              style={{
                                transform: "rotateY(0deg) translateZ(12px)",
                              }}
                            ></div>
                            <div
                              className="cube-face"
                              style={{
                                transform: "rotateY(180deg) translateZ(12px)",
                              }}
                            ></div>
                            <div
                              className="cube-face"
                              style={{
                                transform: "rotateY(90deg) translateZ(12px)",
                              }}
                            ></div>
                            <div
                              className="cube-face"
                              style={{
                                transform: "rotateY(-90deg) translateZ(12px)",
                              }}
                            ></div>
                            <div
                              className="cube-face"
                              style={{
                                transform: "rotateX(90deg) translateZ(12px)",
                              }}
                            ></div>
                            <div
                              className="cube-face"
                              style={{
                                transform: "rotateX(-90deg) translateZ(12px)",
                              }}
                            ></div>
                          </div>
                        </div>
                      )}

                      <button
                        onClick={toggleMute}
                        // ИЗМЕНЕНО: hover:bg-purple-950 (темно-фиолетовый) и деликатная глубокая тень
                        className="absolute bottom-3 right-3 sm:bottom-8 sm:right-8 z-30 bg-black/10 hover:bg-purple-950 hover:shadow-[0_0_12px_rgba(107,33,168,0.6)] text-white p-2 rounded-full transition-all cursor-pointer flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 shadow-md"
                        title={isMuted ? "Включить звук" : "Выключить звук"}
                      >
                        {isMuted ? (
                          <svg
                            xmlns="http://w3.org"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className="w-4 h-4 sm:w-5 sm:h-5"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z"
                            />
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://w3.org"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className="w-4 h-4 sm:w-5 sm:h-5"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z"
                            />
                          </svg>
                        )}
                      </button>
                      <div className="absolute inset-0 z-20 pointer-events-none border-8 border-white rounded-md"></div>
                    </div>
                  </div>
                );
              }

              // 4. Рендеринг картинок (смещены влево)
              if (item.type === "image") {
                return (
                  <img
                    key={index}
                    src={item.src}
                    alt="Элемент галереи"
                    className="max-w-full h-auto rounded-md object-contain text-left mb-6"
                  />
                );
              }

              return null;
            })}
          </div>
        )}
      </div>
    </div>
  );
};
