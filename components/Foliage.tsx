import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';
import { TreeMorphState } from '../types';
import { TREE_CONFIG, COLORS } from '../constants';

// --- Custom Shader Material ---
// Handles the interpolation between scatterPos and treePos on the GPU
// Adds a "glimmer" and "sway" effect.

const FoliageMaterial = shaderMaterial(
  {
    uTime: 0,
    uMorphFactor: 0, // 0 = Scattered, 1 = Tree
    uColorCore: COLORS.EMERALD,
    uColorTip: COLORS.GOLD,
    uSize: 6.0,
    uPixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : 2,
  },
  // Vertex Shader
  `
    uniform float uTime;
    uniform float uMorphFactor;
    uniform float uSize;
    uniform float uPixelRatio;

    attribute vec3 aTreePos;
    attribute vec3 aScatterPos;
    attribute float aRandom;

    varying float vAlpha;
    varying vec3 vColor;
    varying vec2 vUv;

    // Cubic Bezier ease-in-out approximation for smoother morph
    float easeInOutCubic(float x) {
      return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
    }

    void main() {
      vUv = uv;
      
      float t = easeInOutCubic(uMorphFactor);
      
      // Interpolate position
      vec3 pos = mix(aScatterPos, aTreePos, t);

      // Add "Life" - subtle movement
      // More chaotic when scattered, more rhythmic when tree
      float sway = sin(uTime * 2.0 + aRandom * 10.0) * 0.1;
      float breathe = cos(uTime * 1.5 + pos.y) * 0.05 * t; // Only breathe when tree
      
      pos.x += sway * (1.0 - t * 0.5); // Reduce sway when tree
      pos.z += sway * (1.0 - t * 0.5);
      pos.y += breathe;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      
      // Size attenuation
      gl_PointSize = uSize * uPixelRatio * (1.0 + aRandom * 0.5);
      gl_PointSize *= (1.0 / -mvPosition.z);

      gl_Position = projectionMatrix * mvPosition;

      // Pass randomness to fragment
      vAlpha = 0.6 + 0.4 * sin(uTime * 3.0 + aRandom * 20.0);
    }
  `,
  // Fragment Shader
  `
    uniform vec3 uColorCore;
    uniform vec3 uColorTip;

    varying float vAlpha;

    void main() {
      // Circular particle
      vec2 center = gl_PointCoord - 0.5;
      float dist = length(center);
      if (dist > 0.5) discard;

      // Soft glow gradient
      float strength = 1.0 - (dist * 2.0);
      strength = pow(strength, 1.5);

      // Mix colors: Core is emerald, Edges/Highlight is gold
      vec3 color = mix(uColorCore, uColorTip, strength * 0.3);
      
      // High bright center for bloom
      color += vec3(0.5) * step(0.1, 1.0 - dist * 2.0); 

      gl_FragColor = vec4(color, vAlpha * strength);
      
      // Output linear for post-processing
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
);

extend({ FoliageMaterial });

// Type definition for TSX
declare global {
  namespace JSX {
    interface IntrinsicElements {
      foliageMaterial: any;
    }
  }
}

interface FoliageProps {
  state: TreeMorphState;
}

export const Foliage: React.FC<FoliageProps> = ({ state }) => {
  const materialRef = useRef<any>(null);
  
  // Generate Geometry Data Once
  const { positions, treePositions, scatterPositions, randoms } = useMemo(() => {
    const count = TREE_CONFIG.PARTICLE_COUNT;
    const pos = new Float32Array(count * 3);
    const treePos = new Float32Array(count * 3);
    const scatterPos = new Float32Array(count * 3);
    const rands = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // 1. Calculate Tree Position (Cone Volume)
      // Normalized height (0 to 1)
      const h = Math.random(); 
      // Cone radius at this height
      const r = (1 - h) * TREE_CONFIG.RADIUS_BASE; 
      // Random angle
      const theta = Math.random() * Math.PI * 2;
      // Random radius within the cone volume (square root for uniform distribution)
      const radius = Math.sqrt(Math.random()) * r;

      const tx = radius * Math.cos(theta);
      const ty = (h * TREE_CONFIG.HEIGHT) - (TREE_CONFIG.HEIGHT / 2);
      const tz = radius * Math.sin(theta);

      treePos[i * 3] = tx;
      treePos[i * 3 + 1] = ty;
      treePos[i * 3 + 2] = tz;

      // 2. Calculate Scatter Position (Sphere Volume)
      const phi = Math.acos(-1 + (2 * i) / count);
      const sqrtPhi = Math.sqrt(count * Math.PI) * phi;
      const sr = TREE_CONFIG.SCATTER_RADIUS * Math.cbrt(Math.random()); // Cubic root for uniform sphere volume
      
      // Add some chaotic rotation to scatter
      const sx = sr * Math.cos(sqrtPhi) * Math.sin(phi);
      const sy = sr * Math.sin(sqrtPhi) * Math.sin(phi);
      const sz = sr * Math.cos(phi);

      scatterPos[i * 3] = sx;
      scatterPos[i * 3 + 1] = sy;
      scatterPos[i * 3 + 2] = sz;

      // Initial positions (doesn't matter much as shader overrides, but good for bounding box)
      pos[i * 3] = sx;
      pos[i * 3 + 1] = sy;
      pos[i * 3 + 2] = sz;

      rands[i] = Math.random();
    }

    return {
      positions: pos,
      treePositions: treePos,
      scatterPositions: scatterPos,
      randoms: rands
    };
  }, []);

  useFrame((rootState, delta) => {
    if (materialRef.current) {
      // Update Time
      materialRef.current.uTime = rootState.clock.elapsedTime;

      const target = state === TreeMorphState.TREE_SHAPE ? 1 : 0;
      // Smooth damp towards target
      // We use a simple lerp here for the uniform, roughly matching the constant duration
      const speed = delta * 0.5; // (1.0 / 2.0)
      
      if (target === 1) {
         materialRef.current.uMorphFactor = Math.min(materialRef.current.uMorphFactor + speed, 1);
      } else {
         materialRef.current.uMorphFactor = Math.max(materialRef.current.uMorphFactor - speed, 0);
      }
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTreePos"
          count={treePositions.length / 3}
          array={treePositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScatterPos"
          count={scatterPositions.length / 3}
          array={scatterPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={randoms.length}
          array={randoms}
          itemSize={1}
        />
      </bufferGeometry>
      <foliageMaterial
        ref={materialRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};