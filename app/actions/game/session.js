'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

// Helper to generate 6-digit code
function generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function createSessionAction(quizId) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Unauthorized' }

    // Create session
    const code = generateCode()

    const { data: session, error } = await supabase
        .from('sessions')
        .insert({
            quiz_id: quizId,
            host_id: user.id,
            code: code,
            status: 'lobby'
        })
        .select()
        .single()

    if (error) {
        console.error('Create Session Error:', error)
        return { error: 'Failed to create session' }
    }

    // Redirect host to lobby
    redirect(`/game/lobby/${session.id}`)
}

export async function joinSessionAction(formData) {
    const code = formData.get('code')
    const name = formData.get('name')

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Please login to join' }

    // Find session
    const { data: session } = await supabase
        .from('sessions')
        .select('id, status')
        .eq('code', code)
        .single()

    if (!session) return { error: 'Invalid Game Code' }
    if (session.status !== 'lobby') return { error: 'Game has already started or finished' }

    // Add participant
    const { error: joinError } = await supabase
        .from('participants')
        .insert({
            session_id: session.id,
            user_id: user.id,
            display_name: name || user.email.split('@')[0]
        })

    if (joinError) {
        // Check if unique violation (already joined)
        if (joinError.code === '23505') {
            redirect(`/game/lobby/${session.id}`)
        }
        return { error: 'Failed to join session' }
    }

    redirect(`/game/lobby/${session.id}`)
}

export async function startGameAction(sessionId) {
    const supabase = await createClient()
    const { error } = await supabase
        .from('sessions')
        .update({ status: 'active' })
        .eq('id', sessionId)

    if (error) return { error: 'Failed to start game' }

    redirect(`/game/play/${sessionId}`)
}
