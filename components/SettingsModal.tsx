import React, { useState, useEffect } from 'react';
import { AppSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onSave }) => {
  const [tempSettings, setTempSettings] = useState<AppSettings>(settings);
  const [activeTab, setActiveTab] = useState<'general' | 'appearance' | 'location'>('general');

  useEffect(() => {
    if (isOpen) setTempSettings(settings);
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(tempSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-[#1e1f20] w-full max-w-2xl rounded-2xl border border-[#444746]/50 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#444746]/30">
          <h2 className="text-xl font-medium text-[#e3e3e3]">Settings</h2>
          <button onClick={onClose} className="text-[#8e918f] hover:text-[#e3e3e3] p-1 rounded-full hover:bg-[#2c2c2c] transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-48 bg-[#131314]/50 border-r border-[#444746]/30 p-4 space-y-2 hidden md:block">
            <button 
                onClick={() => setActiveTab('general')}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'general' ? 'bg-[#2c2c2c] text-[#e3e3e3]' : 'text-[#8e918f] hover:text-[#e3e3e3] hover:bg-[#2c2c2c]/50'}`}
            >
                General
            </button>
            <button 
                onClick={() => setActiveTab('appearance')}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'appearance' ? 'bg-[#2c2c2c] text-[#e3e3e3]' : 'text-[#8e918f] hover:text-[#e3e3e3] hover:bg-[#2c2c2c]/50'}`}
            >
                Appearance
            </button>
             <button 
                onClick={() => setActiveTab('location')}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'location' ? 'bg-[#2c2c2c] text-[#e3e3e3]' : 'text-[#8e918f] hover:text-[#e3e3e3] hover:bg-[#2c2c2c]/50'}`}
            >
                Location
            </button>
          </div>

          {/* Mobile Tabs */}
          <div className="md:hidden flex border-b border-[#444746]/30 overflow-x-auto">
             <button onClick={() => setActiveTab('general')} className={`flex-1 py-3 text-sm font-medium border-b-2 ${activeTab === 'general' ? 'border-[#4285f4] text-[#e3e3e3]' : 'border-transparent text-[#8e918f]'}`}>General</button>
             <button onClick={() => setActiveTab('appearance')} className={`flex-1 py-3 text-sm font-medium border-b-2 ${activeTab === 'appearance' ? 'border-[#4285f4] text-[#e3e3e3]' : 'border-transparent text-[#8e918f]'}`}>Appearance</button>
             <button onClick={() => setActiveTab('location')} className={`flex-1 py-3 text-sm font-medium border-b-2 ${activeTab === 'location' ? 'border-[#4285f4] text-[#e3e3e3]' : 'border-transparent text-[#8e918f]'}`}>Location</button>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            
            {/* General Tab */}
            {activeTab === 'general' && (
                <div className="space-y-6 animate-fade-in">
                    <div>
                        <label className="block text-sm font-medium text-[#c4c7c5] mb-3">Language</label>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { code: 'en', label: 'English', flag: '🇺🇸' },
                                { code: 'ar', label: 'العربية', flag: '🇸🇦' },
                                { code: 'fr', label: 'Français', flag: '🇫🇷' },
                                { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
                            ].map((lang) => (
                                <button
                                    key={lang.code}
                                    onClick={() => setTempSettings({...tempSettings, language: lang.code as any})}
                                    className={`flex items-center space-x-3 p-3 rounded-xl border transition-all ${tempSettings.language === lang.code ? 'border-[#4285f4] bg-[#4285f4]/10 text-[#e3e3e3]' : 'border-[#444746]/50 hover:bg-[#2c2c2c] text-[#c4c7c5]'}`}
                                >
                                    <span className="text-xl">{lang.flag}</span>
                                    <span>{lang.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Appearance Tab */}
            {activeTab === 'appearance' && (
                <div className="space-y-8 animate-fade-in">
                    
                    {/* Theme Mode */}
                    <div>
                        <label className="block text-sm font-medium text-[#c4c7c5] mb-3">Theme</label>
                        <div className="flex bg-[#131314] p-1 rounded-xl border border-[#444746]/50 w-fit">
                            <button
                                onClick={() => setTempSettings({...tempSettings, theme: 'light'})}
                                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tempSettings.theme === 'light' ? 'bg-[#e3e3e3] text-black shadow-md' : 'text-[#8e918f] hover:text-[#e3e3e3]'}`}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                <span>Light</span>
                            </button>
                            <button
                                onClick={() => setTempSettings({...tempSettings, theme: 'dark'})}
                                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tempSettings.theme === 'dark' ? 'bg-[#2c2c2c] text-white shadow-md' : 'text-[#8e918f] hover:text-[#e3e3e3]'}`}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                                <span>Dark</span>
                            </button>
                        </div>
                        <p className="text-xs text-[#8e918f] mt-2">Experimental: Light mode is currently in beta.</p>
                    </div>

                    {/* Accent Colors */}
                    <div>
                        <label className="block text-sm font-medium text-[#c4c7c5] mb-3">Accent Color</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <button
                                onClick={() => setTempSettings({...tempSettings, accentColor: 'default'})}
                                className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${tempSettings.accentColor === 'default' ? 'border-[#4285f4] bg-[#4285f4]/10' : 'border-[#444746]/50 hover:bg-[#2c2c2c]'}`}
                            >
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#4285f4] to-[#d96570]"></div>
                                <span className="text-xs text-[#c4c7c5]">Nova</span>
                            </button>
                             <button
                                onClick={() => setTempSettings({...tempSettings, accentColor: 'sunset'})}
                                className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${tempSettings.accentColor === 'sunset' ? 'border-orange-500 bg-orange-500/10' : 'border-[#444746]/50 hover:bg-[#2c2c2c]'}`}
                            >
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-400 to-red-500"></div>
                                <span className="text-xs text-[#c4c7c5]">Sunset</span>
                            </button>
                            <button
                                onClick={() => setTempSettings({...tempSettings, accentColor: 'forest'})}
                                className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${tempSettings.accentColor === 'forest' ? 'border-green-500 bg-green-500/10' : 'border-[#444746]/50 hover:bg-[#2c2c2c]'}`}
                            >
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500"></div>
                                <span className="text-xs text-[#c4c7c5]">Forest</span>
                            </button>
                             <button
                                onClick={() => setTempSettings({...tempSettings, accentColor: 'ocean'})}
                                className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${tempSettings.accentColor === 'ocean' ? 'border-cyan-500 bg-cyan-500/10' : 'border-[#444746]/50 hover:bg-[#2c2c2c]'}`}
                            >
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600"></div>
                                <span className="text-xs text-[#c4c7c5]">Ocean</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

             {/* Location Tab */}
             {activeTab === 'location' && (
                <div className="space-y-6 animate-fade-in">
                    <div>
                        <label className="block text-sm font-medium text-[#c4c7c5] mb-3">Location Mode</label>
                         <div className="space-y-3">
                            <label className="flex items-center p-3 rounded-xl border border-[#444746]/50 hover:bg-[#2c2c2c] cursor-pointer transition-colors">
                                <input 
                                    type="radio" 
                                    name="locMode" 
                                    checked={tempSettings.locationMode === 'auto'}
                                    onChange={() => setTempSettings({...tempSettings, locationMode: 'auto'})}
                                    className="w-4 h-4 text-[#4285f4] bg-[#131314] border-gray-600 focus:ring-[#4285f4]" 
                                />
                                <div className="ml-3 flex-1">
                                    <span className="block text-sm font-medium text-[#e3e3e3]">Automatic (GPS)</span>
                                    <span className="block text-xs text-[#8e918f]">Use your device location for local results</span>
                                </div>
                            </label>

                            <label className="flex items-center p-3 rounded-xl border border-[#444746]/50 hover:bg-[#2c2c2c] cursor-pointer transition-colors">
                                <input 
                                    type="radio" 
                                    name="locMode" 
                                    checked={tempSettings.locationMode === 'manual'}
                                    onChange={() => setTempSettings({...tempSettings, locationMode: 'manual'})}
                                    className="w-4 h-4 text-[#4285f4] bg-[#131314] border-gray-600 focus:ring-[#4285f4]" 
                                />
                                <div className="ml-3 flex-1">
                                    <span className="block text-sm font-medium text-[#e3e3e3]">Custom Location</span>
                                    <span className="block text-xs text-[#8e918f]">Manually set a location for queries</span>
                                </div>
                            </label>
                         </div>
                    </div>

                    {tempSettings.locationMode === 'manual' && (
                        <div className="animate-fade-in">
                            <label className="block text-xs font-medium text-[#c4c7c5] mb-1 ml-1">City / Region</label>
                            <input 
                                type="text" 
                                value={tempSettings.manualLocation || ''}
                                onChange={(e) => setTempSettings({...tempSettings, manualLocation: e.target.value})}
                                placeholder="e.g. New York, USA"
                                className="w-full bg-[#131314] text-[#e3e3e3] px-4 py-3 rounded-xl border border-[#444746]/50 focus:border-[#4285f4] focus:outline-none transition-colors"
                            />
                        </div>
                    )}
                </div>
             )}

          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#444746]/30 bg-[#131314]/50 flex justify-end gap-3">
            <button onClick={onClose} className="px-5 py-2 rounded-lg text-sm font-medium text-[#e3e3e3] hover:bg-[#2c2c2c] transition-colors">
                Cancel
            </button>
            <button onClick={handleSave} className="px-5 py-2 rounded-lg text-sm font-medium bg-[#e3e3e3] text-black hover:bg-white transition-colors">
                Save Changes
            </button>
        </div>
      </div>
    </div>
  );
};