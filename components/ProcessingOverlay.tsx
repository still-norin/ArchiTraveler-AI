
import React from 'react';
import { AppState } from '../types';

interface ProcessingOverlayProps {
  state: AppState;
  image?: string;
}

const ProcessingOverlay: React.FC<ProcessingOverlayProps> = ({ state, image }) => {
  const getLabel = () => {
    switch (state) {
      case AppState.IDENTIFYING: return "Identifying Landmark...";
      case AppState.RESEARCHING: return "Researching History...";
      case AppState.NARRATING: return "Generating Audio Guide...";
      default: return "Processing...";
    }
  };

  const getIcon = () => {
    switch (state) {
      case AppState.IDENTIFYING: return "fa-magnifying-glass-location";
      case AppState.RESEARCHING: return "fa-book-open-reader";
      case AppState.NARRATING: return "fa-waveform-lines";
      default: return "fa-spinner";
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-6">
      {image && (
        <div className="relative w-full max-w-sm aspect-video rounded-2xl overflow-hidden shadow-2xl border border-white/10">
          <img src={`data:image/jpeg;base64,${image}`} className="w-full h-full object-cover opacity-50 grayscale" alt="Preview" />
          <div className="absolute inset-0 animate-scan"></div>
        </div>
      )}
      
      <div className="flex flex-col items-center animate-pulse">
        <div className="w-16 h-16 rounded-full bg-sky-500/20 flex items-center justify-center mb-4 border border-sky-500/40">
           <i className={`fa-solid ${getIcon()} text-2xl text-sky-400`}></i>
        </div>
        <h3 className="text-xl font-bold font-outfit text-white">{getLabel()}</h3>
        <p className="text-slate-400 text-sm mt-2">Connecting to ArchiTraveler AI Cloud...</p>
      </div>
    </div>
  );
};

export default ProcessingOverlay;
