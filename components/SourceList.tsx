import React from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { GroundingChunk } from '../types';

interface SourceListProps {
  groundingChunks: GroundingChunk[];
}

export const SourceList: React.FC<SourceListProps> = ({ groundingChunks }) => {
  if (!groundingChunks || groundingChunks.length === 0) return null;

  // Deduplicate sources by URI
  const sourceMap = new Map<string, GroundingChunk>();
  
  groundingChunks.forEach(chunk => {
    if (chunk.web?.uri) {
      sourceMap.set(chunk.web.uri, chunk);
    }
  });

  const uniqueSources = Array.from(sourceMap.values());

  if (uniqueSources.length === 0) return null;

  return (
    <div className="mt-12 pt-8 border-t border-gray-200">
      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
        <Search className="w-4 h-4" />
        参考来源
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {uniqueSources.map((chunk, index) => {
           const uri = chunk.web?.uri;
           const title = chunk.web?.title;

           if (!uri) return null;
           
           return (
            <a
                key={index}
                href={uri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 bg-gray-50 hover:bg-white hover:border-gray-300 hover:shadow-sm transition-all group"
            >
                <div className="flex-shrink-0 bg-white p-1.5 rounded-md border border-gray-200 text-gray-400 group-hover:text-blue-500">
                    <ExternalLink className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate group-hover:text-blue-700">
                        {title || "未知来源"}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                        {new URL(uri).hostname}
                    </p>
                </div>
            </a>
           )
        })}
      </div>
    </div>
  );
};