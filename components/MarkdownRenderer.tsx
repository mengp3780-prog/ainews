import React, { useMemo } from 'react';
import { Sparkles, Zap, ExternalLink } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  date?: string;
  keywords?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, date, keywords }) => {
  
  const { bannerContent, bodyContent } = useMemo(() => {
    // The prompt instructs the model to separate the "Part 0" banner from the rest with "---"
    const splitIndex = content.indexOf('---');
    
    if (splitIndex !== -1) {
      return {
        bannerContent: content.slice(0, splitIndex),
        bodyContent: content.slice(splitIndex + 3) // Skip the separator "---"
      };
    }
    
    // If no separator found (e.g. at start of stream), check if we are receiving the banner
    if (content.trim().startsWith('## 🚀')) {
        return { bannerContent: content, bodyContent: '' };
    }

    // Default fallback
    return { bannerContent: '', bodyContent: content };
  }, [content]);

  // Simple regex-based inline parser for **bold** and [link](url)
  const parseInline = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|\[.*?\]\(.*?\))/g);
    
    return parts.map((part, index) => {
      // Bold
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-bold text-inherit">{part.slice(2, -2)}</strong>;
      }
      // Link
      if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
        const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (match) {
           return (
            <a 
              key={index} 
              href={match[2]} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-blue-500 hover:text-blue-400 hover:underline inline-flex items-center gap-0.5 break-words"
              onClick={(e) => e.stopPropagation()}
            >
              {match[1]} <ExternalLink size={10} className="inline opacity-60" />
            </a>
           );
        }
      }
      return part;
    });
  };

  const renderLines = (text: string, isBanner: boolean) => {
    if (!text) return null;
    
    const lines = text.split('\n');
    return lines.map((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={index} className="h-2" />;

      // H2
      if (trimmed.startsWith('## ')) {
        return (
          <h2 key={index} className={`text-2xl font-bold mt-8 mb-4 ${isBanner ? 'text-white' : 'text-slate-900 border-l-4 border-blue-500 pl-4'}`}>
            {parseInline(trimmed.replace('## ', ''))}
          </h2>
        );
      }
      // H3
      if (trimmed.startsWith('### ')) {
        return (
          <h3 key={index} className={`text-lg font-bold mt-6 mb-3 ${isBanner ? 'text-blue-200' : 'text-slate-800'}`}>
            {parseInline(trimmed.replace('### ', ''))}
          </h3>
        );
      }
      
      // List Item (Bullet)
      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        return (
          <div key={index} className={`flex gap-3 mb-2 ${isBanner ? 'text-slate-200' : 'text-slate-700'}`}>
            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-current flex-shrink-0 opacity-60" />
            <div className="leading-relaxed">{parseInline(trimmed.replace(/^[\*\-] /, ''))}</div>
          </div>
        );
      }

      // Ordered List
      const orderedMatch = trimmed.match(/^(\d+)\.\s(.+)/);
      if (orderedMatch) {
        return (
          <div key={index} className={`flex gap-3 mb-2 ${isBanner ? 'text-slate-200' : 'text-slate-700'}`}>
             <span className="font-bold opacity-80 min-w-[1.5em]">{orderedMatch[1]}.</span>
             <div className="leading-relaxed">{parseInline(orderedMatch[2])}</div>
          </div>
        );
      }
      
      // Indented lines (sub-bullets)
      if (line.match(/^\s+[\*\-]/)) {
          return (
            <div key={index} className={`flex gap-3 mb-1 ml-6 ${isBanner ? 'text-slate-400 text-sm' : 'text-slate-600 text-sm'}`}>
                <span className="mt-2 w-1 h-1 rounded-full bg-current flex-shrink-0 opacity-40" />
                <div className="leading-relaxed">{parseInline(line.trim().replace(/^[\*\-] /, ''))}</div>
            </div>
          );
      }

      // Paragraph
      return (
        <p key={index} className={`mb-3 leading-relaxed ${isBanner ? 'text-slate-300' : 'text-slate-600'}`}>
          {parseInline(trimmed)}
        </p>
      );
    });
  };

  return (
    <div className="w-full">
        {/* Banner Section */}
        {bannerContent && (
            <div className="bg-slate-900 p-6 sm:p-10 text-white">
                 <div className="flex items-center gap-3 mb-8 text-blue-400 uppercase tracking-widest text-xs font-bold border-b border-white/10 pb-4">
                    <Sparkles size={14} />
                    <span>Daily Intelligence Briefing</span>
                    {date && <span className="ml-auto text-slate-500">{date}</span>}
                 </div>
                 <div className="max-w-none">
                    {renderLines(bannerContent, true)}
                 </div>
            </div>
        )}

        {/* Body Section */}
        <div className="p-6 sm:p-10 bg-white min-h-[400px]">
            {keywords && (
                <div className="mb-10 p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-3">
                    <Zap className="text-amber-500 mt-0.5 shrink-0" size={18} />
                    <div className="text-sm">
                        <div className="font-bold text-amber-900 uppercase tracking-wide mb-1">Custom Focus Mode</div>
                        <div className="text-amber-800">Tracking specific updates for: <span className="font-semibold underline">{keywords}</span></div>
                    </div>
                </div>
            )}
            
            <div className="max-w-none">
                {renderLines(bodyContent, false)}
            </div>
        </div>
    </div>
  );
};