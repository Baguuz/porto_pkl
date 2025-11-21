"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";

function ParticleField() {
  const ref = useRef<THREE.Points>(null!);
  
  // Generate particle positions in 3D space
  const particlesCount = 2000;
  const positions = useMemo(() => {
    const positions = new Float32Array(particlesCount * 3);
    
    for (let i = 0; i < particlesCount; i++) {
      const i3 = i * 3;
      // Distribute particles in a larger space
      positions[i3] = (Math.random() - 0.5) * 50;     // x
      positions[i3 + 1] = (Math.random() - 0.5) * 50; // y
      positions[i3 + 2] = (Math.random() - 0.5) * 30; // z
    }
    
    return positions;
  }, []);

  // Animate particles slowly
  useFrame((state) => {
    if (ref.current) {
      const time = state.clock.getElapsedTime();
      
      // Slow rotation
      ref.current.rotation.x = Math.sin(time * 0.05) * 0.1;
      ref.current.rotation.y = time * 0.03;
      
      // Gentle wave motion
      const positions = ref.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particlesCount; i++) {
        const i3 = i * 3;
        const x = positions[i3];
        const z = positions[i3 + 2];
        
        // Add subtle floating motion
        positions[i3 + 1] += Math.sin(time * 0.3 + x * 0.1 + z * 0.1) * 0.001;
      }
      
      ref.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#ffffff"
        size={0.15}
        sizeAttenuation={true}
        depthWrite={false}
        opacity={0.8}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

function GlowParticles() {
  const ref = useRef<THREE.Points>(null!);
  
  // Fewer, larger glowing particles
  const glowCount = 100;
  const positions = useMemo(() => {
    const positions = new Float32Array(glowCount * 3);
    
    for (let i = 0; i < glowCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 40;
      positions[i3 + 1] = (Math.random() - 0.5) * 40;
      positions[i3 + 2] = (Math.random() - 0.5) * 25;
    }
    
    return positions;
  }, []);

  useFrame((state) => {
    if (ref.current) {
      const time = state.clock.getElapsedTime();
      ref.current.rotation.y = -time * 0.02;
      
      // Gentle pulsing effect
      const positions = ref.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < glowCount; i++) {
        const i3 = i * 3;
        const x = positions[i3];
        const z = positions[i3 + 2];
        
        positions[i3 + 1] += Math.cos(time * 0.4 + x * 0.05 + z * 0.05) * 0.002;
      }
      
      ref.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#ffffff"
        size={0.3}
        sizeAttenuation={true}
        depthWrite={false}
        opacity={0.6}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

export function ThreeBackground() {
  return (
    <div className="fixed inset-0 w-full h-full -z-10">
      <Canvas
        camera={{ position: [0, 0, 15], fov: 75 }}
        style={{ background: "#000000" }}
        gl={{ 
          antialias: true,
          alpha: false,
          powerPreference: "high-performance"
        }}
      >
        <ParticleField />
        <GlowParticles />
      </Canvas>
    </div>
  );
}




