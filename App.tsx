import React, { useState } from 'react';
import { BirefringenceScene } from './components/BirefringenceScene';
import { SimulationState } from './types';
import { Settings2, Eye, Info } from 'lucide-react';

export default function App() {
  const [config, setConfig] = useState<SimulationState>({
    incidentTheta: 30, // degrees
    incidentPhi: 45,   // degrees
    axisTheta: 45,     // degrees
    axisPhi: 0,        // degrees
    no: 1.5,
    ne: 1.8,
    showHuygens: false,
    showPrincipalPlanes: false,
  });

  const handleChange = (key: keyof SimulationState, value: number | boolean) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="relative w-full h-screen flex flex-col md:flex-row bg-white overflow-hidden text-gray-800 font-sans">
      
      {/* 3D Canvas Area */}
      <div className="flex-1 relative h-[60vh] md:h-full order-1 md:order-2 z-0">
        <BirefringenceScene config={config} />
        
        {/* Overlay Title */}
        <div className="absolute top-4 left-4 pointer-events-none z-10 bg-white/80 p-4 rounded-lg shadow backdrop-blur-sm">
            <h1 className="text-xl font-bold text-gray-900">单轴晶体双折射交互演示</h1>
            <p className="text-sm text-gray-600 mt-1">Interactive Birefringence Visualization</p>
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 right-4 pointer-events-none z-10 bg-white/90 p-3 rounded-lg shadow border border-gray-200 text-xs">
            <div className="flex items-center gap-2 mb-1">
                <span className="w-3 h-3 bg-yellow-400 rounded-full inline-block"></span>
                <span>入射光 (Incident)</span>
            </div>
            <div className="flex items-center gap-2 mb-1">
                <span className="w-3 h-3 bg-red-500 rounded-full inline-block"></span>
                <span>o光 (Ordinary)</span>
            </div>
            <div className="flex items-center gap-2 mb-1">
                <span className="w-3 h-3 bg-green-500 rounded-full inline-block"></span>
                <span>e光 (Extraordinary)</span>
            </div>
             <div className="flex items-center gap-2">
                <span className="w-6 h-0 border-t border-dashed border-black inline-block"></span>
                <span>光轴 (Optic Axis)</span>
            </div>
        </div>
      </div>

      {/* Control Panel */}
      <div className="w-full md:w-80 h-[40vh] md:h-full overflow-y-auto bg-gray-50 border-r border-gray-200 p-5 shadow-xl order-2 md:order-1 z-20 flex flex-col gap-6">
        <div className="flex items-center gap-2 text-gray-700 border-b pb-2">
            <Settings2 className="w-5 h-5" />
            <h2 className="font-semibold text-lg">参数控制 (Parameters)</h2>
        </div>

        {/* Refractive Indices */}
        <div className="space-y-4">
            <h3 className="font-medium text-sm text-gray-500 uppercase tracking-wider">折射率 (Refractive Indices)</h3>
            <div className="space-y-1">
                <div className="flex justify-between text-sm">
                    <label>o光折射率 ($n_o$)</label>
                    <span>{config.no.toFixed(2)}</span>
                </div>
                <input 
                    type="range" min="1.0" max="3.0" step="0.01"
                    value={config.no} 
                    onChange={(e) => handleChange('no', parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
            </div>
            <div className="space-y-1">
                <div className="flex justify-between text-sm">
                    <label>e光折射率 ($n_e$)</label>
                    <span>{config.ne.toFixed(2)}</span>
                </div>
                <input 
                    type="range" min="1.0" max="3.0" step="0.01"
                    value={config.ne} 
                    onChange={(e) => handleChange('ne', parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
            </div>
            <div className="text-xs text-gray-500 italic mt-1">
                {config.ne > config.no ? '正晶体 (Positive, ne > no)' : config.ne < config.no ? '负晶体 (Negative, ne < no)' : '各向同性 (Isotropic)'}
            </div>
        </div>

        {/* Incident Light Controls */}
        <div className="space-y-4">
            <h3 className="font-medium text-sm text-gray-500 uppercase tracking-wider">入射光方向 (Incident Light)</h3>
            <div className="space-y-1">
                <div className="flex justify-between text-sm">
                    <label>入射角 ($\theta$)</label>
                    <span>{config.incidentTheta}°</span>
                </div>
                <input 
                    type="range" min="0" max="89" step="1"
                    value={config.incidentTheta} 
                    onChange={(e) => handleChange('incidentTheta', parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                />
            </div>
            <div className="space-y-1">
                <div className="flex justify-between text-sm">
                    <label>方位角 ($\phi$)</label>
                    <span>{config.incidentPhi}°</span>
                </div>
                <input 
                    type="range" min="0" max="360" step="1"
                    value={config.incidentPhi} 
                    onChange={(e) => handleChange('incidentPhi', parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                />
            </div>
        </div>

        {/* Optic Axis Controls */}
        <div className="space-y-4">
            <h3 className="font-medium text-sm text-gray-500 uppercase tracking-wider">光轴方向 (Optic Axis)</h3>
            <div className="space-y-1">
                <div className="flex justify-between text-sm">
                    <label>极角 {'($\\theta_{axis}$)'}</label>
                    <span>{config.axisTheta}°</span>
                </div>
                <input 
                    type="range" min="0" max="180" step="1"
                    value={config.axisTheta} 
                    onChange={(e) => handleChange('axisTheta', parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-600"
                />
            </div>
             <div className="space-y-1">
                <div className="flex justify-between text-sm">
                    <label>方位角 {'($\\phi_{axis}$)'}</label>
                    <span>{config.axisPhi}°</span>
                </div>
                <input 
                    type="range" min="0" max="360" step="1"
                    value={config.axisPhi} 
                    onChange={(e) => handleChange('axisPhi', parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-600"
                />
            </div>
        </div>

        {/* Toggles */}
        <div className="space-y-4 pt-2 border-t border-gray-200">
             <h3 className="font-medium text-sm text-gray-500 uppercase tracking-wider">可视化选项 (Visualization)</h3>
            <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-gray-100 rounded transition-colors">
                <div className="flex items-center gap-2">
                    <Eye className={`w-4 h-4 ${config.showHuygens ? 'text-blue-600' : 'text-gray-400'}`} />
                    <span className="text-sm font-medium">惠更斯波面 (Huygens Surfaces)</span>
                </div>
                <input 
                    type="checkbox" 
                    checked={config.showHuygens}
                    onChange={(e) => handleChange('showHuygens', e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                />
            </label>
            
            <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-gray-100 rounded transition-colors">
                <div className="flex items-center gap-2">
                    <Eye className={`w-4 h-4 ${config.showPrincipalPlanes ? 'text-blue-600' : 'text-gray-400'}`} />
                    <span className="text-sm font-medium">显示主平面 (Principal Planes)</span>
                </div>
                <input 
                    type="checkbox" 
                    checked={config.showPrincipalPlanes}
                    onChange={(e) => handleChange('showPrincipalPlanes', e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                />
            </label>
        </div>
        
        <div className="mt-auto pt-4 text-xs text-gray-400 flex items-start gap-1">
            <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
            <p>
                E-ray calculation uses phase matching method. The wave surface scale assumes relative phase velocity. 
            </p>
        </div>

      </div>
    </div>
  );
}