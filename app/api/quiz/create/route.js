import { NextResponse } from 'next/server';
import { quizzes, generateCode } from '@/app/lib/store';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Mock AI Question Generator (Fallback)
const generateMockQuestions = (topic) => {
    return [
        {
            id: 1,
            question: `What is the fundamental concept of ${topic}?`,
            options: ["Consistency", "Variability", "Entropy", "Structure"],
            correct: 0,
        },
        {
            id: 2,
            question: `Who pioneered the study of ${topic}?`,
            options: ["Ada Lovelace", "Nikola Tesla", "Charles Darwin", "Galileo Galilei"],
            correct: 1,
        },
        {
            id: 3,
            question: `Which industry is most affected by ${topic}?`,
            options: ["Agriculture", "Technology", "Textiles", "Mining"],
            correct: 1,
        },
        {
            id: 4,
            question: `What is a common misconception about ${topic}?`,
            options: ["It is easy", "It is expensive", "It is obsolete", "It is dangerous"],
            correct: 0,
        }
    ];
};

const generateQuizWithGemini = async (topic, apiKey) => {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Generate 5 multiple choice questions about "${topic}". 
    Return ONLY a raw JSON array (no markdown code blocks) with objects having the following structure:
    {
        "id": number (1-5),
        "question": string,
        "options": string[] (array of 4 distinct options),
        "correct": number (index 0-3 of the correct option)
    }`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean up markdown if present
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Gemini generation error:", error);
        throw error;
    }
};

export async function POST(request) {
    const { topic } = await request.json();

    let questions;
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
        try {
            questions = await generateQuizWithGemini(topic, apiKey);
        } catch (e) {
            console.warn("Falling back to mock data due to AI error");
            questions = generateMockQuestions(topic);
        }
    } else {
        console.warn("No API key found, using mock data");
        // Simulate AI delay for consistent UX
        await new Promise(resolve => setTimeout(resolve, 1000));
        questions = generateMockQuestions(topic);
    }

    const code = generateCode();

    quizzes[code] = {
        code,
        topic,
        questions,
        students: [], // { name, score, status }
        status: 'active',
        createdAt: Date.now()
    };

    return NextResponse.json({ code, success: true });
}
