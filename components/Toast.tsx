import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  isVisible: boolean;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-24 md:bottom-10 left-1/2 transform -translate-x-1/2 bg-[#2f3031] text-[#e3e3e3] px-5 py-3 rounded-xl shadow-2xl border border-[#444746]/50 z-[60] animate-fade-in flex items-center gap-3">
      <div className="bg-green-500/20 text-green-400 p-1 rounded-full">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
      </div>
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};