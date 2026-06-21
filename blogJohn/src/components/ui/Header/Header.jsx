import { useState } from "react";
import { Link } from "react-router-dom";

const menu = [
  { path: "/", name: "Home" },
  { path: "/blog", name: "Blog" },
  { path: "/works", name: "Works" },
  { path: "/contact", name: "Contact" },
];

export const Header = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    // ИСПРАВЛЕНО: Убрали bg-white. Теперь весь хедер лежит на прозрачной основе
    <header className="relative w-full z-50 bg-transparent">
      {/* Внешний контейнер: w-full растянет наш роскошный цвет на 100% ширины экрана */}
      <div className="w-full bg-[#FBFBFA]">
        {/* Внутренний контейнер: удерживает логотип и меню по центру в пределах 1032px */}
        <div className="max-w-[1032px] ml-auto mr-auto pt-5 pb-5 pl-4 pr-4 sm:pt-7 sm:pb-3 sm:pl-0 sm:pr-0">
          
          {/* Главная общая навигация */}
          <div className="flex justify-end items-center">
            {/* Десктопное меню */}
            <nav className="hidden sm:flex gap-8">
              {menu.map((link) => (
                <Link
                  key={link.path}
                  // ИСПРАВЛЕНО: Заменили text-black на бархатный var(--text), а hover:text-red-500 — на глубокий бирюзовый #00809B!
                  // Добавили журнальный шрифт uppercase и легкую разрядку букв
                  className="pb-3 text-xs font-bold uppercase tracking-widest text-[var(--text)] hover:text-[#00809B] transition-colors"
                  to={link.path}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Иконка Бургер-меню (мобильная) */}
            <button
              onClick={() => setIsOpen((prev) => !prev)}
              className="block sm:hidden pb-3 cursor-pointer focus:outline-none"
              aria-label="Toggle menu"
            >
              <img
                className="w-[30px] h-[20px] object-contain opacity-80 hover:opacity-100 transition-opacity"
                src="/images/menu.jpg"
                alt="burger-menu"
              />
            </button>
          </div>

          {/* Выпадающее мобильное меню */}
          {isOpen && (
            <nav 
              // ИСПРАВЛЕНО: Заменили грязный серый фон на чистый прозрачный с тонкой линией-границей
              className="flex flex-col items-center gap-4 pt-5 pb-5 border border-gray-200/40 rounded-xl sm:hidden animate-fade-in mt-2 bg-[#FBFBFA]"
            >
              {menu.map((link) => (
                <Link
                  key={link.path}
                  onClick={() => setIsOpen(false)}
                  // ИСПРАВЛЕНО: Ссылки на мобильном тоже стали графитовыми с изысканным ховером
                  className="text-xs font-bold uppercase tracking-widest text-[var(--text)] hover:text-[#00809B] py-1.5 transition-colors"
                  to={link.path}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
};
