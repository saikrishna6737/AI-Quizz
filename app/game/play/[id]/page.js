import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import GameClient from './client'

export default async function GamePage({ params }) {
    const { id } = await params // `params` must be awaited in latest Next.js versions if accessing properties, though usually sync in server components, safest to await if passed as promise
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    // Fetch session
    const { data: session } = await supabase
        .from('sessions')
        .select('*')
        .eq('id', id)
        .single()

    if (!session) notFound()
    if (session.status === 'lobby') redirect(`/game/lobby/${id}`)

    // Fetch Quiz
    const { data: quiz } = await supabase
        .from('quizzes')
        .select('*')
        .eq('id', session.quiz_id)
        .single()

    // Fetch current user participant record
    const { data: participant } = await supabase
        .from('participants')
        .select('*')
        .eq('session_id', id)
        .eq('user_id', user.id)
        .single()

    return (
        <GameClient
            session={session}
            initialParticipant={participant} // undefined if host only
            quiz={quiz}
        />
    )
}
