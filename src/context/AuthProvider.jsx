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

  const logout = () => {
    removeToken();
    removeUser();
    setTokenState(null);
    setUserState(null);
  };

  const value = {
    user,
    isAuthenticated: !!token,
    isAdmin: !!user?.isAdmin,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
