import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, OrbitControls, ContactShadows, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { Foliage } from './Foliage';
import { Ornaments } from './Ornaments';
import { TreeMorphState } from '../types';
import { COLORS } from '../constants';
import * as THREE from 'three';

interface SceneProps {
  treeState: TreeMorphState;
}

export const Scene: React.FC<SceneProps> = ({ treeState }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    // Slow rotation of the entire tree group for presentation
    if (groupRef.current && treeState === TreeMorphState.TREE_SHAPE) {
      groupRef.current.rotation.y += 0.001;
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2, 25]} fov={45} />
      
      {/* Controls: Restricted to keep the cinematic angle */}
      <OrbitControls 
        enablePan={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 1.8}
        minDistance={15}
        maxDistance={40}
        rotateSpeed={0.5}
        dampingFactor={0.05}
      />

      {/* Lighting: Moody, warm, luxurious */}
      <ambientLight intensity={0.2} color={COLORS.EMERALD_DARK} />
      
      {/* Main Spotlight mimicking a ceiling gallery light */}
      <spotLight
        position={[10, 20, 10]}
        angle={0.3}
        penumbra={0.5}
        intensity={200}
        color={COLORS.WARM_WHITE}
        castShadow
        shadow-bias={-0.0001}
      />
      
      {/* Fill Gold Light */}
      <pointLight position={[-10, 5, -10]} intensity={50} color={COLORS.GOLD} />

      {/* Rim light for drama */}
      <spotLight position={[0, -10, 20]} intensity={20} color={COLORS.EMERALD} angle={0.5} />

      {/* HDRI for reflections on Gold ornaments */}
      <Environment preset="city" environmentIntensity={0.5} />

      <group ref={groupRef}>
        <Foliage state={treeState} />
        <Ornaments state={treeState} />
      </group>

      {/* Floor Shadows */}
      <ContactShadows 
        opacity={0.6} 
        scale={40} 
        blur={2} 
        far={10} 
        resolution={256} 
        color="#000000" 
      />

      {/* Post Processing for the "Cinematic Glow" */}
      <EffectComposer disableNormalPass>
        {/* Strong Bloom for the "Magic" feel */}
        <Bloom 
          luminanceThreshold={0.8} // Only very bright things glow (gold highlights, particle centers)
          mipmapBlur 
          intensity={1.5} 
          radius={0.6}
        />
        <Noise opacity={0.02} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </>
  );
};