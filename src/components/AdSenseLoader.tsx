import { useEffect } from "react";

const SCRIPT_ID = "google-adsense-script";
const CLIENT_ID = "ca-pub-3852156013923150";
const LOAD_EVENTS = ["scroll", "pointerdown", "keydown"] as const;

const AdSenseLoader = () => {
  useEffect(() => {
    if (document.getElementById(SCRIPT_ID)) return;

    const loadAds = () => {
      if (document.getElementById(SCRIPT_ID)) return;

      LOAD_EVENTS.forEach((event) =>
        window.removeEventListener(event, loadAds)
      );
      window.clearTimeout(timeoutId);

      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.async = true;
      script.crossOrigin = "anonymous";
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT_ID}`;
      document.head.appendChild(script);
    };

    LOAD_EVENTS.forEach((event) =>
      window.addEventListener(event, loadAds, { once: true, passive: true })
    );
    const timeoutId = window.setTimeout(loadAds, 3000);

    return () => {
      LOAD_EVENTS.forEach((event) =>
        window.removeEventListener(event, loadAds)
      );
      window.clearTimeout(timeoutId);
    };
  }, []);

  return null;
};

export default AdSenseLoader;
