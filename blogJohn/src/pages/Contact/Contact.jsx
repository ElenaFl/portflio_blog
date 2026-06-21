import { useState } from "react";
import { SubscribeForm } from "../../components/ui/SubscribeForm/SubscribeForm.jsx";

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);  

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    // Отправка данных на сервер
    const response = await fetch("http://localhost:5000/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData), // Передаем name, email, message
    });

    const data = await response.json();

    if (data.success) {
      // Если сервер ответил, что всё ок — показываем сообщение об успехе
      setSubmitted(true);
      setFormData({ name: "", email: "", message: "" });
      setTimeout(() => setSubmitted(false), 4000);
    } else {
      alert("Ошибка при отправке сообщения сервера.");
    }
  } catch (error) {
    console.error("Ошибка сети:", error);
    alert("Не удалось связаться с сервером. Проверьте, запущен ли он.");
  }
};


  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  console.log(formData)

  return (
    <div className="sm:max-w-[858px] ml-auto mr-auto pt-6 sm:pt-36 pl-3 pr-3 sm:pl-0 sm:pr-0 mb-6 sm:mb-8">
      <h2 className="mt-3 sm:mt-[18px] text-3xl sm:text-[44px] text-black font-bold mb-4">
        Contact
      </h2>

            {/* СМЯГЧЕНО: Заменили жесткую серую линию на тончайший полупрозрачный разделитель */}
      <div className="flex flex-col md:flex-row gap-10 md:gap-16 border-t border-gray-200/40 pt-8">
        
        {/* Левая колонка: Контакты */}
        <div className="flex-1 space-y-6">
          <div>
            <h3 className="text-gray-400 text-xs uppercase tracking-widest mb-2">
              Get in touch
            </h3>
            {/* ИСПРАВЛЕНО: Заменили text-black на наш мягкий глубокий графит var(--text-h) */}
            <p className="text-xl sm:text-2xl text-[var(--text-h)] font-semibold tracking-tight">
              n.a.092024@yandex.ru
            </p>
          </div>
        </div>

        {/* Правая колонка: Форма связи */}
        {/* ИСПРАВЛЕНО: Полностью убрали грязный серый bg-gray-50. 
            Залили форму цветом шелка #FBFBFA, добавили тонкую грань и воздушную микро-тень */}
        <div 
          style={{ backgroundColor: "#FBFBFA" }}
          className="flex-[1.5] p-6 sm:p-8 rounded-2xl border border-gray-200/40 shadow-[0_4px_25px_rgba(0,0,0,0.02)]"
        >
          {submitted ? (
            <div className="h-full flex flex-col justify-center items-center text-center py-12 animate-fade-in">
              <span className="text-4xl mb-3">🎉</span>
              {/* СМЯГЧЕНО: Заменили text-black на var(--text-h) */}
              <h4 className="text-xl font-bold text-[var(--text-h)] mb-1">Thank you!</h4>
              <p className="text-gray-400 text-sm">
                Your message has been sent successfully.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Your name:
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  // ИСПРАВЛЕНО: Смягчили рамки инпутов до border-gray-200/60 и привязали фокус к графиту
                  className="w-full p-3 border border-gray-200/60 rounded-xl bg-white text-[var(--text)] text-sm focus:outline-none focus:border-[var(--text-h)] transition-colors"
                  placeholder="name"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Your email:
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200/60 rounded-xl bg-white text-[var(--text)] text-sm focus:outline-none focus:border-[var(--text-h)] transition-colors"
                  placeholder="your@mail.com"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Your message:
                </label>
                <textarea
                  name="message"
                  required
                  rows="4"
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200/60 rounded-xl bg-white text-[var(--text)] text-sm focus:outline-none focus:border-[var(--text-h)] transition-colors resize-none"
                  placeholder="message here..."
                />
              </div>

              {/* ИСПРАВЛЕНО: КУТЮРНАЯ КНОПКА ОТПРАВКИ СООБЩЕНИЯ
                  Перевели на матовый графит #1A1A1A, а при ховере она деликатно и дорого 
                  темнеет в наш фирменный оттенок #00809B. Шрифт стал uppercase с разрядкой */}
              <button
                type="submit"
                style={{ backgroundColor: "#1A1A1A" }}
                className="w-full py-3 text-white text-[11px] font-bold uppercase tracking-widest rounded-xl hover:bg-[#00809B] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer shadow-sm"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
