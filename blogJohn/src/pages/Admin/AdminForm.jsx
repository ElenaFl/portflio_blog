import { useState } from "react";

export const AdminForm = ({ token, onLogout }) => {
  const [postData, setPostData] = useState({ 
    title: "", 
    img: "/images/post1.webp", 
    tags: "#react, #interface", 
    description: "" 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Стейты для управления полноэкранным окном
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const formattedDate = new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
      });

      const tagsArray = postData.tags
        .split(",")
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      const finalPost = {
        title: postData.title,
        img: postData.img,
        date: formattedDate,
        tags: tagsArray,
        description: postData.description
      };

      const response = await fetch("http://localhost:5000/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(finalPost),
      });

      if (response.status === 401 || response.status === 403) {
        onLogout();
        throw new Error("Сессия истекла. Пожалуйста, войдите снова.");
      }

      if (!response.ok) throw new Error("Не удалось сохранить пост");

      // Показываем полноэкранное поздравление
      setShowSuccessModal(true);
      
      // Сразу очищаем поля формы в фоне
      setPostData({ 
        title: "", 
        img: "/images/post1.webp", 
        tags: "#react, #interface", 
        description: "" 
      });

      // Через 4 секунды автоматически закрываем модалку и возвращаем форму
      setTimeout(() => {
        setShowSuccessModal(false);
      }, 4000);

    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* ПОЛНОЭКРАННОЕ УВЕДОМЛЕНИЕ (MODAL) */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-2xl transform scale-100 transition-all duration-300">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl animate-bounce">🎉</span>
            </div>
            <h3 className="text-2xl font-bold text-black mb-2">Успешно опубликовано!</h3>
            <p className="text-gray-600 mb-6 text-sm">
              Ваш пост успешно записан в базу данных проекта и отправлен в рассылку через Make.com.
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
              <span>Новая форма откроется автоматически...</span>
            </div>
          </div>
        </div>
      )}

      {/* ОСНОВНОЙ КОНТЕНТ АДМИНКИ */}
      <div className="max-w-[650px] mx-auto pt-16 px-4 mb-20">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-black">Новая публикация</h2>
          <button onClick={onLogout} className="text-sm text-red-500 hover:text-red-700 cursor-pointer font-medium transition-colors">
            Выйти
          </button>
        </div>
        
        <form onSubmit={handlePostSubmit} className="space-y-5 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Заголовок статьи (title)</label>
            <input
              type="text"
              required
              value={postData.title}
              onChange={(e) => setPostData({ ...postData, title: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-md bg-white text-black text-sm focus:outline-none focus:border-black transition-colors"
              placeholder="Optimizing the Performance..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Путь к картинке (img)</label>
              <input
                type="text"
                required
                value={postData.img}
                onChange={(e) => setPostData({ ...postData, img: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md bg-white text-black text-sm focus:outline-none focus:border-black transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Теги (через запятую)</label>
              <input
                type="text"
                required
                value={postData.tags}
                onChange={(e) => setPostData({ ...postData, tags: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md bg-white text-black text-sm focus:outline-none focus:border-black transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Текст публикации (description)</label>
            <textarea
              required
              rows="10"
              value={postData.description}
              onChange={(e) => setPostData({ ...postData, description: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-md bg-white text-black text-sm focus:outline-none focus:border-black resize-none transition-colors"
              placeholder="Practical tips for using memoization..."
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-black text-white font-medium text-sm rounded-md hover:bg-gray-800 transition-colors disabled:bg-gray-400 cursor-pointer flex justify-center items-center"
          >
            {isSubmitting ? "Публикация..." : "Опубликовать пост"}
          </button>

          {/* Вывод ошибки, если что-то пошло не так на сервере */}
          {errorMessage && (
            <div className="p-4 rounded-md text-center text-sm font-medium bg-red-50 text-red-800 border border-red-200">
              ❌ Ошибка: {errorMessage}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};


