import React from 'react';
import { X, Sparkles, Bot, Lightbulb, TrendingDown, Leaf } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  content: string | null;
  error: string | null;
}

const InsightModal: React.FC<Props> = ({ isOpen, onClose, isLoading, content, error }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white rounded-3xl w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-eco-600 to-eco-500 p-6 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
              <Sparkles className="w-5 h-5 text-yellow-200" />
            </div>
            <div>
              <h3 className="text-xl font-bold">AI Environmental Analyst</h3>
              <p className="text-eco-100 text-xs">Powered by Gemini 3 Flash</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-gray-50/50">
          
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-eco-200 rounded-full blur-xl animate-pulse"></div>
                <div className="relative bg-white p-4 rounded-2xl shadow-sm border border-eco-100">
                   <Bot className="w-10 h-10 text-eco-600 animate-bounce" />
                </div>
              </div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Analyzing Usage Patterns...</h4>
              <p className="text-gray-500 max-w-xs text-sm">Processing department data, calculating carbon footprint, and generating eco-saving tips.</p>
            </div>
          ) : error ? (
            <div className="text-center py-10 text-red-500 bg-red-50 rounded-2xl border border-red-100">
              <p className="font-semibold">Analysis Failed</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          ) : (
            <div className="prose prose-eco max-w-none text-gray-700 leading-relaxed space-y-4">
              {/* Simple Markdown Rendering Replacement */}
              {content?.split('\n').map((line, i) => {
                const cleanLine = line.trim();
                if (!cleanLine) return <br key={i} />;
                
                // Headers
                if (cleanLine.startsWith('## ') || cleanLine.startsWith('**Trend:') || cleanLine.startsWith('**Insight:')) {
                    return (
                        <div key={i} className="flex items-start gap-2 mt-4 mb-2">
                           <TrendingDown className="w-5 h-5 text-eco-600 mt-0.5 shrink-0" />
                           <h4 className="text-lg font-bold text-gray-800">{cleanLine.replace(/#|\*/g, '')}</h4>
                        </div>
                    );
                }
                
                // Bullet points
                if (cleanLine.startsWith('- ') || cleanLine.startsWith('* ')) {
                    return (
                        <div key={i} className="flex items-start gap-2 ml-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-eco-400 mt-2 shrink-0" />
                            <p className="m-0 text-gray-600">{cleanLine.replace(/^[-*]\s/, '').replace(/\*\*/g, '')}</p>
                        </div>
                    );
                }

                // Actionable items usually start with numbers in AI response
                if (/^\d\./.test(cleanLine)) {
                     return (
                        <div key={i} className="bg-white p-4 rounded-xl border border-eco-100 shadow-sm my-2 flex gap-3">
                            <Lightbulb className="w-5 h-5 text-yellow-500 shrink-0" />
                            <p className="m-0 font-medium text-gray-700">{cleanLine.replace(/^\d\.\s/, '').replace(/\*\*/g, '')}</p>
                        </div>
                    )
                }

                // Standard text
                return <p key={i} className="mb-2 text-gray-600">{cleanLine.replace(/\*\*/g, '')}</p>;
              })}
              
              <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-center gap-2 text-sm text-gray-400">
                <Leaf className="w-4 h-4" />
                <span>Generated based on current filter selection</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InsightModal;