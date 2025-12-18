'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { submitAnswerAction, nextQuestionAction, endGameAction } from '@/app/actions/game/play'
import { CheckCircle, XCircle, Clock, Trophy, ArrowLeft, Share2, Heart, Instagram } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'

export default function GameClient({ session, initialParticipant, quiz }) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(session.current_question_index)
    const [gameState, setGameState] = useState(session.status) // 'active' | 'finished'
    const [selectedOption, setSelectedOption] = useState(null)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [isCorrect, setIsCorrect] = useState(null)
    const [timeLeft, setTimeLeft] = useState(30)
    const [score, setScore] = useState(initialParticipant?.score || 0)
    const [leaderboard, setLeaderboard] = useState([])

    const supabase = createClient()
    const router = useRouter()
    const timerRef = useRef()
    const startTimeRef = useRef(Date.now())

    const isHost = session.host_id === initialParticipant?.user_id

    let questions = quiz.questions
    if (typeof questions === 'string') questions = JSON.parse(questions)
    const currentQuestion = questions[currentQuestionIndex]

    // Trigger confetti when game ends
    useEffect(() => {
        if (gameState === 'finished') {
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 }
            })
        }
    }, [gameState])

    // Realtime Listeners
    useEffect(() => {
        const channel = supabase
            .channel('game_state')
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'sessions',
                    filter: `id=eq.${session.id}`,
                },
                (payload) => {
                    if (payload.new.current_question_index !== currentQuestionIndex) {
                        setCurrentQuestionIndex(payload.new.current_question_index)
                        resetQuestionState()
                    }
                    if (payload.new.status === 'finished') {
                        setGameState('finished')
                    }
                }
            )
            .subscribe()

        const lbChannel = supabase
            .channel('leaderboard')
            .on(
                'postgres_changes',
                { event: 'UPDATE', schema: 'public', table: 'participants', filter: `session_id=eq.${session.id}` },
                () => fetchLeaderboard()
            )
            .subscribe()

        fetchLeaderboard()

        return () => {
            supabase.removeChannel(channel)
            supabase.removeChannel(lbChannel)
        }
    }, [session.id, currentQuestionIndex, supabase])

    // Timer
    useEffect(() => {
        if (gameState === 'finished' || isSubmitted) return

        setTimeLeft(30)
        startTimeRef.current = Date.now()

        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timerRef.current)
                    handleTimeUp()
                    return 0
                }
                return prev - 1
            })
        }, 1000)

        return () => clearInterval(timerRef.current)
    }, [currentQuestionIndex, isSubmitted, gameState])

    const fetchLeaderboard = async () => {
        const { data } = await supabase
            .from('participants')
            .select('display_name, score')
            .eq('session_id', session.id)
            .order('score', { ascending: false })
            .limit(5)
        setLeaderboard(data || [])
    }

    const resetQuestionState = () => {
        setSelectedOption(null)
        setIsSubmitted(false)
        setIsCorrect(null)
        setTimeLeft(30)
    }

    const handleTimeUp = () => {
        if (!isSubmitted) {
            setIsSubmitted(true)
        }
    }

    const handleAnswer = async (index) => {
        if (isSubmitted) return
        setSelectedOption(index)
        setIsSubmitted(true)
        clearInterval(timerRef.current)

        const timeTaken = Date.now() - startTimeRef.current

        if (initialParticipant) {
            const res = await submitAnswerAction(initialParticipant.id, currentQuestionIndex, index, timeTaken)
            setIsCorrect(res.isCorrect)
        }
    }

    const handleNext = async () => {
        if (currentQuestionIndex + 1 >= questions.length) {
            await endGameAction(session.id)
        } else {
            await nextQuestionAction(session.id, currentQuestionIndex + 1)
        }
    }

    if (gameState === 'finished') {
        return (
            <div className="h-screen w-full bg-gradient-to-br from-indigo-900 to-purple-900 flex flex-col items-center justify-center text-white relative overflow-hidden">
                {/* Background Glow */}
                <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>

                <div className="z-10 text-center space-y-8 p-8 max-w-md w-full">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1, rotate: 360 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className="w-32 h-32 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto shadow-2xl ring-4 ring-white/20"
                    >
                        <span className="text-6xl">🏆</span>
                    </motion.div>

                    <div>
                        <h1 className="text-4xl font-black italic tracking-tighter mb-2">GAME OVER</h1>
                        <p className="text-white/60 font-medium">Results are in!</p>
                    </div>

                    <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-xl">
                        <div className="flex justify-between items-end mb-6 pb-4 border-b border-white/10">
                            <span className="text-sm font-bold uppercase tracking-widest text-white/50">Top Players</span>
                            <span className="text-xs text-white/40">{session.status}</span>
                        </div>
                        <div className="space-y-4">
                            {leaderboard.map((p, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ x: -20, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="flex justify-between items-center"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className={`
                                        w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                                        ${i === 0 ? 'bg-yellow-400 text-black' :
                                                i === 1 ? 'bg-gray-300 text-black' :
                                                    i === 2 ? 'bg-orange-400 text-black' : 'bg-white/10 text-white'}
                                      `}>
                                            {i + 1}
                                        </span>
                                        <span className="font-bold">{p.display_name}</span>
                                    </div>
                                    <span className="font-mono font-bold text-yellow-400">{p.score}</span>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="flex-1 bg-white/20 hover:bg-white/30 text-white py-4 rounded-full font-bold transition-all border border-white/10"
                        >
                            Home
                        </button>
                        <button className="flex-1 bg-pink-600 hover:bg-pink-500 text-white py-4 rounded-full font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-600/30">
                            <Share2 size={18} /> Share
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="h-screen w-full bg-black text-white overflow-hidden relative font-sans flex flex-col">
            {/* Story Style Progress Bar (Timer) */}
            <div className="absolute top-0 left-0 right-0 p-2 z-20 flex gap-1">
                {/* We could split this into segments per question, but for now just one bar for time */}
                <div className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: "100%" }}
                        animate={{ width: "0%" }}
                        transition={{ duration: 30, ease: "linear" }}
                        key={currentQuestionIndex} // resets on question change
                        className={`h-full ${timeLeft < 5 ? 'bg-red-500' : 'bg-white'}`}
                    />
                </div>
            </div>

            {/* Top Header */}
            <div className="absolute top-6 left-0 right-0 p-4 z-20 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-[2px]">
                        <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-xs font-bold">
                            Q
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-bold leading-none">QuizGenie</span>
                        <span className="text-[10px] text-white/60">Question {currentQuestionIndex + 1} of {questions.length}</span>
                    </div>
                </div>
                <div className="px-3 py-1 bg-white/10 backdrop-blur rounded-full border border-white/10 text-xs font-bold font-mono">
                    {initialParticipant?.score ?? 0} pts
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col relative">
                {/* Background Image/Gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 z-0 text-clip">
                    {/* Decorative Elements */}
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-pink-500/20 rounded-full blur-3xl"></div>
                    <div className="absolute top-1/3 -left-20 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl"></div>
                </div>

                {/* Question Text */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQuestionIndex}
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        className="flex-1 flex items-center justify-center p-8 z-10 text-center"
                    >
                        <h2 className="text-3xl md:text-5xl font-black leading-tight tracking-tight drop-shadow-xl bg-gradient-to-br from-white to-white/80 bg-clip-text text-transparent">
                            {currentQuestion.content}
                        </h2>
                    </motion.div>
                </AnimatePresence>

                {/* Options & Bottom Sheet */}
                <div className="z-10 p-6 pb-12 space-y-4 bg-gradient-to-t from-black via-black/80 to-transparent">
                    <div className="grid grid-cols-1 gap-3 max-w-md mx-auto w-full">
                        {currentQuestion.options.map((opt, idx) => {
                            let stateClass = 'bg-white/10 border-white/10 text-white hover:bg-white/20'
                            const isSelected = selectedOption === idx

                            if (isSubmitted) {
                                if (idx === currentQuestion.correct_index) stateClass = 'bg-green-500 border-green-500 text-white shadow-[0_0_20px_rgba(34,197,94,0.5)]'
                                else if (isSelected) stateClass = 'bg-red-500 border-red-500 text-white'
                                else stateClass = 'bg-white/5 text-white/30 border-transparent'
                            } else if (isSelected) {
                                stateClass = 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.3)]'
                            }

                            return (
                                <motion.button
                                    key={idx}
                                    whileTap={!isSubmitted ? { scale: 0.95 } : {}}
                                    disabled={isSubmitted}
                                    onClick={() => handleAnswer(idx)}
                                    className={`
                                 p-4 rounded-xl border-2 text-center font-bold text-lg transition-all relative overflow-hidden
                                 ${stateClass}
                               `}
                                >
                                    <span className="relative z-10">{opt}</span>
                                    {isSelected && !isSubmitted && (
                                        <motion.div
                                            layoutId="glow"
                                            className="absolute inset-0 bg-white/20"
                                        />
                                    )}
                                </motion.button>
                            )
                        })}
                    </div>

                    {/* Social Actions */}
                    <div className="flex justify-between items-center max-w-md mx-auto w-full pt-4 border-t border-white/10">
                        <div className="flex gap-4">
                            <button className="text-white hover:scale-110 transition-transform">
                                <Heart size={28} />
                            </button>
                            <button className="text-white hover:scale-110 transition-transform -rotate-12">
                                <Instagram size={28} />
                            </button>
                        </div>

                        <button className="bg-white text-black px-6 py-2 rounded-full font-bold text-sm flex items-center gap-2 hover:bg-gray-200 transition-colors">
                            Share to Story <ArrowLeft size={16} className="rotate-180" />
                        </button>
                    </div>

                    {/* Explanation Overlay */}
                    <AnimatePresence>
                        {isSubmitted && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-indigo-600/90 backdrop-blur-xl p-4 rounded-2xl border border-indigo-400/30 mt-4 max-w-md mx-auto w-full"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="bg-white/20 p-2 rounded-full">
                                        <CheckCircle size={20} className="text-white" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-white mb-1">Did you know?</p>
                                        <p className="text-indigo-100 text-sm leading-relaxed">{currentQuestion.explanation}</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Host Next Button (Floating) */}
                    {!initialParticipant && (
                        <div className="fixed bottom-6 right-6 z-50">
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={handleNext}
                                className="bg-white text-indigo-600 w-16 h-16 rounded-full flex items-center justify-center shadow-2xl border-4 border-indigo-600/20"
                            >
                                <ArrowLeft size={28} className="rotate-180 font-bold" />
                            </motion.button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
