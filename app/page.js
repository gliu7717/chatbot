'use client';

import { useState, useRef, useEffect } from 'react';
import './page.css';
import ReactMarkdown from 'react-markdown';
import Sidebar from './components/Sidebar';

export default function Home() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const createNewSession = async (firstMessage = '') => {
        try {
            const title = firstMessage
                ? firstMessage.slice(0, 50) + (firstMessage.length > 50 ? '...' : '')
                : 'New Chat';

            const response = await fetch('/api/sessions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title }),
            });

            const data = await response.json();
            setCurrentSessionId(data.session.id);
            return data.session.id;
        } catch (error) {
            console.error('Error creating session:', error);
            return null;
        }
    };

    const saveMessage = async (sessionId, role, content) => {
        try {
            await fetch(`/api/sessions/${sessionId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role, content }),
            });
        } catch (error) {
            console.error('Error saving message:', error);
        }
    };

    const loadSession = async (sessionId) => {
        try {
            const response = await fetch(`/api/sessions/${sessionId}`);
            const data = await response.json();

            if (data.messages) {
                const formattedMessages = data.messages.map(msg => ({
                    role: msg.role,
                    content: msg.content,
                }));
                setMessages(formattedMessages);
                setCurrentSessionId(sessionId);
            }
        } catch (error) {
            console.error('Error loading session:', error);
        }
    };

    const handleNewChat = () => {
        setMessages([]);
        setCurrentSessionId(null);
        setInput('');
    };

    const sendMessage = async (e) => {
        e.preventDefault();

        if (!input.trim() || isLoading) return;

        const userMessage = {
            role: 'user',
            content: input,
        };

        // Create new session if needed
        let sessionId = currentSessionId;
        if (!sessionId) {
            sessionId = await createNewSession(input);
            if (!sessionId) return;
        }

        // Add user message to chat
        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setInput('');
        setIsLoading(true);

        // Save user message
        await saveMessage(sessionId, 'user', userMessage.content);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messages: newMessages,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to get response');
            }

            const data = await response.json();

            // Add assistant message to chat
            const updatedMessages = [...newMessages, data.message];
            setMessages(updatedMessages);

            // Save assistant message
            await saveMessage(sessionId, data.message.role, data.message.content);
        } catch (error) {
            console.error('Error:', error);
            const errorMessage = {
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.',
            };
            setMessages([...newMessages, errorMessage]);
            await saveMessage(sessionId, errorMessage.role, errorMessage.content);
        } finally {
            setIsLoading(false);
        }
    };

    const clearChat = () => {
        handleNewChat();
    };

    return (
        <>
            <Sidebar
                currentSessionId={currentSessionId}
                onSelectSession={loadSession}
                onNewChat={handleNewChat}
                onToggle={setIsSidebarOpen}
            />

            <div className={`app ${isSidebarOpen ? '' : 'sidebar-closed'}`}>
                <header className="header">
                    <h1>MyChat</h1>
                    <button onClick={clearChat} className="clear-btn">
                        Clear Chat
                    </button>
                </header>

                <div className="chat-container">
                    {messages.length === 0 ? (
                        <div className="welcome">
                            <h2>Welcome to MyChat</h2>
                            <p>Start a conversation by typing a message below</p>
                        </div>
                    ) : (
                        <div className="messages">
                            {messages.map((message, index) => (
                                <div
                                    key={index}
                                    className={`message ${message.role}`}
                                >
                                    <div className="message-role">
                                        {message.role === 'user' ? '👤 You' : '🤖 Assistant'}
                                    </div>
                                    <div className="message-content">
                                        <ReactMarkdown>{message.content}</ReactMarkdown>
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="message assistant">
                                    <div className="message-role">🤖 Assistant</div>
                                    <div className="message-content">
                                        <div className="typing-indicator">
                                            <span></span>
                                            <span></span>
                                            <span></span>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>

                <form onSubmit={sendMessage} className="input-form">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type your message..."
                        disabled={isLoading}
                        className="message-input"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="send-btn"
                    >
                        {isLoading ? 'Sending...' : 'Send'}
                    </button>
                </form>
            </div>
        </>
    );
}
