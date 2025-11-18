import React from 'react';
import { SocialPlatform, PostStatus } from '../types';

interface FilterBarProps {
  selectedPlatform: SocialPlatform | 'All';
  selectedStatus: PostStatus | 'All';
  onPlatformChange: (platform: SocialPlatform | 'All') => void;
  onStatusChange: (status: PostStatus | 'All') => void;
}

const FilterBar: React.FC<FilterBarProps> = ({ 
  selectedPlatform, 
  selectedStatus, 
  onPlatformChange, 
  onStatusChange 
}) => {
  return (
    <div className="bg-white/50 backdrop-blur-sm border-b border-slate-200 px-6 py-2 flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-4 sticky top-[72px] z-20">
      <div className="flex items-center">
         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-slate-400 mr-2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
        </svg>
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Filtri:</span>
      </div>
      
      <div className="flex flex-wrap gap-2 items-center">
        <select 
          value={selectedPlatform}
          onChange={(e) => onPlatformChange(e.target.value as SocialPlatform | 'All')}
          className="block w-full md:w-auto rounded-md border-0 py-1 pl-3 pr-8 text-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-indigo-600 bg-white text-slate-700 font-medium shadow-sm cursor-pointer hover:bg-slate-50"
        >
          <option value="All">Tutte le Piattaforme</option>
          {Object.values(SocialPlatform).map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select 
          value={selectedStatus}
          onChange={(e) => onStatusChange(e.target.value as PostStatus | 'All')}
          className="block w-full md:w-auto rounded-md border-0 py-1 pl-3 pr-8 text-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-indigo-600 bg-white text-slate-700 font-medium shadow-sm cursor-pointer hover:bg-slate-50"
        >
          <option value="All">Tutti gli Stati</option>
          {Object.values(PostStatus).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      
      {(selectedPlatform !== 'All' || selectedStatus !== 'All') && (
        <button 
          onClick={() => { onPlatformChange('All'); onStatusChange('All'); }}
          className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold ml-auto transition-colors bg-indigo-50 px-2 py-1 rounded"
        >
          Cancella filtri
        </button>
      )}
    </div>
  );
};

export default FilterBar;