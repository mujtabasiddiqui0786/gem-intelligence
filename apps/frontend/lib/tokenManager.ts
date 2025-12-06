let accessTokenMemory: string | null = null;

export const getAccessToken = () => {
  if (accessTokenMemory) return accessTokenMemory;
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("accessToken");
    if (stored) accessTokenMemory = stored;
    return stored;
  }
  return null;
};

export const setAccessToken = (token: string | null) => {
  accessTokenMemory = token;
  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem("accessToken", token);
    } else {
      localStorage.removeItem("accessToken");
    }
  }
};

export const clearTokens = () => {
  setAccessToken(null);
};

