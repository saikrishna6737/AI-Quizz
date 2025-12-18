'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Users, Play, Copy } from 'lucide-react'
import { startGameAction } from '@/app/actions/game/session'

export default function LobbyClient({ session, initialParticipants, user }) {
    const [participants, setParticipants] = useState(initialParticipants)
    const supabase = createClient()
    const router = useRouter()
    const isHost = session.host_id === user.id

    useEffect(() => {
        // Listen for new participants
        const channel = supabase
            .channel('lobby')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'participants',
                    filter: `session_id=eq.${session.id}`,
                },
                (payload) => {
                    setParticipants((current) => [...current, payload.new])
                }
            )
            .subscribe()

        // Listen for game start (status change)
        const sessionChannel = supabase
            .channel('session_status')
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'sessions',
                    filter: `id=eq.${session.id}`
                },
                (payload) => {
                    if (payload.new.status === 'active') {
                        router.push(`/game/play/${session.id}`)
                    }
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
            supabase.removeChannel(sessionChannel)
        }
    }, [session.id, supabase, router])

    const copyCode = () => {
        navigator.clipboard.writeText(session.code)
        alert('Code copied!')
    }

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
            <div className="max-w-4xl w-full space-y-8">
                {/* Header */}
                <div className="text-center space-y-4">
                    <h1 className="text-4xl font-bold text-white tracking-tight">Game Lobby</h1>
                    <div className="inline-block bg-slate-900 border border-slate-800 rounded-xl p-6 relative group">
                        <p className="text-sm text-slate-400 uppercase tracking-widest mb-1">Join Code</p>
                        <div className="flex items-center gap-4 justify-center">
                            <span className="text-6xl font-mono font-bold text-indigo-400 tracking-wider">
                                {session.code}
                            </span>
                            <button
                                onClick={copyCode}
                                className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                            >
                                <Copy size={24} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Players Grid */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 min-h-[300px]">
                    <div className="flex items-center gap-2 mb-6 text-slate-400">
                        <Users size={20} />
                        <span className="font-medium">{participants.length} Players Waiting...</span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {participants.map((p) => (
                            <div
                                key={p.id}
                                className="bg-slate-800 p-4 rounded-lg text-center font-medium text-white animate-in zoom-in duration-300"
                            >
                                {p.display_name}
                            </div>
                        ))}
                        {participants.length === 0 && (
                            <div className="col-span-full text-center text-slate-500 py-10">
                                Share the code to invite players!
                            </div>
                        )}
                    </div>
                </div>

                {/* Controls */}
                {isHost ? (
                    <form action={async () => await startGameAction(session.id)} className="text-center">
                        <button
                            type="submit"
                            className="bg-green-600 hover:bg-green-500 text-white text-xl font-bold py-4 px-12 rounded-full shadow-lg hover:shadow-green-500/20 transition-all flex items-center gap-3 mx-auto"
                        >
                            <Play size={28} fill="currentColor" />
                            Start Game
                        </button>
                    </form>
                ) : (
                    <div className="text-center text-slate-400 animate-pulse">
                        Waiting for host to start...
                    </div>
                )}
            </div>
        </div>
    )
}
