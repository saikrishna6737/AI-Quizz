import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import LobbyClient from './client'

export default async function LobbyPage({ params }) {
    const { id } = await params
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
    if (session.status !== 'lobby') redirect(`/game/play/${id}`)

    // Fetch initial participants
    const { data: participants } = await supabase
        .from('participants')
        .select('*')
        .eq('session_id', id)

    // Check if current user is participant or host
    const isHost = session.host_id === user.id
    const isParticipant = participants.some(p => p.user_id === user.id)

    if (!isHost && !isParticipant) {
        // If just viewing link but not joined, functionality to auto-join could go here
        // For now, redirect to join page (which we haven't built yet, so assume dashboard)
        redirect('/dashboard')
    }

    return (
        <LobbyClient
            session={session}
            initialParticipants={participants}
            user={user}
        />
    )
}
