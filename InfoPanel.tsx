import React from 'react';
import { AnalysisResult } from '../types';
import { Loader2, Info, Share2, Magnet } from 'lucide-react';

interface InfoPanelProps {
  loading: boolean;
  data: AnalysisResult | null;
}

const InfoPanel: React.FC<InfoPanelProps> = ({ loading, data }) => {
  if (loading) {
    return (
      <div className="glass-panel p-8 rounded-xl flex flex-col items-center justify-center h-full text-slate-400 min-h-[300px]">
        <Loader2 className="animate-spin mb-4 text-science-500" size={40} />
        <p className="animate-pulse">Analyzing chemical structure...</p>
        <p className="text-xs mt-2 text-slate-600">Calculating Crystal Field Splitting...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="glass-panel p-8 rounded-xl flex flex-col items-center justify-center h-full text-slate-500 min-h-[300px] border-dashed border-2 border-slate-700">
        <Info size={40} className="mb-4 opacity-50" />
        <p>Build a compound to see the analysis.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 rounded-xl flex flex-col gap-6 h-full overflow-y-auto animate-fade-in">
      
      {/* Header Name */}
      <div className="border-b border-slate-700 pb-4">
        <div className="text-xs text-science-500 font-bold tracking-widest uppercase mb-1">IUPAC Nomenclature</div>
        <h2 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          {data.iupacName}
        </h2>
      </div>

      {/* Key Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
          <div className="text-xs text-slate-500 mb-1">Geometry</div>
          <div className="text-emerald-300 font-mono font-bold">{data.geometry}</div>
        </div>
        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
          <div className="text-xs text-slate-500 mb-1">Hybridization</div>
          <div className="text-amber-300 font-mono font-bold">{data.hybridization}</div>
        </div>
        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700 col-span-2 flex items-center justify-between">
           <div>
            <div className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Magnet size={10}/> Magnetic Nature</div>
            <div className="text-indigo-300 font-bold">{data.magneticNature}</div>
           </div>
           <div className="text-right">
              <div className="text-xs text-slate-500 mb-1">Predicted Color</div>
              <div className="flex items-center gap-2 justify-end">
                <div className="w-4 h-4 rounded-full border border-white/20" style={{backgroundColor: data.colorPrediction.toLowerCase()}}></div>
                <span className="text-sm">{data.colorPrediction}</span>
              </div>
           </div>
        </div>
      </div>

      {/* Explanations */}
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
            <Share2 size={14} className="text-science-500"/> Bonding Explanation
          </h4>
          <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/30 p-3 rounded-lg border-l-2 border-science-500">
            {data.bondDescription}
          </p>
        </div>

        <div>
           <h4 className="text-sm font-bold text-white mb-2">Detailed Analysis</h4>
           <p className="text-sm text-slate-400 leading-relaxed">
             {data.explanation}
           </p>
        </div>
      </div>
      
    </div>
  );
};

export default InfoPanel;
