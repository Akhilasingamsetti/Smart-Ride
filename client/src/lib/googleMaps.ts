const GOOGLE_MAPS_API_KEY = "AIzaSyBhLQbK7JjisIwokza6B2JzPTIh1zJG1WQ";

let googleMapsLoader: Promise<any> | null = null;

const GOOGLE_MAPS_URL = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}`;

export function loadGoogleMaps(): Promise<any> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only be loaded in the browser."));
  }

  if (window.google && window.google.maps) {
    return Promise.resolve(window.google);
  }

  if (!googleMapsLoader) {
    googleMapsLoader = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = GOOGLE_MAPS_URL;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (window.google && window.google.maps) {
          resolve(window.google);
        } else {
          reject(new Error("Google Maps failed to load."));
        }
      };
      script.onerror = () => reject(new Error("Failed to load Google Maps script."));
      document.head.appendChild(script);
    });
  }

  return googleMapsLoader;
}

export function getMapsApiKey() {
  return GOOGLE_MAPS_API_KEY;
}
