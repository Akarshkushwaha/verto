"use client";

import createGlobe from "cobe";
import { useEffect, useRef } from "react";

export function GlobeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let phi = 0;
    let width = 0;

    if (!canvasRef.current) return;

    const onResize = () => {
      if (canvasRef.current) {
        width = canvasRef.current.offsetWidth;
      }
    };
    window.addEventListener('resize', onResize);
    onResize();

    const globe = createGlobe(canvasRef.current, {
      devicePixelRatio: 2,
      width: width * 2,
      height: width * 2,
      phi: 0,
      theta: 0.3,
      dark: 0, // 0 for light theme
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: 6,
      baseColor: [1, 1, 1],
      markerColor: [0.1, 0.4, 1], // Deep blue
      glowColor: [1, 1, 1],
      markers: [
        // longitude latitude
        { location: [37.7595, -122.4367], size: 0.05 },
        { location: [40.7128, -74.006], size: 0.05 },
        { location: [51.5074, -0.1278], size: 0.05 },
        { location: [35.6895, 139.6917], size: 0.05 },
        { location: [28.6139, 77.2090], size: 0.05 }, // New Delhi
      ],
      // @ts-expect-error cobe types are missing onRender
      onRender: (state) => {
        // Called on every animation frame
        state.phi = phi;
        phi += 0.003;
        
        // Handle resize properly
        if (state.width !== width * 2) {
          state.width = width * 2;
          state.height = width * 2;
        }
      },
    });

    return () => {
      window.removeEventListener('resize', onResize);
      globe.destroy();
    };
  }, []);

  return (
    <div className="absolute inset-0 z-0 flex items-center justify-center opacity-80 pointer-events-none overflow-hidden hidden md:flex">
      <div style={{ width: '1000px', height: '1000px', maxWidth: '100%', aspectRatio: 1 }}>
        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            height: '100%',
            contain: 'layout paint size',
            opacity: 1,
            transition: 'opacity 1s ease',
          }}
        />
      </div>
    </div>
  );
}
