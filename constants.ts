import { Metal, Ligand, CounterIon } from './types';

export const METALS: Metal[] = [
  { symbol: 'Fe', name: 'Iron', defaultCharge: 3, color: '#f97316' }, // Rust Orange
  { symbol: 'Co', name: 'Cobalt', defaultCharge: 3, color: '#3b82f6' }, // Cobalt Blue
  { symbol: 'Ni', name: 'Nickel', defaultCharge: 2, color: '#10b981' }, // Nickel Green
  { symbol: 'Cu', name: 'Copper', defaultCharge: 2, color: '#06b6d4' }, // Copper Cyan
  { symbol: 'Zn', name: 'Zinc', defaultCharge: 2, color: '#94a3b8' }, // Zinc Silver/Grey
  { symbol: 'Cr', name: 'Chromium', defaultCharge: 3, color: '#8b5cf6' }, // Chromium Violet
  { symbol: 'Mn', name: 'Manganese', defaultCharge: 2, color: '#ec4899' }, // Manganese Pink
];

export const LIGANDS: Ligand[] = [
  { formula: 'H₂O', name: 'Aqua', charge: 0, type: 'monodentate', color: '#60a5fa' }, // Water Blue
  { formula: 'NH₃', name: 'Ammine', charge: 0, type: 'monodentate', color: '#818cf8' }, // Nitrogen Blue/Indigo
  { formula: 'Cl⁻', name: 'Chlorido', charge: -1, type: 'monodentate', color: '#a3e635' }, // Chlorine Green
  { formula: 'CN⁻', name: 'Cyanido', charge: -1, type: 'monodentate', color: '#fbbf24' }, // Cyanide Yellow/Amber
  { formula: 'OH⁻', name: 'Hydroxido', charge: -1, type: 'monodentate', color: '#f43f5e' }, // Oxygen Red/Pink
  { formula: 'CO', name: 'Carbonyl', charge: 0, type: 'monodentate', color: '#e2e8f0' }, // Carbonyl White/Grey
  { formula: 'SCN⁻', name: 'Thiocyanato', charge: -1, type: 'monodentate', color: '#ef4444' }, // Thiocyanate Red
];

export const COUNTER_IONS: CounterIon[] = [
  { formula: 'Cl⁻', name: 'Chloride', charge: -1, color: '#bef264' }, // Lime
  { formula: 'SO₄²⁻', name: 'Sulfate', charge: -2, color: '#fcd34d' }, // Sulfur Yellow
  { formula: 'K⁺', name: 'Potassium', charge: 1, color: '#c084fc' }, // Lilac/Violet (Flame test)
  { formula: 'Na⁺', name: 'Sodium', charge: 1, color: '#fdba74' }, // Orange (Flame test)
  { formula: 'NO₃⁻', name: 'Nitrate', charge: -1, color: '#7dd3fc' }, // Light Blue
];