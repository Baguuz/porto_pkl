"use client";

export function GridOverlay() {
  return (
    <>
      {/* Dots Pattern Overlay */}
      <div 
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, rgba(255, 255, 255, 0.08) 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
          filter: 'blur(1px)',
          WebkitFilter: 'blur(1px)',
          animation: 'gridMove 40s linear infinite',
        }}
      />
      {/* Secondary Larger Dots */}
      <div 
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, rgba(255, 255, 255, 0.04) 1.5px, transparent 1.5px)`,
          backgroundSize: '48px 48px',
          filter: 'blur(2px)',
          WebkitFilter: 'blur(2px)',
          animation: 'gridMove 60s linear infinite reverse',
        }}
      />
    </>
  );
}

