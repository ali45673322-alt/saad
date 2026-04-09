import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

document.addEventListener('DOMContentLoaded', () => {
    const chatToggle = document.getElementById('chat-toggle');
    const chatWindow = document.getElementById('chat-window');
    const closeChat = document.getElementById('close-chat');
    const chatForm = document.getElementById('chat-form') as HTMLFormElement;
    const chatInput = document.getElementById('chat-input') as HTMLInputElement;
    const chatMessages = document.getElementById('chat-messages');

    chatToggle?.addEventListener('click', () => {
        chatWindow?.classList.remove('hidden');
        chatWindow?.classList.add('flex');
        chatToggle.classList.add('hidden');
        chatInput?.focus();
    });

    closeChat?.addEventListener('click', () => {
        chatWindow?.classList.add('hidden');
        chatWindow?.classList.remove('flex');
        chatToggle?.classList.remove('hidden');
    });

    let chatSession: any = null;

    async function initChat() {
        chatSession = await ai.chats.create({
            model: 'gemini-3-flash-preview',
            config: {
                systemInstruction: "You are a helpful, professional assistant for GrowXMax, a business growth agency. You help visitors understand our services (SEO, CRO, Digital Marketing) and encourage them to contact us. Keep your answers concise, friendly, and focused on business growth.",
            }
        });
    }

    // Initialize chat session in the background
    initChat();

    function appendMessage(text: string, isUser: boolean) {
        if (!chatMessages) return;
        
        const msgDiv = document.createElement('div');
        msgDiv.className = `flex items-start gap-2 ${isUser ? 'flex-row-reverse' : ''}`;
        
        const avatar = document.createElement('div');
        avatar.className = `w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${isUser ? 'bg-brand-accent text-white' : 'bg-brand-900 text-white'}`;
        avatar.textContent = isUser ? 'U' : 'GX';
        
        const bubble = document.createElement('div');
        bubble.className = `px-3 py-2 rounded-2xl text-sm shadow-sm max-w-[80%] ${isUser ? 'bg-brand-accent text-white rounded-tr-none' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'}`;
        bubble.textContent = text;
        
        msgDiv.appendChild(avatar);
        msgDiv.appendChild(bubble);
        
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function appendLoading() {
        if (!chatMessages) return null;
        
        const msgDiv = document.createElement('div');
        msgDiv.className = `flex items-start gap-2`;
        msgDiv.id = 'loading-indicator';
        
        const avatar = document.createElement('div');
        avatar.className = `w-8 h-8 rounded-full bg-brand-900 flex items-center justify-center flex-shrink-0 text-white text-xs font-bold`;
        avatar.textContent = 'GX';
        
        const bubble = document.createElement('div');
        bubble.className = `bg-white border border-gray-200 text-gray-800 px-3 py-2 rounded-2xl rounded-tl-none text-sm shadow-sm flex gap-1 items-center h-9`;
        bubble.innerHTML = `<div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div><div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div><div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.4s"></div>`;
        
        msgDiv.appendChild(avatar);
        msgDiv.appendChild(bubble);
        
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return msgDiv;
    }

    chatForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text) return;
        
        appendMessage(text, true);
        chatInput.value = '';
        
        const loadingDiv = appendLoading();
        
        try {
            if (!chatSession) await initChat();
            const response = await chatSession.sendMessage({ message: text });
            loadingDiv?.remove();
            appendMessage(response.text, false);
        } catch (error) {
            console.error(error);
            loadingDiv?.remove();
            appendMessage("Sorry, I'm having trouble connecting right now. Please try again later.", false);
        }
    });
});
