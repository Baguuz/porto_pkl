"use client";

export function BackgroundDimmer() {
  return (
    <div 
      className="fixed inset-0 z-0 pointer-events-none"
      style={{
        background: `
          linear-gradient(rgba(0, 0, 0, 0.02) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 0, 0, 0.02) 1px, transparent 1px),
          rgba(0, 0, 0, 0.3)
        `,
        backgroundSize: '16px 16px, 16px 16px, 100%',
        backdropFilter: 'blur(5px)',
        WebkitBackdropFilter: 'blur(5px)',
      }}
    />
  );
}

