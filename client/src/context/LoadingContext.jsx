import { createContext, useContext, useEffect, useMemo, useState } from "react";

const LoadingContext = createContext(null);

export const LoadingProvider = ({ children }) => {
  const [progress] = useState(100);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    document.body.classList.remove("loading");
  }, []);

  const value = useMemo(
    () => ({
      progress,
      isLoading,
      setIsLoading,
    }),
    [progress, isLoading]
  );

  return (
    <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>
  );
};

export const useLoading = () => {
  const ctx = useContext(LoadingContext);
  if (!ctx) throw new Error("useLoading must be used within LoadingProvider");
  return ctx;
};
