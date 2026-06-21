import { useState } from "react";

export const AdminLogin = ({ onLoginSuccess }) => {
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();

      if (data.success) {
        onLoginSuccess(data.token);
      } else {
        alert(data.error || "Неверный пароль");
      }
    } catch (error) {
      alert("Ошибка соединения с сервером");
      console.error("Ошибка при авторизации:", error);
    }
  };

  return (
    <div className="max-w-[400px] mx-auto pt-36 px-4 text-center mb-20">
      <h2 className="text-2xl font-bold mb-6 text-black">Вход в панель управления</h2>
      <form onSubmit={handleLogin} className="space-y-4 bg-gray-50 p-6 rounded-xl border border-gray-200">
        <input
          type="password"
          placeholder="Введите мастер-пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-md bg-white text-black text-sm focus:outline-none focus:border-black"
          required
        />
        <button type="submit" className="w-full py-3 bg-black text-white rounded-md font-medium text-sm hover:bg-gray-900 transition-colors cursor-pointer">
          Войти
        </button>
      </form>
    </div>
  );
};
