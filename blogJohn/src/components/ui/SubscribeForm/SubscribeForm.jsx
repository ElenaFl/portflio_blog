import { useState, useEffect } from "react";

export const SubscribeForm = () => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState(""); 
  const [validationError, setValidationError] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  // Умный стейт анимации: проверяем память браузера
  const [shouldAnimate] = useState(() => {
    const hasSeenWidget = localStorage.getItem("has_seen_subscribe_widget");
    return !hasSeenWidget;
  });

  useEffect(() => {
    if (shouldAnimate) {
      localStorage.setItem("has_seen_subscribe_widget", "true");
    }
  }, [shouldAnimate]);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (status === "loading") return; // Защита от двойного клика
    setValidationError("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail) {
      setValidationError("Пожалуйста, заполните все поля");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setValidationError("Введите корректный email адрес");
      return;
    }

    setStatus("loading");

    try {
      const response = await fetch("http://localhost:5000/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, email: cleanEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ошибка при оформлении подписки");
      }

      setStatus("success");
      setValidationError(data.message || "Вы успешно подписались на обновления!");
      setName("");
      setEmail("");

      setTimeout(() => {
        setIsExpanded(false);
        setStatus("");
      }, 4000);

    } catch (error) {
      console.error(error);
      setValidationError(error.message);
      setStatus("error");
    }
  };

  return (
    // Фиксированный контейнер строго по центру ЛЕВОГО края экрана браузера
    <div 
      style={{
        position: "fixed",
        left: "0px",
        top: "50%",
        transform: "translateY(-50%)",
        zIndex: 9999,
        fontFamily: "sans-serif"
      }}
    >
      {/* 1. СОСТОЯНИЕ: ВЫЕЗЖАЮЩАЯ СЛЕВА ПАНЕЛЬ С ФОРМОЙ */}
      {isExpanded ? (
        <div 
          className="w-[320px] p-6 rounded-r-2xl border-y border-r border-gray-100/70 shadow-[15px_0_40px_rgba(0,0,0,0.05)] animate-slide-right relative"
          style={{ 
            marginLeft: "0px",
            backgroundColor: "#FBFBFA", // Дорогой цвет молочного шелка
            color: "#222222"
          }}
        >
          <button 
            onClick={() => setIsExpanded(false)}
            className="absolute top-4 right-4 text-gray-400 hover:text-[#1A1A1A] transition-colors text-xs cursor-pointer"
          >
            ✕
          </button>

          <h4 className="text-base font-bold text-[#1A1A1A] mb-1 pr-6 tracking-tight">
            Subscribe ✨
          </h4>
          <p className="text-gray-400 text-[11px] mb-4 leading-normal">
            Получайте уведомления о новых публикациях дизайнера прямо на вашу почту
          </p>

          {status === "success" ? (
            <div className="p-4 bg-green-50/60 text-green-800 border border-green-100 rounded-lg text-xs font-medium text-center animate-fade-in">
              🎉 {validationError}
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <input
                type="text"
                required
                disabled={status === "loading"}
                placeholder="Ваше имя"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 border border-gray-200/80 rounded-lg bg-white text-[#222222] text-xs focus:outline-none focus:border-[#1A1A1A] disabled:bg-gray-50 transition-colors"
              />

              <input
                type="email"
                required
                disabled={status === "loading"}
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 border border-gray-200/80 rounded-lg bg-white text-[#222222] text-xs focus:outline-none focus:border-[#1A1A1A] disabled:bg-gray-50 transition-colors"
              />

              {validationError && (
                <p className="text-[10px] text-red-500 font-medium px-1">⚠️ {validationError}</p>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full py-2.5 bg-[#00A8CC] hover:bg-[#00809B] text-white font-medium text-xs rounded-lg transition-all duration-300 cursor-pointer disabled:bg-gray-400 shadow-sm"
              >
                {status === "loading" ? "Отправка..." : "Подписаться"}
              </button>

              {status === "error" && (
                <p className="text-center text-[10px] text-red-600 font-medium">❌ {validationError || "Ошибка соединения"}</p>
              )}
            </form>
          )}
        </div>
      ) : (
        
        // 2. СОСТОЯНИЕ: СТИЛЬНЫЙ МЯГКИЙ ГРАФИТОВЫЙ ЯРЛЫЧОК
        <button
          onClick={() => setIsExpanded(true)}
          className={`flex items-center gap-2 pl-3 pr-4 py-2.5 text-white rounded-r-xl shadow-[4px_0_20px_rgba(0,0,0,0.05)] transition-all duration-300 hover:pl-4 group cursor-pointer ${
            shouldAnimate ? "animate-slide-right" : ""
          }`}
          style={{ 
            backgroundColor: "#222222", // Бархатный графит вместо едкого черного
            border: "none", 
            outline: "none" 
          }}
        >
          <span className="text-sm inline-block animate-bounce-horizontal">
            ✉️
          </span>
          <span className="text-[11px] font-bold tracking-wider uppercase">
            Newsletter
          </span>
        </button>
      )}
    </div>
  );
};

