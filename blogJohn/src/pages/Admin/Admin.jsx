import { useState } from "react";
import { AdminLogin } from "./AdminLogin.jsx";
import { AdminForm } from "./AdminForm.jsx";

export const Admin = () => {
  const [token, setToken] = useState(localStorage.getItem("admin_token") || "");

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem("admin_token", newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setToken("");
  };

  // Если токена нет — рендерим компонент входа, если есть — форму
  return !token ? (
    <AdminLogin onLoginSuccess={handleLoginSuccess} />
  ) : (
    <AdminForm token={token} onLogout={handleLogout} />
  );
};

