import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage, MessageRole, AppMode } from '../types';
import { ThinkingIndicator } from './ThinkingIndicator';
import { decodeAudioData, playAudioBuffer } from '../services/audioUtils';
import { generateSpeech } from '../services/gemini';

interface MessageListProps {
  messages: ChatMessage[];
  isThinking: boolean;
  onSuggestionClick: (text: string) => void;
  onCopy: (text: string) => void;
  onShare: (text: string) => void;
  userName?: string;
}

const SuggestionCard = ({ icon, text, subtext, onClick }: { icon: string, text: string, subtext?: string, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className="relative overflow-hidden flex flex-col p-5 bg-[#1e1f20] hover:bg-[#2c2c2c] rounded-2xl text-left transition-all duration-300 h-44 justify-between group border border-[#444746]/30 hover:border-[#444746]"
    >
        <div className="space-y-1 relative z-10">
            <span className="text-[#e3e3e3] text-[15px] font-medium leading-relaxed group-hover:text-white block">{text}</span>
            {subtext && <span className="text-[#8e918f] text-xs block">{subtext}</span>}
        </div>
        <div className="self-end p-2 bg-[#000]/20 rounded-full text-xl group-hover:scale-110 transition-transform duration-300">
            {icon}
        </div>
    </button>
);

export const MessageList: React.FC<MessageListProps> = ({ messages, isThinking, onSuggestionClick, onCopy, onShare, userName }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleTTS = async (text: string) => {
    try {
      const base64Audio = await generateSpeech(text);
      if (base64Audio) {
        const buffer = await decodeAudioData(base64Audio);
        playAudioBuffer(buffer);
      }
    } catch (e) {
      console.error("TTS Error", e);
    }
  };

  // Welcome Screen with Iconic Gradient
  if (messages.length === 0) {
      return (
          <div className="flex-1 overflow-y-auto p-4 md:px-8 md:py-12 flex flex-col items-center justify-center min-h-0 animate-fade-in">
              <div className="max-w-4xl w-full flex flex-col space-y-16">
                  <div className="space-y-3 pl-2">
                      <h1 className="text-5xl md:text-6xl font-medium tracking-tight">
                        <span className="nova-gradient-text block mb-2">Hello, {userName || 'Human'}</span>
                        <span className="text-[#444746]">How can I help you today?</span>
                      </h1>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      <SuggestionCard 
                          icon="💡" 
                          text="Brainstorm team names" 
                          subtext="For a new project"
                          onClick={() => onSuggestionClick("Brainstorm creative team names for a software project")}
                      />
                      <SuggestionCard 
                          icon="🧬" 
                          text="Explain complex concepts" 
                          subtext="Like quantum entanglement"
                          onClick={() => onSuggestionClick("Explain quantum entanglement to a 5 year old")}
                      />
                      <SuggestionCard 
                          icon="🎨" 
                          text="Generate an image" 
                          subtext="Cyberpunk street style"
                          onClick={() => onSuggestionClick("Generate an image of a cyberpunk street with neon lights")}
                      />
                      <SuggestionCard 
                          icon="📝" 
                          text="Draft an email" 
                          subtext="Requesting a meeting"
                          onClick={() => onSuggestionClick("Draft a professional email requesting a project review meeting")}
                      />
                  </div>
              </div>
          </div>
      );
  }

  // Chat Screen
  return (
    <div className="flex-1 overflow-y-auto p-4 md:px-0 scroll-smooth custom-scrollbar">
      <div className="max-w-[800px] mx-auto w-full pt-6 pb-4 space-y-8">
      {messages.map((msg, index) => (
        <div
          key={msg.id}
          className={`group animate-fade-in ${msg.role === MessageRole.USER ? '' : ''}`}
        >
          {/* Container */}
          <div className={`flex ${msg.role === MessageRole.USER ? 'justify-end' : 'justify-start items-start gap-4'}`}>
            
            {/* Model Avatar */}
            {msg.role === MessageRole.MODEL && (
                <div className="mt-1 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center">
                    {msg.error ? (
                        <div className="text-red-500">
                             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                    ) : (
                        <img src="https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg" alt="Nova" className="w-7 h-7" />
                    )}
                </div>
            )}

            {/* Message Content */}
            <div
              className={`
                relative max-w-[85%] md:max-w-[90%]
                ${msg.role === MessageRole.USER 
                    ? 'bg-[#2f3031] text-[#e3e3e3] rounded-[24px] px-6 py-3.5' 
                    : 'text-[#e3e3e3] px-1 py-1 w-full'
                }
              `}
            >
              {/* Attachments */}
              {msg.attachments && msg.attachments.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {msg.attachments.map((att, i) => (
                    <div key={i} className="relative rounded-2xl overflow-hidden border border-[#444746]/50 shadow-md">
                      {att.type === 'image' && (
                        <img src={att.url || `data:${att.mimeType};base64,${att.data}`} alt="attachment" className="max-h-64 object-cover" />
                      )}
                      {att.type === 'video' && (
                           <div className="w-48 h-32 bg-black flex items-center justify-center">
                              <span className="text-2xl">🎥</span>
                           </div>
                      )}
                       {att.type === 'audio' && (
                           <div className="w-40 h-12 bg-[#1e1f20] flex items-center justify-center space-x-2 px-3">
                               <span className="text-lg">🎙️</span>
                               <span className="text-xs font-mono text-[#c4c7c5]">Voice Note</span>
                           </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Generated Image */}
              {msg.imageGenerated && (
                  <div className="mb-6 rounded-2xl overflow-hidden shadow-2xl border border-[#444746]/30 max-w-md">
                      <img src={`data:image/png;base64,${msg.imageGenerated}`} alt="Generated" className="w-full h-auto" />
                  </div>
              )}

              {/* Text Content */}
              {msg.text && (
                  <div className={`
                    prose prose-invert max-w-none 
                    prose-p:leading-7 prose-p:text-[#e3e3e3] prose-p:font-[350]
                    prose-headings:text-[#e3e3e3] prose-headings:font-medium
                    prose-strong:text-white prose-strong:font-semibold
                    prose-code:text-[#e3e3e3] prose-code:bg-[#1e1f20] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-mono prose-code:text-[0.9em]
                    prose-pre:bg-[#1e1f20] prose-pre:rounded-xl prose-pre:border prose-pre:border-[#333] prose-pre:p-4
                    prose-li:text-[#e3e3e3] prose-ul:my-4 prose-ol:my-4
                    prose-a:text-[#8ab4f8] prose-a:no-underline hover:prose-a:underline
                    ${msg.role === MessageRole.USER ? 'text-[16px]' : 'text-[16px] md:text-[17px]'}
                  `}>
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
              )}

              {/* Grounding / Sources */}
              {msg.groundingChunks && msg.groundingChunks.length > 0 && (
                  <div className="mt-6 pt-4">
                      <h4 className="text-xs font-medium text-[#c4c7c5] mb-3 uppercase tracking-wider">Sources</h4>
                      <div className="flex flex-wrap gap-3">
                          {msg.groundingChunks.map((chunk, i) => {
                              const uri = chunk.web?.uri || chunk.maps?.uri;
                              const title = chunk.web?.title || chunk.maps?.title;
                              const isMap = !!chunk.maps;
                              if (!uri || !title) return null;

                              return (
                                  <a key={i} href={uri} target="_blank" rel="noopener noreferrer" 
                                     className="flex items-center space-x-3 bg-[#1e1f20] hover:bg-[#2c2c2c] px-3 py-2 rounded-xl transition-all border border-[#444746]/50 hover:border-[#5e5e5e] max-w-[240px] shadow-sm">
                                      <div className={`p-1.5 rounded-full ${isMap ? 'bg-green-900/20 text-green-400' : 'bg-blue-900/20 text-blue-400'}`}>
                                         {isMap ? (
                                             <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                         ) : (
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                                         )}
                                      </div>
                                      <div className="flex flex-col overflow-hidden">
                                          <span className="text-[13px] text-[#e3e3e3] truncate font-medium">{title}</span>
                                          <span className="text-[11px] text-[#8e918f] truncate">{new URL(uri).hostname}</span>
                                      </div>
                                  </a>
                              );
                          })}
                      </div>
                  </div>
              )}
            </div>
          </div>
          
           {/* Bottom Actions for Model Message */}
           {msg.role === MessageRole.MODEL && !msg.error && (
              <div className="flex items-center space-x-1 mt-2 ml-14 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                   <button onClick={() => handleTTS(msg.text)} className="p-2 rounded-full hover:bg-[#2c2c2c] text-[#c4c7c5] transition-colors" title="Listen">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
                   </button>
                   <button onClick={() => onCopy(msg.text)} className="p-2 rounded-full hover:bg-[#2c2c2c] text-[#c4c7c5] transition-colors" title="Copy">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                   </button>
                   <button onClick={() => onShare(msg.text)} className="p-2 rounded-full hover:bg-[#2c2c2c] text-[#c4c7c5] transition-colors" title="Share">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                   </button>
              </div>
           )}
        </div>
      ))}

      {isThinking && (
         <div className="flex justify-start items-center gap-4 ml-2 animate-pulse">
             <div className="w-7 h-7 rounded-full bg-transparent flex items-center justify-center">
                <img src="https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg" alt="Thinking" className="w-6 h-6 animate-spin-slow" />
             </div>
             <span className="text-[#8e918f] text-sm font-medium">Thinking...</span>
         </div>
      )}
      <div ref={bottomRef} className="h-4" />
      </div>
    </div>
  );
};