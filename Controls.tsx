import React from 'react';
import { METALS, LIGANDS, COUNTER_IONS } from '../constants';
import { CompoundState, Metal, Ligand, CounterIon } from '../types';
import { Plus, X, Atom, RotateCcw } from 'lucide-react';

interface ControlsProps {
  state: CompoundState;
  setState: React.Dispatch<React.SetStateAction<CompoundState>>;
  onReset: () => void;
}

const Controls: React.FC<ControlsProps> = ({ state, setState, onReset }) => {
  
  const handleMetalChange = (metal: Metal) => {
    setState(prev => ({ ...prev, metal }));
  };

  const addLigand = (ligand: Ligand) => {
    if (state.ligands.length >= 6) return; // Limit to 6 for visualization sanity
    setState(prev => ({ ...prev, ligands: [...prev.ligands, ligand] }));
  };

  const removeLigand = (index: number) => {
    setState(prev => ({
      ...prev,
      ligands: prev.ligands.filter((_, i) => i !== index)
    }));
  };

  const toggleCounterIon = (ion: CounterIon) => {
    const exists = state.counterIons.find(c => c.name === ion.name);
    if (exists) {
       setState(prev => ({...prev, counterIons: prev.counterIons.filter(c => c.name !== ion.name)}));
    } else {
       if (state.counterIons.length >= 2) return;
       setState(prev => ({...prev, counterIons: [...prev.counterIons, ion]}));
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 glass-panel rounded-xl h-full overflow-y-auto">
      
      {/* Metal Selection */}
      <section>
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Atom size={16} /> 1. Select Central Metal Ion
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {METALS.map(metal => (
            <button
              key={metal.symbol}
              onClick={() => handleMetalChange(metal)}
              className={`p-2 rounded-lg border transition-all ${
                state.metal.symbol === metal.symbol
                  ? 'bg-amber-500/20 border-amber-500 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
              }`}
            >
              <div className="text-lg font-bold" style={{color: state.metal.symbol === metal.symbol ? metal.color : undefined}}>{metal.symbol}</div>
              <div className="text-[10px] uppercase opacity-70">{metal.name}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Ligand Selection */}
      <section>
        <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            2. Add Ligands (Max 6)
            </h3>
            <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-300">
                {state.ligands.length}/6
            </span>
        </div>
        
        <div className="grid grid-cols-3 gap-2 mb-4">
          {LIGANDS.map(ligand => (
            <button
              key={ligand.name}
              onClick={() => addLigand(ligand)}
              disabled={state.ligands.length >= 6}
              className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-left group"
              style={{borderColor: 'rgba(255,255,255,0.05)'}}
            >
              <div className="text-xs font-mono font-bold group-hover:text-white transition-colors" style={{color: ligand.color}}>{ligand.formula}</div>
              <div className="text-[10px] opacity-70 truncate">{ligand.name}</div>
            </button>
          ))}
        </div>

        {/* Selected Ligands List */}
        <div className="flex flex-wrap gap-2 min-h-[40px] p-2 bg-slate-900/50 rounded-lg border border-slate-800/50">
           {state.ligands.length === 0 && <span className="text-slate-600 text-xs italic p-1">No ligands selected</span>}
           {state.ligands.map((l, idx) => (
             <div key={idx} className="animate-fade-in-up bg-slate-800 border border-slate-700 px-2 py-1 rounded-md text-xs flex items-center gap-1 group">
               <span style={{color: l.color, fontWeight: 'bold'}}>{l.formula}</span>
               <button onClick={() => removeLigand(idx)} className="hover:text-white text-slate-500"><X size={12} /></button>
             </div>
           ))}
        </div>
      </section>

      {/* Counter Ion Selection */}
      <section>
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          3. Add Counter Ions (Optional)
        </h3>
        <div className="flex flex-wrap gap-2">
          {COUNTER_IONS.map(ion => {
            const isSelected = state.counterIons.some(c => c.name === ion.name);
            return (
                <button
                key={ion.name}
                onClick={() => toggleCounterIon(ion)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-all flex items-center gap-2 ${
                    isSelected
                    ? 'bg-slate-800 border-white/20 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                }`}
                >
                <span className="w-2 h-2 rounded-full" style={{backgroundColor: ion.color}}></span>
                {ion.formula}
                </button>
            )
          })}
        </div>
      </section>

      <div className="mt-auto pt-4 border-t border-slate-700">
          <button 
            onClick={onReset}
            className="w-full py-2 flex items-center justify-center gap-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors text-sm"
          >
              <RotateCcw size={14} /> Reset Composition
          </button>
      </div>

    </div>
  );
};

export default Controls;