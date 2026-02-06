'use client';

import { useState, useRef, useEffect } from 'react';
import './page.css';
import ReactMarkdown from 'react-markdown';

export default function Home() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (e) => {
        e.preventDefault();

        if (!input.trim() || isLoading) return;

        const userMessage = {
            role: 'user',
            content: input,
        };

        // Add user message to chat
        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setInput('');
        setIsLoading(true);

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
            setMessages([...newMessages, data.message]);
        } catch (error) {
            console.error('Error:', error);
            setMessages([
                ...newMessages,
                {
                    role: 'assistant',
                    content: 'Sorry, I encountered an error. Please try again.',
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const clearChat = () => {
        setMessages([]);
    };

    return (
        <div className="app">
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
    );
}
