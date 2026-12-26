import { useEffect, useState } from "react";

export function useFolioTheme() {
  const [light, setLight] = useState(false);

  useEffect(() => {
    const stored = typeof localStorage !== "undefined" ? localStorage.getItem("folio-theme") : null;
    if (stored === "light") setLight(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    localStorage.setItem("folio-theme", light ? "light" : "dark");
  }, [light]);

  return { light, setLight };
}
