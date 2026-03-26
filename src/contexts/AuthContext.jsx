/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react/prop-types */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearAuthToken, getUserInfo, isSessionValid } from "../utils/auth";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = useCallback(() => {
    if (isSessionValid()) {
      const info = getUserInfo();
      setUser(info);
      setIsAuthenticated(true);
    } else {
      clearAuthToken();
      setUser(null);
      setIsAuthenticated(false);
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    checkAuth();

    const onStorage = (event) => {
      if (event.key === "authToken") {
        checkAuth();
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [checkAuth]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      checkAuth,
    }),
    [user, isAuthenticated, isLoading, checkAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
