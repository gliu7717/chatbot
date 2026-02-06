import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';
// Create a new chat session
export async function POST(request) {
    try {
        const { title } = await request.json();

        const { data, error } = await supabase
            .from('chat_sessions')
            .insert([
                {
                    title: title || 'New Chat',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }
            ])
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ session: data });
    } catch (error) {
        console.error('Error creating chat session:', error);
        return NextResponse.json(
            { error: 'Failed to create chat session', details: error.message },
            { status: 500 }
        );
    }
}

// Get all chat sessions
export async function GET() {
    try {
        const { data, error } = await supabase
            .from('chat_sessions')
            .select('*')
            .order('updated_at', { ascending: false });

        if (error) throw error;

        return NextResponse.json({ sessions: data });
    } catch (error) {
        console.error('Error fetching chat sessions:', error);
        return NextResponse.json(
            { error: 'Failed to fetch chat sessions', details: error.message },
            { status: 500 }
        );
    }
}
