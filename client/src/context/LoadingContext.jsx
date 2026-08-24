import { createContext, useContext, useEffect, useMemo, useState } from "react";

const LoadingContext = createContext(null);

export const LoadingProvider = ({ children }) => {
  const [progress, setProgress] = useState(4);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const started = Date.now();
    const tick = setInterval(() => {
      const next = Math.min(100, Math.round(((Date.now() - started) / 2200) * 100));
      setProgress((prev) => Math.max(prev, next));
      if (next >= 100) clearInterval(tick);
    }, 40);

    const hide = setTimeout(() => {
      document.body.classList.remove("loading");
      setProgress(100);
      setIsLoading(false);
    }, 2800);

    const failsafe = setTimeout(() => {
      document.body.classList.remove("loading");
      setProgress(100);
      setIsLoading(false);
    }, 5000);

    return () => {
      clearInterval(tick);
      clearTimeout(hide);
      clearTimeout(failsafe);
    };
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
