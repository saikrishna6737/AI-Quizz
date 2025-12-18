import { NextResponse } from 'next/server';
import { quizzes } from '@/app/lib/store';

export async function GET(request, { params }) {
    const { code } = params;
    const quiz = quizzes[code];

    if (!quiz) {
        return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    return NextResponse.json({ quiz });
}
