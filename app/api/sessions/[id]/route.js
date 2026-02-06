import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

// Get messages for a specific session
export async function GET(request, { params }) {
    try {
        const { id } = params;

        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .eq('session_id', id)
            .order('created_at', { ascending: true });

        if (error) throw error;

        return NextResponse.json({ messages: data });
    } catch (error) {
        console.error('Error fetching messages:', error);
        return NextResponse.json(
            { error: 'Failed to fetch messages', details: error.message },
            { status: 500 }
        );
    }
}

// Save a message to a session
export async function POST(request, { params }) {
    try {
        const { id } = params;
        const { role, content } = await request.json();

        const { data, error } = await supabase
            .from('messages')
            .insert([
                {
                    session_id: id,
                    role: role,
                    content: content,
                    created_at: new Date().toISOString()
                }
            ])
            .select()
            .single();

        if (error) throw error;

        // Update session's updated_at timestamp
        await supabase
            .from('chat_sessions')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', id);

        return NextResponse.json({ message: data });
    } catch (error) {
        console.error('Error saving message:', error);
        return NextResponse.json(
            { error: 'Failed to save message', details: error.message },
            { status: 500 }
        );
    }
}

// Delete a chat session
export async function DELETE(request, { params }) {
    try {
        const { id } = params;

        // Delete all messages in the session first
        await supabase
            .from('messages')
            .delete()
            .eq('session_id', id);

        // Delete the session
        const { error } = await supabase
            .from('chat_sessions')
            .delete()
            .eq('id', id);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting session:', error);
        return NextResponse.json(
            { error: 'Failed to delete session', details: error.message },
            { status: 500 }
        );
    }
}
