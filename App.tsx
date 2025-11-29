import React, { useState, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { ControlPanel } from './components/ControlPanel';
import { MarkdownRenderer } from './components/MarkdownRenderer';
import { SourceList } from './components/SourceList';
import { generateDailyReportStream } from './services/geminiService';
import { NewsReport, LoadingState, GroundingChunk } from './types';

const App: React.FC = () => {
  const [report, setReport] = useState<NewsReport | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>({ status: 'idle' });
  const [customKeywords, setCustomKeywords] = useState<string>('');
  
  // Get today's date string in local time (YYYY-MM-DD) to avoid UTC issues
  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());

  const handleGenerate = useCallback(async () => {
    setLoadingState({ status: 'generating' });
    setReport({ date: selectedDate, content: '' }); // Initialize empty report
    
    try {
      const streamResponse = await generateDailyReportStream(selectedDate, customKeywords);
      
      let accumulatedText = '';
      let finalGroundingChunks: GroundingChunk[] | undefined = undefined;

      for await (const chunk of streamResponse) {
        // Aggregate text
        const text = chunk.text;
        if (text) {
          accumulatedText += text;
          setReport(prev => prev ? { ...prev, content: accumulatedText } : { date: selectedDate, content: accumulatedText });
        }
        
        // Aggregate grounding metadata if available in the chunk
        // Note: Grounding metadata usually comes at the end or with specific chunks
        if (chunk.candidates?.[0]?.groundingMetadata?.groundingChunks) {
             finalGroundingChunks = chunk.candidates[0].groundingMetadata.groundingChunks;
        }
      }

      // Final update with grounding data
      setReport(prev => prev ? { ...prev, content: accumulatedText, groundingMetadata: { groundingChunks: finalGroundingChunks } } : null);
      setLoadingState({ status: 'complete' });

    } catch (error) {
      setLoadingState({ 
        status: 'error', 
        message: error instanceof Error ? error.message : "发生意外错误。" 
      });
    }
  }, [selectedDate, customKeywords]);

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900">
      <Header />
      
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 relative z-10">
        <ControlPanel 
          onGenerate={handleGenerate} 
          loadingState={loadingState}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          customKeywords={customKeywords}
          onKeywordsChange={setCustomKeywords}
        />

        {report && (
          <div className="animate-fade-in-up transition-all duration-700 ease-out">
            {/* We no longer need the big header here because the "Banner" in MarkdownRenderer takes over that role visually */}
            
            {/* Report Content */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl shadow-slate-200/50 border border-white/50 overflow-hidden">
               <MarkdownRenderer content={report.content} date={selectedDate} keywords={customKeywords} />
               
               {/* Grounding Sources */}
               {report.groundingMetadata?.groundingChunks && (
                 <div className="px-8 pb-12 bg-white/50">
                    <SourceList groundingChunks={report.groundingMetadata.groundingChunks} />
                 </div>
               )}
            </div>
          </div>
        )}
        
        {loadingState.status === 'idle' && (
          <div className="text-center py-24 text-slate-400 bg-white/60 backdrop-blur-sm rounded-3xl border border-dashed border-slate-300/60 shadow-inner">
            <div className="bg-white w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-500 shadow-xl shadow-blue-500/10 border border-blue-50 transform rotate-3 transition-transform hover:rotate-6">
                 <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
            </div>
            <h3 className="text-2xl font-bold text-slate-700 tracking-tight">准备就绪</h3>
            <p className="text-base mt-3 max-w-lg mx-auto text-slate-500">AI Insight Agent 正在待命。请选择日期并点击“生成简报”以获取全球 AI 趋势深度分析。</p>
          </div>
        )}
      </main>
      
      <footer className="border-t border-slate-200/60 mt-20 py-12 bg-white/80 backdrop-blur text-center relative z-10">
          <div className="max-w-5xl mx-auto px-4">
            <p className="mb-3 font-medium text-slate-800 tracking-wide text-sm">&copy; {new Date().getFullYear()} copyright by anting&mengping</p>
            <div className="flex justify-center items-center gap-2 text-xs text-slate-400 font-medium uppercase tracking-widest">
                <span>Powered by Gemini 2.5 Flash</span>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span>AI Insight Agent</span>
            </div>
          </div>
      </footer>
    </div>
  );
};

export default App;