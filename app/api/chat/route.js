import { OpenRouter } from '@openrouter/sdk';
import { NextResponse } from 'next/server';


const openrouter = new OpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY,
});


export async function POST(request) {
    try {
        const { messages } = await request.json();


        if (!messages || !Array.isArray(messages)) {
            return NextResponse.json(
                { error: 'Messages array is required' },
                { status: 400 }
            );
        }


        // Call DeepSeek R1 API through OpenRouter
        const completion = await openrouter.chat.send({
            model: 'deepseek/deepseek-r1-0528:free',
            messages: messages,
            temperature: 0.7,
            max_tokens: 2000,
        });


        const reply = completion.choices[0].message;

        return NextResponse.json({
            message: reply,
            usage: completion.usage
        });


    } catch (error) {
        console.error('Error calling DeepSeek:', error);
        return NextResponse.json(
            {
                error: 'Failed to get response from DeepSeek',
                details: error.message
            },
            { status: 500 }
        );
    }
}