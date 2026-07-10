import { useEffect, useRef } from "react";

// Adsterra 320x50 banner ad
// Injects the ad scripts client-side into a container div (safe for Next.js,
// avoids document.write issues with SSR).
export default function AdBanner() {
  const bannerRef = useRef(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (loadedRef.current || !bannerRef.current) return;
    loadedRef.current = true;

    const confScript = document.createElement("script");
    confScript.type = "text/javascript";
    confScript.innerHTML = `
      atOptions = {
        'key' : '7c8bb2f93c022d5d8ab9f7be886722f4',
        'format' : 'iframe',
        'height' : 50,
        'width' : 320,
        'params' : {}
      };
    `;

    const invokeScript = document.createElement("script");
    invokeScript.type = "text/javascript";
    invokeScript.src =
      "https://www.highperformanceformat.com/7c8bb2f93c022d5d8ab9f7be886722f4/invoke.js";
    invokeScript.async = true;

    bannerRef.current.appendChild(confScript);
    bannerRef.current.appendChild(invokeScript);
  }, []);

  return (
    <div
      ref={bannerRef}
      className="ad-banner"
      style={{ width: 320, height: 50, margin: "0 auto" }}
    />
  );
}
