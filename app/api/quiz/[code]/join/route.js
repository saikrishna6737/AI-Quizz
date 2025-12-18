import { NextResponse } from 'next/server';
import { quizzes } from '@/app/lib/store';

export async function POST(request, { params }) {
    const { code } = params;
    const { name } = await request.json();

    const quiz = quizzes[code];

    if (!quiz) {
        return NextResponse.json({ error: "Invalid Game Code" }, { status: 404 });
    }

    // Check if name taken
    if (quiz.students.find(s => s.name === name)) {
        return NextResponse.json({ error: "Name already taken" }, { status: 400 });
    }

    quiz.students.push({
        name,
        score: 0,
        status: 'joined' // joined, completed
    });

    return NextResponse.json({ success: true, topic: quiz.topic });
}
