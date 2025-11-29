import React from 'react';
import { Newspaper, Bot, Cpu } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 transition-all duration-300 bg-white/80 backdrop-blur-md border-b border-slate-200/60 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3 group cursor-default">
          <div className="bg-slate-900 p-2 rounded-xl text-white shadow-lg shadow-slate-900/20 group-hover:scale-105 transition-transform duration-300">
            <Cpu size={20} />
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none group-hover:text-blue-600 transition-colors">AI 洞察新闻精粹</h1>
            <p className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase mt-1">Intelligence Agent</p>
          </div>
        </div>
        
        <div className="hidden sm:flex items-center gap-3">
             <div className="flex items-center text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
                <Bot className="w-3.5 h-3.5 mr-2 text-indigo-500" />
                <span>Gemini 2.5 Flash</span>
             </div>
             <a href="#" className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                <Newspaper className="w-4 h-4" />
             </a>
        </div>
      </div>
    </header>
  );
};