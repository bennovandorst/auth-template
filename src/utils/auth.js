import CryptoJS from "crypto-js";

const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

export const encryptData = (data) => {
  try {
    if (!SECRET_KEY) {
      console.error("Missing VITE_SECRET_KEY in environment.");
      return null;
    }

    const jsonString = JSON.stringify(data);
    return CryptoJS.AES.encrypt(jsonString, SECRET_KEY).toString();
  } catch (error) {
    console.error("Encryption error:", error);
    return null;
  }
};

export const decryptData = (encryptedData) => {
  try {
    if (!SECRET_KEY) {
      return null;
    }

    const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
    const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
    if (!decryptedString) {
      return null;
    }

    return JSON.parse(decryptedString);
  } catch {
    return null;
  }
};

export const setAuthToken = (payload) => {
  const encrypted = encryptData(payload);
  if (encrypted) {
    sessionStorage.setItem("authToken", encrypted);
  }
};

export const getAuthToken = () => {
  const authToken = sessionStorage.getItem("authToken");
  if (!authToken) {
    return null;
  }

  return decryptData(authToken);
};

export const clearAuthToken = () => {
  sessionStorage.removeItem("authToken");
};

export const isSessionValid = (maxAgeMs = 24 * 60 * 60 * 1000) => {
  const token = getAuthToken();
  if (!token?.timestamp) {
    return false;
  }

  const age = Date.now() - new Date(token.timestamp).getTime();
  return age <= maxAgeMs;
};

export const getUserInfo = () => {
  const token = getAuthToken();

  if (!token) {
    return {
      userName: "User",
      roles: [],
      isAuthenticated: false,
    };
  }

  const roles = Array.isArray(token.roles) ? token.roles : [];

  return {
    userName: token.userName || "User",
    roles,
    isAuthenticated: true,
  };
};
