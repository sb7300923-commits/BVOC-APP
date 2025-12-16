import React from 'react';
import { Loader2, Image as ImageIcon } from 'lucide-react';

interface VisualizerProps {
  imageData: string | null;
  isLoading: boolean;
  altText: string;
}

const Visualizer: React.FC<VisualizerProps> = ({ imageData, isLoading, altText }) => {
  return (
    <div className="relative w-full aspect-video bg-slate-900 rounded-lg overflow-hidden shadow-inner border border-slate-700 flex items-center justify-center">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center text-slate-400 space-y-3">
          <Loader2 className="w-10 h-10 animate-spin text-teal-500" />
          <p className="text-sm font-medium animate-pulse">Rendering Simulation Environment...</p>
          <p className="text-xs opacity-70 max-w-xs text-center">{altText.substring(0, 100)}...</p>
        </div>
      ) : imageData ? (
        <img 
          src={imageData} 
          alt="Practical Simulation" 
          className="w-full h-full object-cover transition-opacity duration-500 opacity-100"
        />
      ) : (
        <div className="flex flex-col items-center text-slate-500">
          <ImageIcon className="w-12 h-12 mb-2" />
          <p>No visualization available</p>
        </div>
      )}
      
      {/* Overlay Badge */}
      <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded border border-white/10">
        AI Simulation
      </div>
    </div>
  );
};

export default Visualizer;
