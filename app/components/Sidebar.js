'use client';

import { useState, useEffect } from 'react';
import './Sidebar.css';

export default function Sidebar({ currentSessionId, onSelectSession, onNewChat, onToggle }) {
    const [sessions, setSessions] = useState([]);
    const [isOpen, setIsOpen] = useState(true);

    useEffect(() => {
        loadSessions();
    }, []);

    const toggleSidebar = () => {
        const newState = !isOpen;
        setIsOpen(newState);
        if (onToggle) onToggle(newState);
    };

    const loadSessions = async () => {
        try {
            const response = await fetch('/api/sessions');
            const data = await response.json();
            if (data.sessions) {
                setSessions(data.sessions);
            }
        } catch (error) {
            console.error('Error loading sessions:', error);
        }
    };

    const handleDeleteSession = async (id, e) => {
        e.stopPropagation();
        if (!confirm('Delete this chat?')) return;

        try {
            await fetch(`/api/sessions/${id}`, { method: 'DELETE' });
            setSessions(sessions.filter(s => s.id !== id));
            if (currentSessionId === id) {
                onNewChat();
            }
        } catch (error) {
            console.error('Error deleting session:', error);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <>
            <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
                <div className="sidebar-header">
                    <h2>Chat History</h2>
                    <button onClick={onNewChat} className="new-chat-btn">
                        + New Chat
                    </button>
                </div>

                <div className="sessions-list">
                    {sessions.length === 0 ? (
                        <div className="empty-state">No chat history yet</div>
                    ) : (
                        sessions.map((session) => (
                            <div
                                key={session.id}
                                className={`session-item ${currentSessionId === session.id ? 'active' : ''}`}
                                onClick={() => onSelectSession(session.id)}
                            >
                                <div className="session-content">
                                    <div className="session-title">{session.title}</div>
                                    <div className="session-date">{formatDate(session.updated_at)}</div>
                                </div>
                                <button
                                    className="delete-btn"
                                    onClick={(e) => handleDeleteSession(session.id, e)}
                                    title="Delete chat"
                                >
                                    🗑️
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <button
                className="sidebar-toggle"
                onClick={toggleSidebar}
            >
                {isOpen ? '←' : '→'}
            </button>
        </>
    );
}
