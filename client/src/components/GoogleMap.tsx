import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { loadGoogleMaps } from "@/lib/googleMaps";

type LatLngLiteral = { lat: number; lng: number };

declare global {
  interface Window {
    google: any;
  }
}

export interface GoogleMapMarker {
  id: string;
  position: LatLngLiteral;
  title?: string;
  description?: string;
}

interface GoogleMapProps {
  center: LatLngLiteral;
  zoom?: number;
  markers?: GoogleMapMarker[];
  className?: string;
  disableInteractions?: boolean;
  circles?: Array<{
    id: string;
    center: LatLngLiteral;
    radius: number;
    strokeColor?: string;
    fillColor?: string;
    fillOpacity?: number;
  }>;
  route?: {
    origin: LatLngLiteral;
    destination: LatLngLiteral;
  } | null;
}

export function GoogleMap({
  center,
  zoom = 14,
  markers = [],
  circles = [],
  className,
  disableInteractions,
  route,
}: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<any>(null);
  const directionsRendererRef = useRef<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    loadGoogleMaps()
      .then(() => {
        if (cancelled || !mapRef.current) return;
        mapInstance.current = new window.google.maps.Map(mapRef.current, {
          center,
          zoom,
          disableDefaultUI: !!disableInteractions,
          gestureHandling: disableInteractions ? "none" : "auto",
        });
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setError("Unable to load Google Maps right now.");
      });

    return () => {
      cancelled = true;
    };
  }, [center, zoom, disableInteractions]);

  useEffect(() => {
    if (!mapInstance.current || !window.google?.maps) return;

    const map = mapInstance.current;
    const circleOverlays: google.maps.Circle[] = [];
    const infoWindows: any[] = [];
    const mapMarkers = markers.map((marker) => {
      const mapMarker = new window.google.maps.Marker({
        position: marker.position,
        map,
        title: marker.title,
      });

      if (marker.description) {
        const infoWindow = new window.google.maps.InfoWindow({
          content: `<div style="font-size: 13px; max-width: 180px;">${marker.description}</div>`,
        });
        infoWindows.push(infoWindow);
        mapMarker.addListener("click", () => {
          infoWindows.forEach((w) => w.close());
          infoWindow.open({ map, anchor: mapMarker });
        });
      }

      return mapMarker;
    });

    if (markers.length) {
      const bounds = new window.google.maps.LatLngBounds();
      markers.forEach((marker) => bounds.extend(marker.position));
      map.fitBounds(bounds, 50);
    } else {
      map.setCenter(center);
      map.setZoom(zoom);
    }

    circles.forEach((circle) => {
      const overlay = new window.google.maps.Circle({
        map,
        center: circle.center,
        radius: circle.radius,
        strokeColor: circle.strokeColor ?? "#2563EB",
        strokeOpacity: 0.8,
        strokeWeight: 1,
        fillColor: circle.fillColor ?? "#3B82F6",
        fillOpacity: circle.fillOpacity ?? 0.2,
      });
      circleOverlays.push(overlay);
    });

    return () => {
      mapMarkers.forEach((marker) => marker.setMap(null));
      infoWindows.forEach((window) => window.close());
      circleOverlays.forEach((overlay) => overlay.setMap(null));
    };
  }, [markers, circles, center, zoom]);

  useEffect(() => {
    if (!mapInstance.current || !window.google?.maps) return;

    if (!route) {
      directionsRendererRef.current?.setMap(null);
      directionsRendererRef.current = null;
      return;
    }

    const service = new window.google.maps.DirectionsService();
    if (!directionsRendererRef.current) {
      directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: "#2563EB",
          strokeWeight: 5,
        },
      });
      directionsRendererRef.current.setMap(mapInstance.current);
    }

    service.route(
      {
        origin: route.origin,
        destination: route.destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK && result) {
          directionsRendererRef.current?.setDirections(result);
        }
      },
    );

    return () => {
      // keep renderer to reuse; do not remove map to avoid flicker
    };
  }, [route]);

  const message = useMemo(() => error, [error]);

  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-white/10", className)}>
      <div ref={mapRef} className="h-full w-full min-h-[240px]" />
      {message ? (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/70 text-sm text-slate-300">
          {message}
        </div>
      ) : null}
    </div>
  );
}

export default GoogleMap;
