import React, { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeMorphState } from '../types';
import { TREE_CONFIG, COLORS } from '../constants';

interface OrnamentsProps {
  state: TreeMorphState;
}

const tempObject = new THREE.Object3D();
const tempVec3 = new THREE.Vector3();

// --- Helper to create data ---
const createOrnamentData = (count: number, type: 'sphere' | 'box') => {
  const data = [];
  for (let i = 0; i < count; i++) {
    // Tree Position: Spiral distribution
    const h = Math.random();
    // Slightly inset from foliage radius so they sit "in" the tree
    const r = (1 - h) * (TREE_CONFIG.RADIUS_BASE * 0.9); 
    const theta = h * Math.PI * 15; // Spiral
    
    const tx = r * Math.cos(theta);
    const ty = (h * TREE_CONFIG.HEIGHT) - (TREE_CONFIG.HEIGHT / 2);
    const tz = r * Math.sin(theta);

    // Scatter Position: Random cloud
    const scatterR = TREE_CONFIG.SCATTER_RADIUS * 0.8;
    const sx = (Math.random() - 0.5) * 2 * scatterR;
    const sy = (Math.random() - 0.5) * 2 * scatterR;
    const sz = (Math.random() - 0.5) * 2 * scatterR;

    data.push({
      treePos: new THREE.Vector3(tx, ty, tz),
      scatterPos: new THREE.Vector3(sx, sy, sz),
      // Current simulation pos (starts at scatter)
      currentPos: new THREE.Vector3(sx, sy, sz),
      rotationSpeed: new THREE.Vector3(Math.random(), Math.random(), Math.random()).multiplyScalar(0.02),
      scale: type === 'box' ? 0.4 + Math.random() * 0.4 : 0.3 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2
    });
  }
  return data;
};

export const Ornaments: React.FC<OrnamentsProps> = ({ state }) => {
  const spheresRef = useRef<THREE.InstancedMesh>(null);
  const boxesRef = useRef<THREE.InstancedMesh>(null);

  // Generate Data
  const spheresData = useMemo(() => createOrnamentData(TREE_CONFIG.ORNAMENT_COUNT, 'sphere'), []);
  const boxesData = useMemo(() => createOrnamentData(Math.floor(TREE_CONFIG.ORNAMENT_COUNT / 3), 'box'), []);

  // Animation Loop
  useFrame((rootState, delta) => {
    const isTree = state === TreeMorphState.TREE_SHAPE;
    const time = rootState.clock.elapsedTime;
    const lerpFactor = delta * 2.0; // Speed of convergence

    // --- Update Spheres ---
    if (spheresRef.current) {
      spheresData.forEach((data, i) => {
        const target = isTree ? data.treePos : data.scatterPos;
        
        // Physics-ish Lerp
        data.currentPos.lerp(target, lerpFactor);

        // Add floating noise
        const floatY = Math.sin(time + data.phase) * (isTree ? 0.05 : 0.2);
        
        tempObject.position.copy(data.currentPos);
        tempObject.position.y += floatY;

        // Rotation
        tempObject.rotation.x += data.rotationSpeed.x;
        tempObject.rotation.y += data.rotationSpeed.y;
        tempObject.scale.setScalar(data.scale);

        tempObject.updateMatrix();
        spheresRef.current!.setMatrixAt(i, tempObject.matrix);
      });
      spheresRef.current.instanceMatrix.needsUpdate = true;
    }

    // --- Update Boxes ---
    if (boxesRef.current) {
      boxesData.forEach((data, i) => {
        const target = isTree ? data.treePos : data.scatterPos;
        data.currentPos.lerp(target, lerpFactor * 0.8); // Heavier boxes move slower

        const floatY = Math.sin(time + data.phase) * (isTree ? 0.02 : 0.15);

        tempObject.position.copy(data.currentPos);
        tempObject.position.y += floatY;
        
        tempObject.rotation.x += data.rotationSpeed.x;
        tempObject.rotation.y += data.rotationSpeed.y;
        tempObject.scale.setScalar(data.scale);

        tempObject.updateMatrix();
        boxesRef.current!.setMatrixAt(i, tempObject.matrix);
      });
      boxesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Shiny Gold Balls */}
      <instancedMesh
        ref={spheresRef}
        args={[undefined, undefined, spheresData.length]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          color={COLORS.GOLD}
          metalness={1.0}
          roughness={0.15}
          envMapIntensity={1.5}
        />
      </instancedMesh>

      {/* Red/Green Gift Boxes */}
      <instancedMesh
        ref={boxesRef}
        args={[undefined, undefined, boxesData.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#8B0000" // Dark Red base
          metalness={0.6}
          roughness={0.2}
          emissive="#330000"
          emissiveIntensity={0.2}
        />
      </instancedMesh>
    </group>
  );
};