
import React, { useState, useEffect } from 'react';
import { AppState, LandmarkInfo, HistoryItem } from './types';
import { identifyLandmark, researchLandmark, generateNarration } from './services/geminiService';
import CameraView from './components/CameraView';
import ProcessingOverlay from './components/ProcessingOverlay';
import ResultView from './components/ResultView';
import HistoryView from './components/HistoryView';

const STORAGE_KEY = 'architraveler_history_v1';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [activeTab, setActiveTab] = useState<'home' | 'history'>('home');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [landmarkData, setLandmarkData] = useState<LandmarkInfo | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const handleCapture = async (base64: string) => {
    setCapturedImage(base64);
    setState(AppState.IDENTIFYING);
    setErrorMsg(null);
    setActiveTab('home');

    try {
      // Step 1: Identification
      const name = await identifyLandmark(base64);
      if (name.toLowerCase().includes("unknown")) {
         throw new Error("Could not identify this landmark. Please try again with a clearer shot.");
      }

      // Step 2: Research
      setState(AppState.RESEARCHING);
      const research = await researchLandmark(name);

      // Step 3: Narration
      setState(AppState.NARRATING);
      const audioBase64 = await generateNarration(research.history);

      const newData: LandmarkInfo = {
        name,
        history: research.history,
        sources: research.sources,
        audioBase64,
        mapUrl: research.mapUrl
      };

      setLandmarkData(newData);
      
      // Save to history
      const newHistoryItem: HistoryItem = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        data: newData,
        image: base64
      };
      setHistory(prev => [newHistoryItem, ...prev]);
      
      setState(AppState.RESULT);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong. Please try again.");
      setState(AppState.ERROR);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        handleCapture(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetApp = () => {
    setState(AppState.IDLE);
    setCapturedImage(null);
    setLandmarkData(null);
    setErrorMsg(null);
    setActiveTab('home');
  };

  const selectHistoryItem = (item: HistoryItem) => {
    setCapturedImage(item.image);
    setLandmarkData(item.data);
    setState(AppState.RESULT);
    setActiveTab('home');
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const isProcessing = state === AppState.IDENTIFYING || state === AppState.RESEARCHING || state === AppState.NARRATING;

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto px-4 py-8 overflow-x-hidden">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3 cursor-pointer" onClick={resetApp}>
          <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center shadow-lg shadow-sky-500/20">
            <i className="fa-solid fa-archway text-white"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold font-outfit leading-tight">ArchiTraveler</h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">AI Heritage Guide</p>
          </div>
        </div>
        <button className="text-slate-400 hover:text-white transition-colors">
          <i className="fa-solid fa-circle-question text-xl"></i>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-0">
        {activeTab === 'history' ? (
          <HistoryView 
            history={history} 
            onSelectItem={selectHistoryItem} 
            onDeleteItem={deleteHistoryItem} 
          />
        ) : (
          <>
            {state === AppState.IDLE && (
              <div className="flex-1 flex flex-col justify-center space-y-8 animate-in fade-in duration-500">
                <div className="text-center space-y-4">
                  <h2 className="text-4xl font-extrabold font-outfit leading-tight text-white">
                    Discover the story <br/> 
                    <span className="text-sky-400">behind the stone.</span>
                  </h2>
                  <p className="text-slate-400 max-w-[280px] mx-auto text-sm">
                    Snap a photo of any landmark to unlock its history and narrated tour.
                  </p>
                </div>

                <div className="space-y-4">
                  <button 
                    onClick={() => setState(AppState.CAPTURING)}
                    className="w-full py-5 rounded-3xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-lg shadow-2xl shadow-sky-500/20 flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
                  >
                    <i className="fa-solid fa-camera"></i> Scan Landmark
                  </button>

                  <label className="w-full py-4 rounded-3xl glass-card flex items-center justify-center gap-3 cursor-pointer text-slate-300 font-bold hover:bg-slate-800/50 transition-all border-dashed border-2 border-slate-700">
                    <i className="fa-solid fa-cloud-arrow-up"></i> Upload Photo
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>

                <div className="pt-8 flex justify-center gap-12 opacity-50 grayscale">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 rounded-full border border-slate-600 flex items-center justify-center text-[10px]">1</div>
                    <span className="text-[10px] font-bold">SNAP</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 rounded-full border border-slate-600 flex items-center justify-center text-[10px]">2</div>
                    <span className="text-[10px] font-bold">IDENTIFY</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 rounded-full border border-slate-600 flex items-center justify-center text-[10px]">3</div>
                    <span className="text-[10px] font-bold">EXPLORE</span>
                  </div>
                </div>
              </div>
            )}

            {state === AppState.CAPTURING && (
              <div className="animate-in zoom-in-95 duration-300">
                <CameraView onCapture={handleCapture} onCancel={() => setState(AppState.IDLE)} />
              </div>
            )}

            {isProcessing && (
              <ProcessingOverlay state={state} image={capturedImage || undefined} />
            )}

            {state === AppState.RESULT && landmarkData && (
              <div className="overflow-y-auto pb-20 no-scrollbar">
                <ResultView data={landmarkData} image={capturedImage!} onReset={resetApp} />
              </div>
            )}

            {state === AppState.ERROR && (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 glass-card rounded-3xl animate-in shake-1 border-red-500/20">
                <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mb-4">
                  <i className="fa-solid fa-circle-exclamation text-2xl text-red-400"></i>
                </div>
                <h3 className="text-xl font-bold mb-2">Identification Failed</h3>
                <p className="text-slate-400 text-sm mb-6">{errorMsg}</p>
                <button 
                  onClick={resetApp}
                  className="px-8 py-3 bg-slate-800 rounded-2xl font-bold text-white hover:bg-slate-700 transition-all"
                >
                  Try Again
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer Nav */}
      <footer className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-900/80 backdrop-blur-xl pt-4 pb-6 border-t border-slate-800 flex justify-around px-6 z-50">
        <button 
          onClick={() => { setActiveTab('home'); setState(AppState.IDLE); }}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' && state === AppState.IDLE ? 'text-sky-400' : 'text-slate-500'}`}
        >
          <i className="fa-solid fa-house"></i>
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'history' ? 'text-sky-400' : 'text-slate-500'}`}
        >
          <i className="fa-solid fa-clock-rotate-left"></i>
          <span className="text-[10px] font-bold">History</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-600 cursor-not-allowed">
          <i className="fa-solid fa-map-location-dot"></i>
          <span className="text-[10px] font-bold">Explore</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-600 cursor-not-allowed">
          <i className="fa-solid fa-user"></i>
          <span className="text-[10px] font-bold">Profile</span>
        </button>
      </footer>
    </div>
  );
};

export default App;
