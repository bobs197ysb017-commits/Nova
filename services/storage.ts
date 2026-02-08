import { ChatSession, User, ChatMessage, AppSettings } from '../types';

const USERS_KEY = 'nova_users';
const CURRENT_USER_KEY = 'nova_current_user';
const CHATS_KEY = 'nova_chats';
const SETTINGS_KEY = 'nova_settings';

// Helper to generate IDs
export const generateId = () => Math.random().toString(36).substring(2, 15);

// Auth Services
export const registerUser = (name: string, email: string, password: string): User => {
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];
    
    if (users.find(u => u.email === email)) {
        throw new Error("User already exists");
    }

    const newUser: User = { id: generateId(), name, email, password };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    // Auto login
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return newUser;
};

export const loginUser = (email: string, password: string): User => {
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];
    
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
        throw new Error("Invalid email or password");
    }
    
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return user;
};

export const logoutUser = () => {
    localStorage.removeItem(CURRENT_USER_KEY);
};

export const getCurrentUser = (): User | null => {
    const userStr = localStorage.getItem(CURRENT_USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
};

// Chat History Services
export const saveChatSession = (session: ChatSession) => {
    const allChatsStr = localStorage.getItem(CHATS_KEY);
    let allChats: ChatSession[] = allChatsStr ? JSON.parse(allChatsStr) : [];
    
    const existingIndex = allChats.findIndex(c => c.id === session.id);
    if (existingIndex >= 0) {
        allChats[existingIndex] = session;
    } else {
        allChats.push(session);
    }
    
    localStorage.setItem(CHATS_KEY, JSON.stringify(allChats));
};

export const getUserChats = (userId: string): ChatSession[] => {
    const allChatsStr = localStorage.getItem(CHATS_KEY);
    const allChats: ChatSession[] = allChatsStr ? JSON.parse(allChatsStr) : [];
    return allChats.filter(c => c.userId === userId).sort((a, b) => b.timestamp - a.timestamp);
};

export const deleteChatSession = (sessionId: string) => {
    const allChatsStr = localStorage.getItem(CHATS_KEY);
    let allChats: ChatSession[] = allChatsStr ? JSON.parse(allChatsStr) : [];
    allChats = allChats.filter(c => c.id !== sessionId);
    localStorage.setItem(CHATS_KEY, JSON.stringify(allChats));
};

export const clearUserHistory = (userId: string) => {
    const allChatsStr = localStorage.getItem(CHATS_KEY);
    let allChats: ChatSession[] = allChatsStr ? JSON.parse(allChatsStr) : [];
    allChats = allChats.filter(c => c.userId !== userId);
    localStorage.setItem(CHATS_KEY, JSON.stringify(allChats));
};

// Settings Services
export const getSettings = (): AppSettings => {
    const settingsStr = localStorage.getItem(SETTINGS_KEY);
    if (settingsStr) return JSON.parse(settingsStr);
    
    // Defaults
    return {
        language: 'en',
        theme: 'dark',
        locationMode: 'auto',
        accentColor: 'default'
    };
};

export const saveSettings = (settings: AppSettings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};
