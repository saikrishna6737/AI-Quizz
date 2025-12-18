import { NextResponse } from 'next/server';
import { quizzes } from '@/app/lib/store';

export async function POST(request, { params }) {
    const { code } = params;
    const { name, score } = await request.json();

    const quiz = quizzes[code];

    if (!quiz) {
        return NextResponse.json({ error: "Quiz ended or not found" }, { status: 404 });
    }

    const student = quiz.students.find(s => s.name === name);
    if (student) {
        student.score = score;
        student.status = 'completed';
    }

    return NextResponse.json({ success: true });
}
