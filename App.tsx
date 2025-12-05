import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { UI } from './components/UI';
import { Scene } from './components/Scene';
import { TreeMorphState } from './types';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeMorphState>(TreeMorphState.TREE_SHAPE);

  const toggleState = () => {
    setTreeState(prev => 
      prev === TreeMorphState.TREE_SHAPE 
        ? TreeMorphState.SCATTERED 
        : TreeMorphState.TREE_SHAPE
    );
  };

  return (
    <main className="w-full h-screen bg-[#01150f] overflow-hidden relative">
      <UI currentState={treeState} onToggleState={toggleState} />
      
      <Canvas
        shadows
        dpr={[1, 2]} // Handle high-res screens gracefully
        gl={{ 
          antialias: false, // Post-processing handles AA usually, or explicit AA with Effects
          toneMapping: 3, // ACESFilmic
          toneMappingExposure: 1.2
        }}
      >
        <Suspense fallback={null}>
          <Scene treeState={treeState} />
        </Suspense>
      </Canvas>
      
      {/* Loading Overlay (Simple) */}
      <div className="absolute bottom-4 right-4 text-yun-gold/30 font-mono text-[10px]">
        © YUN SIGNATURE 2024
      </div>
    </main>
  );
};

export default App;