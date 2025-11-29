import React from 'react';
import { RefreshCw, Calendar, Sparkles, Search } from 'lucide-react';
import { LoadingState } from '../types';

interface ControlPanelProps {
  onGenerate: () => void;
  loadingState: LoadingState;
  selectedDate: string;
  onDateChange: (date: string) => void;
  customKeywords: string;
  onKeywordsChange: (keywords: string) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ 
  onGenerate, 
  loadingState, 
  selectedDate, 
  onDateChange,
  customKeywords,
  onKeywordsChange
}) => {
  const isGenerating = loadingState.status === 'generating';
  
  // Get today's date string in local time for the max attribute
  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const today = getTodayString();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6 mb-8 transition-all hover:shadow-lg hover:shadow-slate-200/50">
      <div className="flex flex-col lg:flex-row items-end lg:items-center justify-between gap-6">
        
        {/* Date Picker */}
        <div className="w-full lg:w-auto flex-shrink-0 group">
          <label htmlFor="report-date" className="flex items-center gap-2 text-xs text-slate-500 uppercase font-bold tracking-wide mb-2">
            <Calendar className="w-3.5 h-3.5 text-blue-500" />
            选择日期
          </label>
          <div className="relative">
             <input 
              type="date" 
              id="report-date"
              value={selectedDate}
              max={today}
              onChange={(e) => onDateChange(e.target.value)}
              className="block w-full lg:w-48 bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 p-3 outline-none font-semibold transition-all hover:bg-slate-100"
            />
          </div>
        </div>

        {/* Custom Keywords Input */}
        <div className="w-full lg:flex-1 group">
            <label htmlFor="keywords" className="flex items-center gap-2 text-xs text-slate-500 uppercase font-bold tracking-wide mb-2">
                <Search className="w-3.5 h-3.5 text-blue-500" />
                定制关注关键词 (可选)
            </label>
            <div className="relative">
                <input 
                    type="text" 
                    id="keywords"
                    value={customKeywords}
                    onChange={(e) => onKeywordsChange(e.target.value)}
                    placeholder="例如: 医疗AI, Sora, 具身智能..."
                    className="block w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 p-3 outline-none font-medium placeholder-slate-400 transition-all hover:bg-slate-100"
                />
            </div>
        </div>

        {/* Generate Button */}
        <div className="w-full lg:w-auto flex-shrink-0">
          <button
            onClick={onGenerate}
            disabled={isGenerating}
            className={`
              relative overflow-hidden w-full lg:w-auto px-8 py-3.5 rounded-xl font-bold text-white transition-all transform active:scale-[0.98]
              ${isGenerating 
                ? 'bg-slate-300 cursor-not-allowed text-slate-500' 
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30'}
            `}
          >
            <span className="flex items-center justify-center gap-2">
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>正在深度分析...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>生成简报</span>
                </>
              )}
            </span>
          </button>
        </div>
      </div>
      
      {loadingState.status === 'generating' && (
        <div className="mt-8 animate-fade-in">
            <div className="flex justify-between text-xs text-slate-400 font-medium mb-2">
                <span>正在连接知识库...</span>
                <span>分析中</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mb-3 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-1.5 rounded-full animate-indeterminate-progress"></div>
            </div>
            <p className="text-sm text-center text-slate-500 italic">
                {customKeywords 
                  ? `正在定向检索关于 "${customKeywords}" 的最新进展...` 
                  : `正在检索 ${selectedDate} 的全网信源 • 抓取微信公众号观点 • 通俗化解读中...`}
            </p>
        </div>
      )}
      
      {loadingState.status === 'error' && (
        <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-sm animate-fade-in flex items-start gap-3">
            <div className="mt-0.5 bg-red-100 p-1 rounded-md">
                 <RefreshCw className="w-4 h-4" />
            </div>
            <div>
                 <strong className="block font-semibold">生成失败</strong> 
                 {loadingState.message || "请检查网络连接或稍后重试。"}
            </div>
        </div>
      )}
      
      <style>{`
        @keyframes indeterminate-progress {
          0% { width: 30%; margin-left: -30%; }
          50% { width: 50%; margin-left: 25%; }
          100% { width: 30%; margin-left: 100%; }
        }
        .animate-indeterminate-progress {
          animation: indeterminate-progress 2s infinite linear;
        }
      `}</style>
    </div>
  );
};