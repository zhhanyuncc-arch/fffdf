export enum TreeMorphState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE'
}

export type DualPosition = {
  treePosition: [number, number, number];
  scatterPosition: [number, number, number];
  rotation: [number, number, number]; // Base rotation
  scale: number;
};

export interface OrnamentData extends DualPosition {
  id: string;
  type: 'heavy' | 'light' | 'extra-light';
}

// Fix for missing JSX.IntrinsicElements definitions in the current environment
declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}