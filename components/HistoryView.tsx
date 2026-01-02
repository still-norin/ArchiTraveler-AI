
import React from 'react';
import { HistoryItem } from '../types';

interface HistoryViewProps {
  history: HistoryItem[];
  onSelectItem: (item: HistoryItem) => void;
  onDeleteItem: (id: string) => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ history, onSelectItem, onDeleteItem }) => {
  if (history.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4 animate-in fade-in duration-500">
        <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center text-slate-600">
          <i className="fa-solid fa-clock-rotate-left text-3xl"></i>
        </div>
        <div>
          <h3 className="text-xl font-bold text-white font-outfit">Your history is empty</h3>
          <p className="text-slate-400 text-sm mt-2">Landmarks you identify will appear here for you to revisit anytime.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto pb-20 animate-in fade-in slide-in-from-right-4 duration-500">
      <h3 className="text-lg font-bold text-slate-300 mb-6 px-2 flex items-center gap-2">
        <i className="fa-solid fa-timeline text-sky-500"></i>
        Travel Timeline
      </h3>
      <div className="grid grid-cols-1 gap-4">
        {history.sort((a, b) => b.timestamp - a.timestamp).map((item) => (
          <div 
            key={item.id}
            className="glass-card rounded-2xl overflow-hidden flex items-stretch group relative cursor-pointer active:scale-[0.98] transition-all"
            onClick={() => onSelectItem(item)}
          >
            <div className="w-24 shrink-0 relative">
              <img 
                src={`data:image/jpeg;base64,${item.image}`} 
                className="w-full h-full object-cover" 
                alt={item.data.name} 
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-slate-900/50"></div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-center">
              <h4 className="font-bold text-white font-outfit line-clamp-1">{item.data.name}</h4>
              <p className="text-[10px] text-slate-500 uppercase font-bold mt-1 tracking-wider">
                {new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDeleteItem(item.id);
              }}
              className="px-4 text-slate-600 hover:text-red-400 transition-colors"
            >
              <i className="fa-solid fa-trash-can text-sm"></i>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryView;
