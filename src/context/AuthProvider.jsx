import { useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  getToken,
  setToken,
  removeToken,
  getUser,
  setUser,
  removeUser,
} from "../utils/storage";

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken());
  const [user, setUserState] = useState(getUser());

  const login = (userData, newToken) => {
    setToken(newToken);
    setUser(userData);
    setTokenState(newToken);
    setUserState(userData);
  };

  const updateUser = (userData) => {
    setUser(userData);
    setUserState(userData);
  };

  const logout = () => {
    removeToken();
    removeUser();
    setTokenState(null);
    setUserState(null);
  };
  // عم يتم ارجاع كل البيانات المتعلقة بالمستخدم و حالة تسجيل الدخول و حالة الادمن و الدوال الخاصة بتسجيل الدخول و تسجيل الخروج ب اوبجيكت واحد
  const value = {
    user,
    isAuthenticated: !!token,
    isAdmin: !!(user?.IsAdmin ?? user?.isAdmin),
    login,
    updateUser,
    logout,
  };
  // shared data between all components that are wrapped with AuthProvider
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
