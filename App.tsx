import React, { useState, useEffect, useRef } from 'react';
import { METALS, LIGANDS } from './constants';
import { CompoundState, AnalysisResult } from './types';
import Controls from './components/Controls';
import Visualizer from './components/Visualizer';
import InfoPanel from './components/InfoPanel';
import { analyzeCompound } from './services/geminiService';
import { Beaker, Sparkles, ChevronRight } from 'lucide-react';

const INITIAL_STATE: CompoundState = {
  metal: METALS[0], // Fe
  ligands: [LIGANDS[0], LIGANDS[0], LIGANDS[0], LIGANDS[0], LIGANDS[0], LIGANDS[0]], // Hexaaqua
  counterIons: []
};

function App() {
  const [compound, setCompound] = useState<CompoundState>(INITIAL_STATE);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [analyzedCompoundString, setAnalyzedCompoundString] = useState<string>("");

  // Debounce analysis to avoid API spam while user is building
  useEffect(() => {
    const currentCompoundString = JSON.stringify({
      m: compound.metal.symbol,
      l: compound.ligands.map(l => l.formula).sort(),
      c: compound.counterIons.map(c => c.formula).sort()
    });

    // Only analyze if the composition has actually changed from the last analysis
    if (currentCompoundString === analyzedCompoundString) return;

    const timer = setTimeout(async () => {
      setLoading(true);
      setAnalyzedCompoundString(currentCompoundString);
      try {
        const result = await analyzeCompound(compound);
        setAnalysis(result);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 1500); // 1.5s delay after last change

    return () => clearTimeout(timer);
  }, [compound, analyzedCompoundString]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-science-500/30 font-sans pb-10">
      
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-science-600 to-science-400 flex items-center justify-center text-white shadow-lg shadow-science-500/20">
              <Beaker size={18} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white">Coordination Architect</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Interactive Chemistry Lab</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
             <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>AI Assistant Ready</span>
             </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        
        {/* Intro / Prompt */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Build your Complex</h2>
            <p className="text-slate-400 max-w-xl">
              Select a central metal ion and attach ligands to visualize the coordination sphere. 
              The AI will analyze the geometry, magnetism, and nomenclature in real-time.
            </p>
          </div>
          <div className="bg-science-900/30 border border-science-700/50 px-4 py-2 rounded-lg flex items-center gap-3">
            <Sparkles className="text-science-400" size={18} />
            <span className="text-sm text-science-100">Powered by Gemini 2.5 Flash</span>
          </div>
        </div>

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-220px)] min-h-[600px]">
          
          {/* Left: Controls */}
          <div className="lg:col-span-3 h-full min-h-[400px]">
            <Controls 
              state={compound} 
              setState={setCompound} 
              onReset={() => setCompound({...INITIAL_STATE, ligands: []})} 
            />
          </div>

          {/* Center: Visualization */}
          <div className="lg:col-span-5 flex flex-col gap-4 h-full min-h-[400px]">
             {/* Formula Display */}
             <div className="glass-panel px-6 py-4 rounded-xl flex items-center justify-center min-h-[80px]">
                <div className="font-mono text-2xl md:text-3xl text-white tracking-wider flex items-center">
                    {/* Counter Cations */}
                    {compound.counterIons.filter(c => c.charge > 0).map((c, i) => (
                        <span key={`cat-${i}`} className="text-indigo-400 mr-2">{c.formula}</span>
                    ))}
                    
                    {/* Complex Sphere */}
                    <span className="text-slate-500 mx-1 text-4xl font-light">[</span>
                    <span className="text-amber-400 font-bold">{compound.metal.symbol}</span>
                    {compound.ligands.length > 0 && (
                        <span className="ml-1">
                            <span className="text-emerald-400">
                                {compound.ligands.length > 1 && compound.ligands.every(l => l.formula === compound.ligands[0].formula) 
                                ? `(${compound.ligands[0].formula})` 
                                : 'L' // Simplified for mixed ligands in formula view for now
                                }
                            </span>
                            <sub className="text-slate-400 text-lg ml-0.5">{compound.ligands.length}</sub>
                        </span>
                    )}
                    <span className="text-slate-500 mx-1 text-4xl font-light">]</span>
                    
                    {/* Counter Anions */}
                    {compound.counterIons.filter(c => c.charge < 0).map((c, i) => (
                        <span key={`an-${i}`} className="text-indigo-400 ml-2">{c.formula}</span>
                    ))}

                    {/* Charge Superscript if ion */}
                    {/* Calculating theoretical charge is complex without ox state, leaving visual implication to brackets */}
                </div>
             </div>

             {/* 3D View */}
             <div className="flex-1 glass-panel rounded-xl p-4 overflow-hidden relative">
               <div className="absolute top-4 left-4 z-10 bg-black/40 px-2 py-1 rounded text-[10px] text-slate-300 backdrop-blur-sm border border-white/10">
                 Interactive Projection
               </div>
               <Visualizer compound={compound} predictedGeometry={analysis?.geometry} />
             </div>
          </div>

          {/* Right: Analysis */}
          <div className="lg:col-span-4 h-full min-h-[400px]">
            <InfoPanel loading={loading} data={analysis} />
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;
