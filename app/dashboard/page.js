import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, MoreHorizontal, Heart, MessageCircle, Send, Play } from 'lucide-react'

export default async function DashboardPage() {
    const supabase = await createClient()

    // Fetch quizzes
    const { data: { user } } = await supabase.auth.getUser()
    const { data: quizzes } = await supabase
        .from('quizzes')
        .select('*')
        .eq('creator_id', user?.id)
        .order('created_at', { ascending: false })

    return (
        <div className="space-y-6">
            {/* "Stories" or Header Area - Mobile Only */}
            <div className="lg:hidden flex items-center justify-between px-4 pb-2 border-b border-border">
                <h1 className="text-xl font-heading font-bold italic">QuizGenie</h1>
                <Link href="/dashboard/create">
                    <Plus size={24} />
                </Link>
            </div>

            {(!quizzes || quizzes.length === 0) ? (
                <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 bg-surface rounded-xl border border-border shadow-sm mx-4">
                    <div className="w-20 h-20 rounded-full bg-secondary/30 flex items-center justify-center mb-6 animate-pulse">
                        <Plus size={40} className="text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Create your first Quiz</h3>
                    <p className="text-muted-foreground mb-8 text-sm">Start creating engaging content for your audience</p>
                    <Link
                        href="/dashboard/create"
                        className="text-primary font-semibold hover:text-primary/80"
                    >
                        Create Post
                    </Link>
                </div>
            ) : (
                <div className="flex flex-col gap-8 pb-10">
                    {quizzes.map((quiz) => (
                        <article key={quiz.id} className="bg-surface border-y md:border border-border md:rounded-xl overflow-hidden max-w-[470px] mx-auto w-full">
                            {/* Header */}
                            <div className="flex items-center justify-between p-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-red-500 p-[2px]">
                                        <div className="w-full h-full rounded-full bg-surface border-2 border-surface flex items-center justify-center text-[10px] font-bold">
                                            {user.email[0].toUpperCase()}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold leading-none">{user.email.split('@')[0]}</p>
                                        <p className="text-[10px] text-muted-foreground">{quiz.source_type} • {new Date(quiz.created_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <button className="text-muted-foreground hover:text-foreground">
                                    <MoreHorizontal size={20} />
                                </button>
                            </div>

                            {/* Content / "Image" */}
                            <Link
                                href={`/dashboard/quiz/${quiz.id}`}
                                className="block aspect-square bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-8 text-center group cursor-pointer relative"
                            >
                                <h2 className="text-3xl font-heading font-black text-white drop-shadow-md group-hover:scale-105 transition-transform duration-300">
                                    {quiz.topic}
                                </h2>
                                <div className="absolute bottom-4 right-4 bg-black/20 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-medium border border-white/20">
                                    {quiz.status}
                                </div>
                            </Link>

                            {/* Actions */}
                            <div className="p-3">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-4">
                                        <button className="hover:text-muted-foreground transition-colors"><Heart size={24} /></button>
                                        <Link href={`/dashboard/quiz/${quiz.id}`} className="hover:text-muted-foreground transition-colors"><MessageCircle size={24} /></Link>
                                        <button className="hover:text-muted-foreground transition-colors"><Send size={24} /></button>
                                    </div>
                                    <Link
                                        href={`/game/lobby/${quiz.id}`} // Assuming we can restart/create lobby from here
                                        className="text-muted-foreground hover:text-foreground"
                                    >
                                        {/* Bookmark icon usually, but let's use Play for context */}
                                        <div className="bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-primary/90 transition-colors">
                                            <Play size={16} fill="currentColor" /> Play
                                        </div>
                                    </Link>
                                </div>
                                <div className="text-sm font-semibold mb-1">
                                    Generated by AI
                                </div>
                                <div className="text-sm">
                                    <span className="font-semibold mr-2">{user.email.split('@')[0]}</span>
                                    <span className="text-foreground/90">Just created a new quiz about {quiz.topic}! Challenge your friends now 🧠 #quiz #ai #learning</span>
                                </div>
                                <Link href={`/dashboard/quiz/${quiz.id}`} className="text-muted-foreground text-sm mt-1 block">
                                    View all 10 questions
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    )
}
