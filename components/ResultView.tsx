
import React, { useState, useEffect, useRef } from 'react';
import { LandmarkInfo } from '../types';
import { decodeBase64, decodeAudioData } from '../utils/audioUtils';

interface ResultViewProps {
  data: LandmarkInfo;
  image: string;
  onReset: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ data, image, onReset }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  const togglePlayback = async () => {
    if (!data.audioBase64) return;

    if (isPlaying) {
      sourceNodeRef.current?.stop();
      setIsPlaying(false);
      return;
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }

    const bytes = decodeBase64(data.audioBase64);
    const buffer = await decodeAudioData(bytes, audioContextRef.current, 24000, 1);
    
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    source.onended = () => setIsPlaying(false);
    
    source.start();
    sourceNodeRef.current = source;
    setIsPlaying(true);
  };

  // Construct a safe search query for the embed map
  const encodedLandmark = encodeURIComponent(data.name);
  const embedUrl = `https://www.google.com/maps/embed/v1/place?key=${process.env.API_KEY}&q=${encodedLandmark}`;
  // Note: Since we might not have a Maps Embed API key enabled on the standard project key, 
  // we'll use the search view which is generally available for simple queries.
  const fallbackEmbedUrl = `https://maps.google.com/maps?q=${encodedLandmark}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="relative w-full rounded-3xl overflow-hidden shadow-2xl group border-4 border-slate-800">
        <img src={`data:image/jpeg;base64,${image}`} className="w-full h-full object-cover aspect-video" alt={data.name} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60"></div>
        <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-bold font-outfit text-white drop-shadow-lg">{data.name}</h2>
            <div className="flex items-center gap-2 text-sky-400 font-semibold mt-1">
              <i className="fa-solid fa-location-dot"></i>
              <span className="text-sm">Landmark Identified</span>
            </div>
          </div>
          <button 
            onClick={togglePlayback}
            className="w-14 h-14 rounded-full bg-sky-500 text-white shadow-xl hover:bg-sky-400 transition-colors flex items-center justify-center ring-4 ring-sky-500/20 active:scale-95"
          >
            <i className={`fa-solid ${isPlaying ? 'fa-pause' : 'fa-play'} text-xl`}></i>
          </button>
        </div>
      </div>

      {/* Map View Section */}
      <div className="glass-card rounded-3xl p-1 overflow-hidden">
        <div className="h-48 w-full rounded-2xl overflow-hidden relative group">
          <iframe
            title="Landmark Location"
            width="100%"
            height="100%"
            frameBorder="0"
            style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%)' }}
            src={fallbackEmbedUrl}
            allowFullScreen
          ></iframe>
          {data.mapUrl && (
            <a 
              href={data.mapUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="absolute bottom-3 right-3 px-4 py-2 bg-slate-900/90 backdrop-blur text-white text-[10px] font-bold rounded-xl flex items-center gap-2 border border-white/10 hover:bg-sky-500 transition-colors"
            >
              <i className="fa-solid fa-diamond-turn-right"></i>
              Open in Maps
            </a>
          )}
        </div>
      </div>

      <div className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <i className="fa-solid fa-feather-pointed text-emerald-400"></i>
          </div>
          <h4 className="font-bold text-slate-200">Historical Context</h4>
        </div>
        <p className="text-slate-300 leading-relaxed text-sm">
          {data.history}
        </p>
      </div>

      {data.sources.length > 0 && (
        <div className="glass-card rounded-3xl p-6">
          <h4 className="font-bold text-slate-200 mb-4 flex items-center gap-2">
            <i className="fa-brands fa-google text-slate-400"></i> Verified Sources
          </h4>
          <div className="flex flex-wrap gap-2">
            {data.sources.map((source, idx) => (
              <a 
                key={idx} 
                href={source.uri} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 bg-slate-800/50 hover:bg-slate-700/50 rounded-xl text-xs text-sky-400 transition-all border border-slate-700/50"
              >
                <i className="fa-solid fa-link text-[10px]"></i>
                <span className="truncate max-w-[120px]">{source.title}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      <button 
        onClick={onReset}
        className="w-full py-4 rounded-2xl bg-slate-800 text-slate-300 font-bold hover:bg-slate-700 transition-all flex items-center justify-center gap-2"
      >
        <i className="fa-solid fa-camera-rotate"></i> Scan Another Landmark
      </button>
    </div>
  );
};

export default ResultView;
