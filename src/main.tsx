import React from "react";
import ReactDOM from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { installMobileWebAppGuards } from "./mobileWebApp";
import "./styles.css";

registerSW({ immediate: true });
installMobileWebAppGuards();

// Precache jigsaw images for offline play
if ("caches" in window) {
  caches.open("jigsaw-images-v1").then((cache) => {
    const images = [
      "/jigsaw-princess.jpg",
      "/jigsaw-unicorns.jpg",
      "/jigsaw-frozen.jpg",
      "/jigsaw-kpop.jpg",
      "/jigsaw-1.jpg",
      "/jigsaw-2.jpg"
    ];
    cache.keys().then((keys) => {
      const cached = new Set(keys.map((k) => new URL(k.url).pathname));
      const missing = images.filter((img) => !cached.has(img));
      if (missing.length > 0) {
        cache.addAll(missing);
      }
    });
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
