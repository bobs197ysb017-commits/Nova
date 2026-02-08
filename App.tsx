import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { MessageList } from './components/MessageList';
import { MessageInput } from './components/MessageInput';
import { Toast } from './components/Toast';
import { Auth } from './components/Auth';
import { SettingsModal } from './components/SettingsModal';
import { generateResponse } from './services/gemini';
import { 
    getCurrentUser, 
    logoutUser, 
    getUserChats, 
    saveChatSession, 
    generateId, 
    deleteChatSession,
    clearUserHistory,
    getSettings,
    saveSettings
} from './services/storage';
import { ChatMessage, MessageRole, AppMode, Attachment, User, ChatSession, AppSettings } from './types';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<AppSettings>(getSettings());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [mode, setMode] = useState<AppMode>(AppMode.SMART_SEARCH);
  const [location, setLocation] = useState<{lat: number, lng: number} | undefined>(undefined);
  
  // Session State
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [history, setHistory] = useState<ChatSession[]>([]);

  // Toast State
  const [toastMessage, setToastMessage] = useState("");
  const [isToastVisible, setIsToastVisible] = useState(false);

  // Initialize App
  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
        setCurrentUser(user);
        refreshHistory(user.id);
    }
  }, []);

  // Apply Settings Logic
  useEffect(() => {
    // Language Direction
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  // Handle responsiveness
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    handleResize(); // Init
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Get Location
  useEffect(() => {
    if (settings.locationMode === 'auto' && navigator.geolocation && currentUser) {
        navigator.geolocation.getCurrentPosition(
            (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            (err) => console.warn("Location permission denied", err)
        );
    } else {
        // Reset location if manual or disabled (In a real app, geocode the manual string)
        setLocation(undefined);
    }
  }, [currentUser, settings.locationMode]);

  const showToast = (msg: string) => {
      setToastMessage(msg);
      setIsToastVisible(true);
  };

  const handleUpdateSettings = (newSettings: AppSettings) => {
      setSettings(newSettings);
      saveSettings(newSettings);
      showToast("Settings updated");
  };

  const refreshHistory = (userId: string) => {
      const chats = getUserChats(userId);
      setHistory(chats);
  };

  const handleAuthSuccess = (user: User) => {
      setCurrentUser(user);
      refreshHistory(user.id);
  };

  const handleLogout = () => {
      logoutUser();
      setCurrentUser(null);
      setMessages([]);
      setHistory([]);
      setCurrentSessionId(null);
      // Reset settings to defaults/English on logout if desired, 
      // but usually settings persist per browser or user. 
  };

  const saveCurrentSession = (msgs: ChatMessage[]) => {
      if (!currentUser || msgs.length === 0) return;

      // Determine Title
      let title = "New Chat";
      const firstUserMsg = msgs.find(m => m.role === MessageRole.USER);
      if (firstUserMsg) {
          title = firstUserMsg.text.slice(0, 30) + (firstUserMsg.text.length > 30 ? '...' : '');
      }

      // Use existing session ID or create new one
      const sessionId = currentSessionId || generateId();
      if (!currentSessionId) setCurrentSessionId(sessionId);

      const session: ChatSession = {
          id: sessionId,
          userId: currentUser.id,
          title,
          messages: msgs,
          timestamp: Date.now()
      };

      saveChatSession(session);
      refreshHistory(currentUser.id);
  };

  const handleSendMessage = async (
      text: string, 
      attachments: Attachment[], 
      currentMode: AppMode,
      imageGenConfig?: { aspectRatio: string }
  ) => {
    
    // Add User Message
    const userMsg: ChatMessage = {
      id: generateId(),
      role: MessageRole.USER,
      text,
      attachments,
      timestamp: Date.now(),
    };
    
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    // Save state immediately for user msg
    saveCurrentSession(updatedMessages);

    setIsThinking(true);

    // Prepend manual location to prompt if set
    let promptToSend = text;
    if (settings.locationMode === 'manual' && settings.manualLocation) {
        promptToSend = `[User Location: ${settings.manualLocation}] ${text}`;
    }

    try {
      const response = await generateResponse(
          promptToSend, 
          currentMode, 
          attachments, 
          location, 
          imageGenConfig
      );

      const aiMsg: ChatMessage = {
        id: generateId(),
        role: MessageRole.MODEL,
        text: response.text,
        timestamp: Date.now(),
        groundingChunks: response.groundingChunks,
        imageGenerated: response.image
      };
      
      const finalMessages = [...updatedMessages, aiMsg];
      setMessages(finalMessages);
      saveCurrentSession(finalMessages);

    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: generateId(),
        role: MessageRole.MODEL,
        text: "I'm sorry, I encountered an error processing your request. Please try again.",
        timestamp: Date.now(),
        error: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setCurrentSessionId(null);
    setMode(AppMode.SMART_SEARCH);
    if(window.innerWidth < 768) setIsSidebarOpen(false);
    showToast("New chat started");
  };

  const handleHistorySelect = (sessionId: string) => {
      const session = history.find(s => s.id === sessionId);
      if (session) {
          setMessages(session.messages);
          setCurrentSessionId(session.id);
          // If sidebar is mobile, close it
          if(window.innerWidth < 768) setIsSidebarOpen(false);
      }
  };

  const handleDeleteHistory = (sessionId: string) => {
      deleteChatSession(sessionId);
      if (currentSessionId === sessionId) {
          handleNewChat();
      }
      if (currentUser) refreshHistory(currentUser.id);
      showToast("Chat deleted");
  };

  const handleClearActivity = () => {
      if(currentUser && window.confirm("Are you sure you want to clear all activity? This cannot be undone.")) {
          clearUserHistory(currentUser.id);
          refreshHistory(currentUser.id);
          handleNewChat();
          showToast("Activity cleared");
      }
  };

  // Actions
  const handleCopy = (text: string) => {
      navigator.clipboard.writeText(text).then(() => {
          showToast("Copied to clipboard");
      });
  };

  const handleShare = async (text: string) => {
      if (navigator.share) {
          try {
              await navigator.share({ title: 'Nova Chat', text: text });
          } catch (err) {
              console.log("Share cancelled");
          }
      } else {
          handleCopy(text);
          showToast("Link copied to clipboard");
      }
  };

  const toggleModel = () => {
      if (mode === AppMode.DEEP_THINK) {
          setMode(AppMode.SMART_SEARCH);
          showToast("Switched to Nova Flash (Fast)");
      } else {
          setMode(AppMode.DEEP_THINK);
          showToast("Switched to Nova Advanced (Reasoning)");
      }
  };

  // Custom CSS Injection for Dynamic Settings (Color & Theme override)
  const getGradientText = () => {
      switch(settings.accentColor) {
          case 'sunset': return 'linear-gradient(to right, #f97316, #ef4444)';
          case 'forest': return 'linear-gradient(to right, #10b981, #14b8a6)';
          case 'ocean': return 'linear-gradient(to right, #06b6d4, #2563eb)';
          default: return 'linear-gradient(to right, #4285f4, #9b72cb, #d96570)';
      }
  };

  // RENDER: Auth Gate
  if (!currentUser) {
      return (
          <>
            <Toast 
                message={toastMessage} 
                isVisible={isToastVisible} 
                onClose={() => setIsToastVisible(false)} 
            />
            <Auth onAuthSuccess={handleAuthSuccess} />
          </>
      );
  }

  // RENDER: Main App
  return (
    <div 
        className={`flex h-screen overflow-hidden font-sans selection:bg-blue-500/30 transition-colors duration-300
        ${settings.theme === 'light' ? 'bg-[#f0f4f9] text-[#1f1f1f]' : 'bg-[#131314] text-[#e3e3e3]'}
        `}
    >
      <style>{`
        .nova-gradient-text { background: ${getGradientText()} !important; -webkit-background-clip: text; background-clip: text; }
        ${settings.theme === 'light' ? `
            .bg-\\[\\#131314\\] { background-color: #f0f4f9 !important; }
            .bg-\\[\\#1e1f20\\] { background-color: #ffffff !important; }
            .bg-\\[\\#2f3031\\] { background-color: #e3e3e3 !important; }
            .bg-\\[\\#2c2c2c\\] { background-color: #e9eef6 !important; }
            .text-\\[\\#e3e3e3\\] { color: #1f1f1f !important; }
            .text-\\[\\#c4c7c5\\] { color: #444746 !important; }
            .text-\\[\\#8e918f\\] { color: #5e5e5e !important; }
            .border-\\[\\#444746\\]\\/50 { border-color: #c4c7c5 !important; }
            .hover\\:bg-\\[\\#2c2c2c\\]:hover { background-color: #e9eef6 !important; }
        ` : ''}
      `}</style>

      <Toast 
          message={toastMessage} 
          isVisible={isToastVisible} 
          onClose={() => setIsToastVisible(false)} 
      />

      <SettingsModal 
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onSave={handleUpdateSettings}
      />

      <Sidebar 
        isOpen={isSidebarOpen} 
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
        onNewChat={handleNewChat}
        history={history}
        onHistorySelect={handleHistorySelect}
        onDeleteHistory={handleDeleteHistory}
        onUpgrade={() => {
            setMode(AppMode.DEEP_THINK);
            showToast("Activated Nova Advanced Mode");
            if(window.innerWidth < 768) setIsSidebarOpen(false);
        }}
        onSettings={() => setIsSettingsOpen(true)}
        onHelp={() => showToast("Visit help.nova.ai for support")}
        onActivity={handleClearActivity}
        onLogout={handleLogout}
        userEmail={currentUser.email}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full relative w-full transition-all duration-300">
        
        {/* Top Navigation Bar */}
        <div className={`flex items-center p-4 sticky top-0 backdrop-blur-md z-10 justify-between md:justify-start ${settings.theme === 'light' ? 'bg-[#f0f4f9]/90' : 'bg-[#131314]/90'}`}>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-[#8e918f] hover:text-current p-2 rounded-full hover:bg-[#2c2c2c] transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          
          <div className="md:hidden flex items-center space-x-2">
             <span className="font-medium text-lg">Nova</span>
             <span className="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border border-blue-500/20">Alpha</span>
          </div>

          <button 
            onClick={toggleModel}
            className="hidden md:flex ml-4 items-center space-x-2 text-[#8e918f] hover:text-current hover:bg-[#2c2c2c] px-3 py-1.5 rounded-lg transition-all"
          >
              <span className="text-sm font-medium">
                  {mode === AppMode.DEEP_THINK ? "Nova 1.0 Pro" : "Nova 1.0 Flash"}
              </span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          
          <div className="md:ml-auto">
             <button 
                onClick={() => setIsSettingsOpen(true)} 
                className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-600 dark:text-purple-300 flex items-center justify-center text-sm font-medium cursor-pointer hover:bg-purple-500/30 transition-colors border border-purple-500/30"
                title="Profile & Settings"
             >
                 {currentUser.name[0].toUpperCase()}
             </button>
          </div>
        </div>

        {/* Chat Area */}
        <MessageList 
            messages={messages} 
            isThinking={isThinking} 
            onSuggestionClick={(text) => handleSendMessage(text, [], mode)} 
            onCopy={handleCopy}
            onShare={handleShare}
            userName={currentUser.name}
        />

        {/* Input Area */}
        <MessageInput 
            onSend={handleSendMessage} 
            isLoading={isThinking} 
            currentMode={mode}
            onModeChange={setMode}
        />
        
      </div>
    </div>
  );
}

export default App;