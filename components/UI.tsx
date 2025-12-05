import React from 'react';
import { TreeMorphState } from '../types';

interface UIProps {
  currentState: TreeMorphState;
  onToggleState: () => void;
}

export const UI: React.FC<UIProps> = ({ currentState, onToggleState }) => {
  const isTree = currentState === TreeMorphState.TREE_SHAPE;

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-8 md:p-12">
      {/* Header */}
      <header className="flex flex-col items-center md:items-start text-center md:text-left">
        <h1 className="text-yun-gold font-display text-4xl md:text-6xl font-bold tracking-widest drop-shadow-[0_2px_10px_rgba(212,175,55,0.5)]">
          YUN SIGNATURE
        </h1>
        <h2 className="text-yun-gold-light font-serif italic text-xl md:text-2xl mt-2 tracking-wide opacity-80">
          Interactive Holiday Experience
        </h2>
      </header>

      {/* Controls */}
      <div className="flex flex-col items-center pb-12 pointer-events-auto">
        <button
          onClick={onToggleState}
          className={`
            group relative px-12 py-4 border border-yun-gold transition-all duration-700 ease-out overflow-hidden
            bg-yun-emerald-dark/80 backdrop-blur-md
            hover:shadow-[0_0_30px_rgba(212,175,55,0.4)]
          `}
        >
          {/* Button Background Fill Animation */}
          <div className={`absolute inset-0 bg-yun-gold transition-transform duration-700 ease-in-out origin-left ${isTree ? 'scale-x-0' : 'scale-x-100'} opacity-10`} />
          
          <span className="relative z-10 font-display text-yun-gold tracking-[0.2em] text-sm md:text-base font-bold group-hover:text-white transition-colors duration-300">
            {isTree ? 'RELEASE THE MAGIC' : 'ASSEMBLE THE TREE'}
          </span>
          
          {/* Decorative Corners */}
          <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-yun-gold opacity-100 transition-all group-hover:w-full group-hover:h-full" />
          <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-yun-gold opacity-100 transition-all group-hover:w-full group-hover:h-full" />
        </button>

        <p className="mt-6 text-yun-gold/60 font-serif text-xs tracking-widest uppercase">
          {isTree ? 'Tap to Scatter' : 'Tap to Build'}
        </p>
      </div>

      {/* Decorative Border Frame */}
      <div className="absolute inset-4 md:inset-8 border border-yun-gold/20 pointer-events-none" />
    </div>
  );
};