"use client";

export function RetroOverlay() {
  // Generate small noise pattern as data URI for better performance
  const noisePattern = `data:image/svg+xml,${encodeURIComponent(`
    <svg width="4" height="4" xmlns="http://www.w3.org/2000/svg">
      <filter id="noise">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" stitchTiles="stitch"/>
      </filter>
      <rect width="100%" height="100%" filter="url(%23noise)" opacity="0.4"/>
    </svg>
  `)}`;

  return (
    <div 
      className="fixed inset-0 z-[100] pointer-events-none"
      style={{
        willChange: 'transform',
        transform: 'translateZ(0)', // Force GPU acceleration
        isolation: 'isolate',
      }}
    >
      {/* Combined LED Grid + Grain Effect - Optimized Single Layer */}
      <div 
        className="fixed inset-0"
        style={{
          backgroundImage: `
            url("${noisePattern}"),
            linear-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: `
            4px 4px,
            8px 8px,
            8px 8px,
            2px 2px,
            2px 2px
          `,
          backgroundPosition: '0 0, 0 0, 0 0, 0 0, 0 0',
          mixBlendMode: 'overlay',
          opacity: 0.85,
          imageRendering: 'pixelated',
          willChange: 'transform',
          transform: 'translateZ(0)',
        }}
      />
      
      {/* LED Pixel Texture - Subtle Scanline Effect */}
      <div 
        className="fixed inset-0"
        style={{
          background: `
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 2px,
              rgba(0, 0, 0, 0.03) 2px,
              rgba(0, 0, 0, 0.03) 4px
            )
          `,
          mixBlendMode: 'multiply',
          opacity: 0.6,
          willChange: 'transform',
          transform: 'translateZ(0)',
        }}
      />
      
      {/* Subtle Vignette - Combined */}
      <div 
        className="fixed inset-0"
        style={{
          background: `radial-gradient(
            ellipse at center,
            transparent 0%,
            transparent 65%,
            rgba(0, 0, 0, 0.15) 100%
          )`,
          willChange: 'transform',
          transform: 'translateZ(0)',
        }}
      />
    </div>
  );
}

