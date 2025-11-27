import React, { useMemo, useState, useEffect, useRef } from 'react';
import { CompoundState } from '../types';
import { Maximize2, Minimize2, Rotate3d, XCircle, ZoomIn } from 'lucide-react';

interface VisualizerProps {
  compound: CompoundState;
  predictedGeometry?: string;
}

interface Point3D { 
  x: number; 
  y: number; 
  z: number; 
  label: string; 
  name?: string;
  color: string; 
  type: 'metal' | 'ligand' | 'counter-ion'; 
  id: string;
}

const Visualizer: React.FC<VisualizerProps> = ({ compound, predictedGeometry }) => {
  // Rotation state in degrees
  const [rotation, setRotation] = useState({ x: 15, y: 45 });
  const [isDragging, setIsDragging] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [focusedObject, setFocusedObject] = useState<Point3D | null>(null);
  
  // Refs for drag logic and container
  const containerRef = useRef<HTMLDivElement>(null);
  const lastPos = useRef({ x: 0, y: 0 });
  const requestRef = useRef<number>(0);
  const lastTap = useRef<number>(0);
  
  // Toggle Full Screen
  const toggleFullScreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen().then(() => {
            // State update handled by event listener
        }).catch(err => {
            console.error(`Error enabling full-screen mode: ${err.message}`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
  };

  useEffect(() => {
    const handleFullScreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullScreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullScreenChange);
    };
  }, []);

  // Animation Loop with Inertia/Auto-rotate
  useEffect(() => {
    const animate = () => {
      if (!isDragging && autoRotate && !focusedObject) {
        setRotation(prev => ({
          x: prev.x, // Keep X steady during auto-rotate for stability
          y: (prev.y + 0.4) % 360 
        }));
      }
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [isDragging, autoRotate, focusedObject]);

  // Construct the 3D Scene
  const sceneObjects = useMemo(() => {
    const objects: Point3D[] = [];
    const { metal, ligands, counterIons } = compound;

    // Scaling Factors
    const R_BOND = 220; // Increased scale
    const R_ION = 380;  // Increased scale

    // 1. Central Metal
    objects.push({
      x: 0, y: 0, z: 0,
      label: metal.symbol,
      name: metal.name,
      color: metal.color,
      type: 'metal',
      id: 'metal'
    });

    // 2. Ligands (Coordinate Bonded - Inner Sphere)
    let positions: { x: number, y: number, z: number }[] = [];
    const n = ligands.length;

    if (n === 1) {
       positions = [{ x: R_BOND, y: 0, z: 0 }];
    } else if (n === 2) {
       // Linear
       positions = [{ x: -R_BOND, y: 0, z: 0 }, { x: R_BOND, y: 0, z: 0 }];
    } else if (n === 3) {
       // Trigonal Planar
       positions = [
         { x: 0, y: -R_BOND, z: 0 },
         { x: R_BOND * 0.866, y: R_BOND * 0.5, z: 0 },
         { x: -R_BOND * 0.866, y: R_BOND * 0.5, z: 0 }
       ];
    } else if (n === 4) {
       // Tetrahedral / Square Planar
       const isSquare = predictedGeometry?.toLowerCase().includes("square");
       if (isSquare) {
         positions = [
            { x: -R_BOND, y: -R_BOND, z: 0 }, { x: R_BOND, y: -R_BOND, z: 0 },
            { x: -R_BOND, y: R_BOND, z: 0 }, { x: R_BOND, y: R_BOND, z: 0 }
         ];
       } else {
         // Tetrahedral
         const dist = R_BOND / Math.sqrt(3); 
         positions = [
            { x: dist, y: dist, z: dist },
            { x: dist, y: -dist, z: -dist },
            { x: -dist, y: dist, z: -dist },
            { x: -dist, y: -dist, z: dist }
         ];
       }
    } else if (n === 5) {
       // Trigonal Bipyramidal
       positions = [
         { x: 0, y: -R_BOND, z: 0 }, { x: 0, y: R_BOND, z: 0 }, // Axial
         { x: -R_BOND, y: 0, z: R_BOND*0.6 }, { x: R_BOND, y: 0, z: R_BOND*0.6 }, { x: 0, y: 0, z: -R_BOND } // Equatorial
       ];
    } else {
       // Octahedral (6) - Standard
       positions = [
         { x: 0, y: -R_BOND, z: 0 }, { x: 0, y: R_BOND, z: 0 },
         { x: -R_BOND, y: 0, z: 0 }, { x: R_BOND, y: 0, z: 0 },
         { x: 0, y: 0, z: -R_BOND }, { x: 0, y: 0, z: R_BOND }
       ];
    }

    ligands.forEach((ligand, i) => {
        if (positions[i]) {
            objects.push({
                ...positions[i],
                label: ligand.formula,
                name: ligand.name,
                color: ligand.color,
                type: 'ligand',
                id: `ligand-${i}`
            });
        }
    });

    // 3. Counter Ions (Ionic Interaction - Outer Sphere)
    counterIons.forEach((ion, i) => {
        // Fibonacci Sphere algorithm for even distribution
        const offset = 2 / counterIons.length;
        const increment = Math.PI * (3 - Math.sqrt(5));
        
        const y = ((i * offset) - 1) + (offset / 2);
        const r = Math.sqrt(1 - Math.pow(y, 2));
        const phi = ((i + 1) * increment);

        objects.push({
            x: Math.cos(phi) * r * R_ION,
            y: y * R_ION,
            z: Math.sin(phi) * r * R_ION,
            label: ion.formula,
            name: ion.name,
            color: ion.color,
            type: 'counter-ion',
            id: `ion-${i}`
        });
    });

    return objects;
  }, [compound, predictedGeometry]);

  // Projection Logic
  const projectedObjects = useMemo(() => {
      const radX = (rotation.x * Math.PI) / 180;
      const radY = (rotation.y * Math.PI) / 180;
      const perspective = 1200; // Increased perspective depth

      return sceneObjects.map(obj => {
          // 1. Rotate Y (Horizontal rotation)
          const x1 = obj.x * Math.cos(radY) - obj.z * Math.sin(radY);
          const z1 = obj.z * Math.cos(radY) + obj.x * Math.sin(radY);
          const y1 = obj.y;

          // 2. Rotate X (Vertical tilt)
          const y2 = y1 * Math.cos(radX) - z1 * Math.sin(radX);
          const z2 = z1 * Math.cos(radX) + y1 * Math.sin(radX);
          const x2 = x1;

          // 3. Project to 2D
          // z2 is depth. Positive is towards screen, negative away.
          const scale = perspective / (perspective - z2); 
          
          return {
              ...obj,
              x: x2, 
              y: y2, 
              screenX: x2 * scale,
              screenY: y2 * scale,
              scale, 
              zIndex: z2,
              opacity: Math.max(0.3, Math.min(1, (z2 + 600) / 1200))
          };
      }).sort((a, b) => a.zIndex - b.zIndex); // Painter's algorithm (draw back to front)
  }, [sceneObjects, rotation]);

  // Interaction Handlers
  const handleStart = (clientX: number, clientY: number) => {
    if (focusedObject) return; // Disable rotation when detailed view is open
    setIsDragging(true);
    setAutoRotate(false);
    lastPos.current = { x: clientX, y: clientY };
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging || focusedObject) return;
    
    const deltaX = clientX - lastPos.current.x;
    const deltaY = clientY - lastPos.current.y;
    
    setRotation(prev => ({
        x: Math.max(-90, Math.min(90, prev.x + deltaY * 0.8)), // Tilt speed
        y: prev.y + deltaX * 0.8 // Rotate speed
    }));
    
    lastPos.current = { x: clientX, y: clientY };
  };

  const handleEnd = () => {
    setIsDragging(false);
    if (!focusedObject) {
       setTimeout(() => setAutoRotate(true), 2000);
    }
  };

  const handleObjectDoubleTap = (obj: Point3D) => {
      const now = Date.now();
      const DOUBLE_TAP_DELAY = 300;
      if (now - lastTap.current < DOUBLE_TAP_DELAY) {
          setFocusedObject(obj);
          setAutoRotate(false);
      }
      lastTap.current = now;
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-full ${isFullScreen ? 'h-full fixed inset-0 z-50' : 'h-[600px]'} flex items-center justify-center bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-2xl transition-all duration-300`}
      onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
      onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchStart={(e) => {
        handleStart(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchMove={(e) => {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchEnd={handleEnd}
    >
      
      {/* 3D Background Grid - Moving with scene */}
      <div className={`absolute inset-0 pointer-events-none opacity-10 transition-all duration-500 ${focusedObject ? 'blur-sm scale-110' : ''}`}
           style={{
             backgroundImage: 'linear-gradient(#475569 1px, transparent 1px), linear-gradient(90deg, #475569 1px, transparent 1px)', 
             backgroundSize: '50px 50px',
             backgroundPosition: 'center',
             transform: `perspective(1000px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale(1.5)`
           }}>
      </div>

      {/* Floating Instructions & Controls */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-20 pointer-events-none">
          <div className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2 text-xs text-white/70">
             {focusedObject ? (
                <span>Inspection Mode</span>
             ) : (
                <>
                    <Rotate3d size={14} className="animate-spin-slow-reverse"/> 
                    <span>Double Click/Tap Atom to Inspect</span>
                </>
             )}
          </div>
          
          <button 
            onClick={toggleFullScreen}
            className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-xs text-white/70 hover:bg-white/20 hover:text-white transition-all pointer-events-auto cursor-pointer shadow-lg active:scale-95"
            title={isFullScreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          >
            {isFullScreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
      </div>

      {/* Main SVG Visualization */}
      <svg viewBox="-600 -600 1200 1200" className={`w-full h-full pointer-events-none drop-shadow-2xl transition-all duration-500 ${focusedObject ? 'opacity-20 blur-sm' : 'opacity-100'}`}>
        <defs>
          <radialGradient id="metal-sphere-overlay" cx="35%" cy="35%" r="85%">
            <stop offset="0%" stopColor="white" stopOpacity="0.95"/>
            <stop offset="15%" stopColor="white" stopOpacity="0.5"/>
            <stop offset="45%" stopColor="white" stopOpacity="0"/>
            <stop offset="80%" stopColor="black" stopOpacity="0.2"/>
            <stop offset="100%" stopColor="black" stopOpacity="0.6"/>
          </radialGradient>
          <radialGradient id="core-glow" cx="50%" cy="50%" r="50%">
             <stop offset="0%" stopColor="white" stopOpacity="0.8"/>
             <stop offset="100%" stopColor="white" stopOpacity="0"/>
          </radialGradient>
        </defs>

        {/* Coordination Sphere Dashed Circle (Background) */}
        {projectedObjects.some(p => p.type === 'ligand') && (
            <circle 
                cx="0" cy="0" r={220 * (1200 / (1200 - 0))} // Approx radius at z=0
                fill="none" 
                stroke="#ffffff" 
                strokeOpacity="0.05"
                strokeWidth="1" 
                strokeDasharray="4,4"
            />
        )}

        {/* Bonds */}
        {projectedObjects.map((obj) => {
            if (obj.type !== 'ligand') return null;
            const metal = projectedObjects.find(p => p.type === 'metal');
            if (!metal) return null;

            return (
                <g key={`bond-group-${obj.id}`}>
                    <line 
                        x1={metal.screenX}
                        y1={metal.screenY}
                        x2={obj.screenX}
                        y2={obj.screenY}
                        stroke={obj.zIndex < metal.zIndex ? "#334155" : "#cbd5e1"} 
                        strokeWidth={8 * ((obj.scale + metal.scale)/2)}
                        strokeOpacity={0.6}
                        strokeLinecap="round"
                    />
                    {obj.zIndex > metal.zIndex && (
                         <circle cx={(metal.screenX + obj.screenX)/2} cy={(metal.screenY + obj.screenY)/2} r={3} fill="white" opacity="0.5"/>
                    )}
                </g>
            );
        })}

        {/* Atoms & Ions */}
        {projectedObjects.map((obj) => {
            const baseSize = obj.type === 'metal' ? 80 : (obj.type === 'ligand' ? 45 : 25);
            const displaySize = baseSize * obj.scale;
            const isBack = obj.zIndex < 0;

            return (
                <g 
                    key={obj.id} 
                    transform={`translate(${obj.screenX}, ${obj.screenY})`} 
                    className="pointer-events-auto cursor-pointer"
                    style={{opacity: obj.opacity, transition: 'opacity 0.2s'}}
                    onDoubleClick={(e) => { e.stopPropagation(); setFocusedObject(obj); setAutoRotate(false); }}
                    onTouchEnd={(e) => { e.stopPropagation(); handleObjectDoubleTap(obj); }}
                >
                    {obj.type === 'counter-ion' && (
                        <line 
                            x1={0 - obj.screenX} 
                            y1={0 - obj.screenY} 
                            x2={0} 
                            y2={0} 
                            stroke={obj.color} 
                            strokeWidth="1" 
                            strokeDasharray="4,4" 
                            opacity="0.3"
                            transform={`translate(${-obj.screenX}, ${-obj.screenY})`}
                        />
                    )}

                    {obj.type === 'metal' ? (
                        <g>
                            <circle r={displaySize * 1.5} fill={obj.color} opacity="0.15" className="animate-pulse" />
                             <circle r={displaySize * 1.25} fill={obj.color} opacity="0.1" />
                            <circle r={displaySize} fill={obj.color} />
                            <circle r={displaySize} fill="url(#metal-sphere-overlay)" />
                            <circle r={displaySize * 0.4} fill="url(#core-glow)" opacity="0.4" />
                        </g>
                    ) : (
                        <>
                            <circle r={displaySize} fill={obj.color} stroke="rgba(255,255,255,0.4)" strokeWidth={isBack ? 1 : 2} />
                            <ellipse cx={-displaySize * 0.3} cy={-displaySize * 0.3} rx={displaySize * 0.35} ry={displaySize * 0.25} fill="white" opacity={0.3} transform="rotate(-45)" />
                        </>
                    )}
                    
                    <foreignObject x={-displaySize} y={-displaySize/2} width={displaySize*2} height={displaySize} style={{ overflow: 'visible' }}>
                        <div className="flex items-center justify-center w-full h-full">
                            <span className="font-mono font-bold drop-shadow-md select-none" style={{
                                    fontSize: `${displaySize * 0.45}px`,
                                    color: 'white',
                                    textShadow: `0 0 5px ${obj.color}, 0 0 15px ${obj.color}, 0 0 25px black`
                                }}>
                                {obj.label}
                            </span>
                        </div>
                    </foreignObject>
                </g>
            );
        })}
      </svg>
      
      {/* ORBITAL / BOND DETAIL OVERLAY */}
      {focusedObject && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm animate-fade-in">
              <div className="relative w-[90%] max-w-[500px] h-[400px] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                  
                  {/* Header */}
                  <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800">
                      <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{backgroundColor: focusedObject.color}}></div>
                          <h3 className="font-bold text-white text-lg">
                              {focusedObject.type === 'metal' && "Central Metal Hybridization"}
                              {focusedObject.type === 'ligand' && "Coordinate Covalent Bond"}
                              {focusedObject.type === 'counter-ion' && "Ionic Interaction"}
                          </h3>
                      </div>
                      <button onClick={() => { setFocusedObject(null); setAutoRotate(true); }} className="text-slate-400 hover:text-white transition-colors">
                          <XCircle size={24} />
                      </button>
                  </div>

                  {/* Canvas Area for Orbital Diagram */}
                  <div className="flex-1 relative bg-slate-950 flex items-center justify-center overflow-hidden">
                      <div className="absolute inset-0 opacity-20" style={{backgroundImage: 'radial-gradient(circle, #334155 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
                      
                      <svg viewBox="-200 -150 400 300" className="w-full h-full">
                          <defs>
                              <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
                                  <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                                  <feMerge>
                                      <feMergeNode in="coloredBlur"/>
                                      <feMergeNode in="SourceGraphic"/>
                                  </feMerge>
                              </filter>
                              {/* Lobe Shape for Orbitals */}
                              <path id="orbital-lobe" d="M 0 0 C 40 -20, 80 -40, 100 0 C 80 40, 40 20, 0 0" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2" />
                          </defs>

                          {/* CASE 1: LIGAND (Coordinate Bond) */}
                          {focusedObject.type === 'ligand' && (
                              <g>
                                  {/* Central Metal Side (Left) */}
                                  <g transform="translate(-80, 0)" className="text-orange-500">
                                      <text x="-10" y="40" textAnchor="middle" fill="white" fontSize="12" fontFamily="monospace">Metal (Empty Hybrid Orbital)</text>
                                      <circle r="15" fill="#f97316" />
                                      <text x="0" y="5" textAnchor="middle" fill="black" fontWeight="bold" fontSize="10">{compound.metal.symbol}</text>
                                      {/* Empty Acceptor Lobe */}
                                      <use href="#orbital-lobe" transform="rotate(0) scale(1.2)" className="text-orange-500" filter="url(#neon-glow)" />
                                  </g>

                                  {/* Ligand Side (Right) */}
                                  <g transform="translate(80, 0)" className="text-emerald-500">
                                      <text x="10" y="40" textAnchor="middle" fill="white" fontSize="12" fontFamily="monospace">Ligand (Lone Pair)</text>
                                      <circle r="12" fill={focusedObject.color} />
                                      <text x="0" y="4" textAnchor="middle" fill="black" fontWeight="bold" fontSize="8">{focusedObject.label}</text>
                                      {/* Donating Lobe */}
                                      <use href="#orbital-lobe" transform="rotate(180) scale(1.2)" className="text-emerald-500" filter="url(#neon-glow)" />
                                      
                                      {/* Electrons */}
                                      <g transform="translate(-40, 0)">
                                          <circle cx="0" cy="-6" r="3" fill="white" className="animate-pulse" />
                                          <circle cx="0" cy="6" r="3" fill="white" className="animate-pulse" />
                                      </g>
                                  </g>

                                  {/* Overlap Zone */}
                                  <circle cx="0" cy="0" r="15" fill="white" opacity="0.2" className="animate-ping" />
                                  <text x="0" y="-50" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Orbital Overlap</text>
                                  <text x="0" y="80" textAnchor="middle" fill="#94a3b8" fontSize="10">Sigma Bond (σ)</text>
                              </g>
                          )}

                          {/* CASE 2: METAL (d-Orbitals) */}
                          {focusedObject.type === 'metal' && (
                              <g>
                                  <text x="0" y="-120" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">d-Orbitals & Hybridization</text>
                                  
                                  {/* Nucleus */}
                                  <circle r="20" fill={focusedObject.color} />
                                  <text x="0" y="6" textAnchor="middle" fill="black" fontWeight="bold" fontSize="12">{focusedObject.label}</text>

                                  {/* 4 Lobes (dx2-y2 style) */}
                                  <g className="text-orange-500/50 animate-spin-slow">
                                      <use href="#orbital-lobe" transform="rotate(0)" />
                                      <use href="#orbital-lobe" transform="rotate(90)" />
                                      <use href="#orbital-lobe" transform="rotate(180)" />
                                      <use href="#orbital-lobe" transform="rotate(270)" />
                                  </g>

                                  {/* Incoming Ligand Indicators */}
                                  <g opacity="0.6">
                                      <path d="M 120 0 L 80 0" stroke="white" strokeWidth="2" strokeDasharray="4,4" markerEnd="url(#arrow)" />
                                      <path d="M -120 0 L -80 0" stroke="white" strokeWidth="2" strokeDasharray="4,4" />
                                      <path d="M 0 120 L 0 80" stroke="white" strokeWidth="2" strokeDasharray="4,4" />
                                      <path d="M 0 -120 L 0 -80" stroke="white" strokeWidth="2" strokeDasharray="4,4" />
                                      <text x="140" y="5" fill="white" fontSize="10" textAnchor="middle">L</text>
                                  </g>
                                  
                                  <text x="0" y="130" textAnchor="middle" fill="#94a3b8" fontSize="10" className="max-w-[200px]">
                                      Available empty orbitals accept electron pairs from ligands
                                  </text>
                              </g>
                          )}

                          {/* CASE 3: IONIC (Counter Ion) */}
                          {focusedObject.type === 'counter-ion' && (
                              <g>
                                  {/* Coordination Sphere */}
                                  <g transform="translate(-60, 0)">
                                      <circle r="50" fill="none" stroke="#f97316" strokeWidth="2" strokeDasharray="4,4" className="animate-spin-slow" />
                                      <circle r="40" fill="#1e293b" opacity="0.8" />
                                      <text x="0" y="5" textAnchor="middle" fill="white" fontSize="10">[Complex] {compound.metal.defaultCharge > 0 ? '+' : '-'}</text>
                                  </g>

                                  {/* Counter Ion */}
                                  <g transform="translate(60, 0)">
                                      <circle r="25" fill={focusedObject.color} />
                                      <text x="0" y="5" textAnchor="middle" fill="black" fontWeight="bold" fontSize="12">{focusedObject.label}</text>
                                      <text x="0" y="40" textAnchor="middle" fill={focusedObject.color} fontSize="10">Counter Ion</text>
                                  </g>

                                  {/* Electrostatic Force Lines */}
                                  <g className="text-white">
                                      <line x1="-10" y1="-15" x2="35" y2="-15" stroke="currentColor" strokeWidth="2" strokeDasharray="5,5" className="animate-pulse" />
                                      <line x1="-10" y1="0" x2="35" y2="0" stroke="currentColor" strokeWidth="2" strokeDasharray="5,5" opacity="0.6" className="animate-pulse delay-75" />
                                      <line x1="-10" y1="15" x2="35" y2="15" stroke="currentColor" strokeWidth="2" strokeDasharray="5,5" className="animate-pulse delay-150" />
                                  </g>

                                  <text x="0" y="-70" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Electrostatic Attraction</text>
                                  <text x="0" y="100" textAnchor="middle" fill="#94a3b8" fontSize="10">Ionic Bond (Non-directional)</text>
                              </g>
                          )}
                      </svg>
                  </div>

                  {/* Footer Description */}
                  <div className="p-4 bg-slate-800 border-t border-slate-700 text-xs text-slate-400">
                      {focusedObject.type === 'ligand' && "The ligand acts as a Lewis base, donating a pair of electrons (lone pair) to the empty hybrid orbital of the central metal ion (Lewis acid), forming a coordinate covalent bond."}
                      {focusedObject.type === 'metal' && "The central metal ion provides empty orbitals (s, p, d) which hybridize to form a set of equivalent orbitals with specific geometry to accept electron pairs."}
                      {focusedObject.type === 'counter-ion' && "The primary valency is satisfied by negative ions. These are ionizable and held by strong electrostatic forces outside the coordination sphere."}
                  </div>
              </div>
          </div>
      )}

      
      {/* Legend Footer */}
      <div className="absolute bottom-4 left-4 right-4 grid grid-cols-3 gap-2 pointer-events-none">
          <div className="flex flex-col items-center bg-slate-900/80 backdrop-blur border border-slate-700 p-2 rounded-lg">
               <div className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316] mb-1"></div>
               <span className="text-[10px] text-slate-300 uppercase font-bold">Coordination Center</span>
          </div>
          <div className="flex flex-col items-center bg-slate-900/80 backdrop-blur border border-slate-700 p-2 rounded-lg">
               <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] mb-1"></div>
               <span className="text-[10px] text-slate-300 uppercase font-bold">Ligands</span>
          </div>
          {compound.counterIons.length > 0 && (
            <div className="flex flex-col items-center bg-slate-900/80 backdrop-blur border border-slate-700 p-2 rounded-lg">
                <div className="flex gap-1 mb-1">
                    {/* Show dots for current ions */}
                    {compound.counterIons.map((c, i) => (
                        <div key={i} className="w-3 h-3 rounded-full" style={{backgroundColor: c.color, boxShadow: `0 0 8px ${c.color}`}}></div>
                    ))}
                </div>
                <span className="text-[10px] text-slate-300 uppercase font-bold">Ionic Sphere</span>
            </div>
          )}
      </div>

    </div>
  );
};

export default Visualizer;