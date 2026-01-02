
import React, { useRef, useState, useEffect } from 'react';

interface CameraViewProps {
  onCapture: (base64: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' },
          audio: false 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasPermission(true);
      } catch (err) {
        console.error("Error accessing camera:", err);
        setHasPermission(false);
      }
    }
    startCamera();
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      const base64 = dataUrl.split(',')[1];
      onCapture(base64);
    }
  };

  if (hasPermission === false) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-slate-900 rounded-2xl p-6 text-center">
        <i className="fa-solid fa-camera-slash text-4xl text-slate-500 mb-4"></i>
        <p className="text-slate-300">Camera access was denied. Please check your browser settings.</p>
        <button onClick={onCancel} className="mt-4 px-6 py-2 bg-slate-700 rounded-full text-sm font-bold">Go Back</button>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-[3/4] overflow-hidden rounded-3xl bg-black group border-2 border-slate-700">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 pointer-events-none border-[2px] border-white/20 m-8 rounded-xl flex items-center justify-center">
         <div className="w-12 h-12 border-t-2 border-l-2 border-white/50 absolute top-0 left-0"></div>
         <div className="w-12 h-12 border-t-2 border-r-2 border-white/50 absolute top-0 right-0"></div>
         <div className="w-12 h-12 border-b-2 border-l-2 border-white/50 absolute bottom-0 left-0"></div>
         <div className="w-12 h-12 border-b-2 border-r-2 border-white/50 absolute bottom-0 right-0"></div>
      </div>
      
      <div className="absolute bottom-6 inset-x-0 flex justify-center items-center gap-8">
        <button 
          onClick={onCancel}
          className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>
        <button 
          onClick={takePhoto}
          className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-xl ring-4 ring-white/20 active:scale-90 transition-transform"
        >
          <div className="w-12 h-12 rounded-full border-2 border-slate-900"></div>
        </button>
        <div className="w-12"></div>
      </div>
    </div>
  );
};

export default CameraView;
