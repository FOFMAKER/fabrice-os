import { useEffect, useState } from "react";

export function useFolioTheme() {
  const [light, setLight] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const stored = typeof localStorage !== "undefined" ? localStorage.getItem("folio-theme") : null;
    if (stored === "light") setLight(true);
    const storedMute =
      typeof localStorage !== "undefined" ? localStorage.getItem("folio-muted") : null;
    if (storedMute === "0") setMuted(false);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    localStorage.setItem("folio-theme", light ? "light" : "dark");
  }, [light]);

  useEffect(() => {
    localStorage.setItem("folio-muted", muted ? "1" : "0");
  }, [muted]);

  return { light, setLight, muted, setMuted };
}
