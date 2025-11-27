export interface Metal {
  symbol: string;
  name: string;
  defaultCharge: number;
  color: string;
}

export interface Ligand {
  formula: string;
  name: string;
  charge: number;
  type: 'monodentate' | 'bidentate';
  color: string;
}

export interface CounterIon {
  formula: string;
  name: string;
  charge: number;
  color: string;
}

export interface CompoundState {
  metal: Metal;
  ligands: Ligand[];
  counterIons: CounterIon[];
}

export interface AnalysisResult {
  iupacName: string;
  geometry: string;
  hybridization: string;
  magneticNature: string;
  colorPrediction: string;
  explanation: string;
  bondDescription: string;
}