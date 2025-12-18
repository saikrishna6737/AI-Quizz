import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { ArrowLeft, Clock, FileText, CheckCircle2, XCircle } from 'lucide-react'
import { notFound } from 'next/navigation'

export default async function QuizDetailsPage({ params }) {
    const { id } = await params
    const supabase = await createClient()

    const { data: quiz, error } = await supabase
        .from('quizzes')
        .select('*')
        .eq('id', id)
        .single()

    if (error || !quiz) {
        notFound()
    }

    // Parse questions if valid JSON string, though Supabase client usually handles JSON columns automatically
    let questions = quiz.questions
    if (typeof questions === 'string') {
        try {
            questions = JSON.parse(questions)
        } catch (e) {
            questions = []
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link
                    href="/dashboard"
                    className="p-2 rounded-full hover:bg-slate-900 text-slate-400 hover:text-white transition-colors"
                >
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">{quiz.topic}</h1>
                    <div className="flex items-center gap-4 text-sm text-slate-400">
                        <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {new Date(quiz.created_at).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                            <FileText size={14} />
                            {quiz.source_type}
                        </span>
                        <span className={`
               uppercase tracking-wider font-semibold text-xs px-2 py-0.5 rounded
               ${quiz.status === 'ready' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}
            `}>
                            {quiz.status}
                        </span>
                    </div>
                </div>
            </div>

            {/* Questions List */}
            <div className="space-y-6">
                <h2 className="text-xl font-semibold text-white">
                    Generated Questions ({questions.length})
                </h2>

                {questions.map((q, idx) => (
                    <div
                        key={idx}
                        className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 transition-all hover:border-slate-700"
                    >
                        <div className="flex gap-4">
                            <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 text-slate-300 font-bold border border-slate-700">
                                {idx + 1}
                            </span>
                            <div className="flex-1 space-y-4">
                                <p className="text-lg text-slate-200 font-medium">{q.content}</p>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {q.options.map((option, optIdx) => {
                                        const isCorrect = optIdx === q.correct_index
                                        return (
                                            <div
                                                key={optIdx}
                                                className={`
                          p-3 rounded-lg border text-sm flex items-center justify-between
                          ${isCorrect
                                                        ? 'bg-green-900/20 border-green-500/30 text-green-300'
                                                        : 'bg-slate-950 border-slate-800 text-slate-400'}
                        `}
                                            >
                                                <span>{option}</span>
                                                {isCorrect && <CheckCircle2 size={16} className="text-green-500" />}
                                            </div>
                                        )
                                    })}
                                </div>

                                <div className="bg-indigo-900/10 border border-indigo-500/20 rounded-lg p-3 text-sm text-indigo-300">
                                    <span className="font-semibold text-indigo-400 mr-2">Explanation:</span>
                                    {q.explanation}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
