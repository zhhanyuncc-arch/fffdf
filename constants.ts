import * as THREE from 'three';

// Palette
export const COLORS = {
  EMERALD: new THREE.Color('#043927'),
  EMERALD_DARK: new THREE.Color('#012115'),
  GOLD: new THREE.Color('#D4AF37'),
  GOLD_LIGHT: new THREE.Color('#F9E79F'),
  WARM_WHITE: new THREE.Color('#FFF5E1'),
};

// Tree Dimensions
export const TREE_CONFIG = {
  HEIGHT: 14,
  RADIUS_BASE: 5.5,
  PARTICLE_COUNT: 12000,
  ORNAMENT_COUNT: 350,
  SCATTER_RADIUS: 25,
};

// Animation Settings
export const ANIMATION_CONFIG = {
  DURATION: 2.5, // Seconds for morph
  FOLIAGE_SWAY_SPEED: 0.8,
};