import React, { useState, useRef, useEffect } from 'react';
import { AppMode, Attachment } from '../types';
import { blobToBase64 } from '../services/audioUtils';

interface MessageInputProps {
  onSend: (text: string, attachments: Attachment[], mode: AppMode, imageGenConfig?: {aspectRatio: string}) => void;
  isLoading: boolean;
  currentMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

export const MessageInput: React.FC<MessageInputProps> = ({ onSend, isLoading, currentMode, onModeChange }) => {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [text]);

  const handleSend = () => {
    if ((!text.trim() && attachments.length === 0) || isLoading) return;
    const imgConfig = currentMode === AppMode.IMAGE_GEN ? { aspectRatio } : undefined;
    onSend(text, attachments, currentMode, imgConfig);
    setText('');
    setAttachments([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const base64 = await blobToBase64(file);
      const url = URL.createObjectURL(file);
      let type: 'image' | 'video' | 'audio' = 'image';
      if (file.type.startsWith('video/')) type = 'video';
      else if (file.type.startsWith('audio/')) type = 'audio';

      setAttachments(prev => [...prev, { type, mimeType: file.type, data: base64, url, name: file.name }]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const base64 = await blobToBase64(blob);
        setAttachments(prev => [...prev, { type: 'audio', mimeType: 'audio/webm', data: base64, name: "Voice Memo" }]);
        setIsRecording(false);
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error(err);
      alert("Microphone access denied");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  return (
    <div className="bg-[#131314] pt-2 pb-6 sticky bottom-0 z-20">
      <div className="max-w-[800px] mx-auto px-4 w-full flex flex-col gap-2">
        
        {/* Mode & Config Pills - Floating above */}
        { (currentMode !== AppMode.FAST || attachments.length > 0) && (
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
                {currentMode === AppMode.DEEP_THINK && (
                     <div className="flex items-center space-x-2 px-3 py-1 bg-[#1e1f20] rounded-lg border border-[#444746]/50 text-xs text-[#e3e3e3]">
                        <span className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-400 to-purple-400"></span>
                        <span>Nova Advanced</span>
                        <button onClick={() => onModeChange(AppMode.FAST)} className="ml-1 text-[#8e918f] hover:text-white">×</button>
                     </div>
                )}
                 {currentMode === AppMode.LOCAL_GUIDE && (
                     <div className="flex items-center space-x-2 px-3 py-1 bg-[#1e1f20] rounded-lg border border-[#444746]/50 text-xs text-[#e3e3e3]">
                        <span>🗺️ Local Guide</span>
                        <button onClick={() => onModeChange(AppMode.FAST)} className="ml-1 text-[#8e918f] hover:text-white">×</button>
                     </div>
                )}
                {currentMode === AppMode.IMAGE_GEN && (
                    <div className="flex gap-2">
                         <div className="flex items-center space-x-2 px-3 py-1 bg-[#1e1f20] rounded-lg border border-[#444746]/50 text-xs text-[#e3e3e3]">
                            <span>🎨 Image Gen</span>
                            <button onClick={() => onModeChange(AppMode.FAST)} className="ml-1 text-[#8e918f] hover:text-white">×</button>
                         </div>
                         <select 
                            value={aspectRatio} 
                            onChange={(e) => setAspectRatio(e.target.value)} 
                            className="bg-[#1e1f20] text-[#e3e3e3] text-xs rounded-lg px-2 py-1 border border-[#444746]/50 focus:outline-none"
                        >
                            <option value="1:1">Square (1:1)</option>
                            <option value="16:9">Landscape (16:9)</option>
                            <option value="9:16">Portrait (9:16)</option>
                        </select>
                    </div>
                )}
            </div>
        )}

        {/* Attachments Preview */}
        {attachments.length > 0 && (
            <div className="flex gap-3 overflow-x-auto py-2">
                {attachments.map((att, i) => (
                    <div key={i} className="relative group shrink-0">
                        <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#444746] bg-[#1e1f20] flex items-center justify-center relative">
                            {att.type === 'image' && <img src={att.url} className="w-full h-full object-cover opacity-80" />}
                            {att.type === 'video' && <span className="text-xl">🎥</span>}
                            {att.type === 'audio' && <span className="text-xl">🎙️</span>}
                        </div>
                        <button onClick={() => removeAttachment(i)} className="absolute -top-2 -right-2 bg-[#2c2c2c] text-[#e3e3e3] rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-[#444746] shadow-md border border-[#444746]">×</button>
                    </div>
                ))}
            </div>
        )}

        {/* Main Input Bar */}
        <div className="relative group">
            <div 
                className={`
                    w-full bg-[#1e1f20] rounded-[32px] 
                    flex flex-col border border-transparent 
                    transition-all duration-300
                    focus-within:bg-[#2f3031] focus-within:border-[#444746]/50
                    hover:bg-[#2c2c2c]
                `}
            >
                <div className="flex items-end w-full p-2">
                    
                    {/* Left Icon (Plus) */}
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="p-3 text-[#e3e3e3] hover:bg-[#444746] rounded-full transition-colors mb-0.5 shrink-0"
                        title="Add attachment"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    </button>
                    <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*,video/*,audio/*" />

                    {/* Text Area */}
                    <textarea
                        ref={textareaRef}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={currentMode === AppMode.IMAGE_GEN ? "Describe the image you want..." : "Ask Nova"}
                        className="w-full bg-transparent text-[#e3e3e3] placeholder-[#8e918f] resize-none py-4 px-2 focus:outline-none text-[17px] leading-relaxed max-h-[200px]"
                        rows={1}
                    />

                    {/* Right Actions */}
                    <div className="flex items-center pb-1.5 pr-2 gap-1 shrink-0">
                         {/* Mode Selector Trigger (If in default mode) */}
                         {currentMode === AppMode.FAST && (
                             <button onClick={() => onModeChange(AppMode.DEEP_THINK)} className="p-2.5 text-[#e3e3e3] hover:bg-[#444746] rounded-full transition-colors" title="Use Advanced Model">
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 2L15.09 9.26L22 12L15.09 14.74L12 22L8.91 14.74L2 12L8.91 9.26L12 2Z" fill="currentColor"/>
                                </svg>
                             </button>
                         )}

                         {/* Send / Mic */}
                        {(!text.trim() && attachments.length === 0) ? (
                             <button 
                                onMouseDown={startRecording} onMouseUp={stopRecording} onTouchStart={startRecording} onTouchEnd={stopRecording}
                                className={`p-2.5 rounded-full transition-all duration-200 ${isRecording ? 'bg-red-500 text-white scale-110' : 'text-[#e3e3e3] hover:bg-[#444746]'}`}
                             >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                             </button>
                        ) : (
                            <button 
                                onClick={handleSend}
                                disabled={isLoading}
                                className={`p-2.5 rounded-full text-[#e3e3e3] transition-all duration-300 ${isLoading ? 'opacity-50 cursor-not-allowed' : 'bg-[#e3e3e3] text-black hover:bg-white rotate-0'}`}
                            >
                                <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>

        <div className="text-center">
            <p className="text-[11px] text-[#8e918f] font-medium tracking-wide">
                Nova can make mistakes, so double-check it.
            </p>
        </div>
      </div>
    </div>
  );
};