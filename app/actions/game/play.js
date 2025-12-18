'use server'

import { createClient } from '@/lib/supabase/server'

export async function submitAnswerAction(participantId, questionIndex, selectedOption, timeTaken) {
    const supabase = await createClient()

    // Verify answer is correct (fetch quiz via session-participant link)
    // For efficiency, we might want to store current question in session or trust client for demo
    // But strictly, we should fetch:

    const { data: participant } = await supabase
        .from('participants')
        .select('session_id, user_id, session:sessions(quiz_id)')
        .eq('id', participantId)
        .single()

    if (!participant) return { error: 'Invalid participant' }

    const { data: quiz } = await supabase
        .from('quizzes')
        .select('questions')
        .eq('id', participant.session.quiz_id)
        .single()

    let questions = quiz.questions
    if (typeof questions === 'string') questions = JSON.parse(questions)

    const isCorrect = questions[questionIndex].correct_index === selectedOption

    // Insert Answer
    const { error } = await supabase
        .from('answers')
        .insert({
            participant_id: participantId,
            question_index: questionIndex,
            selected_option: selectedOption,
            is_correct: isCorrect,
            time_taken_ms: timeTaken
        })

    if (error) {
        console.error(error)
        return { error: 'Failed to submit answer' }
    }

    // Update Score if correct
    if (isCorrect) {
        // Simple scoring: 1000 pts base + speed bonus
        const score = 1000 + Math.max(0, 1000 - (timeTaken / 10))

        await supabase.rpc('increment_score', {
            row_id: participantId,
            amount: Math.round(score)
        })
        // Note: We need to create this RPC or just do a standard update for now
        // Standard update race condition prone but okay for demo:
        const { data: p } = await supabase.from('participants').select('score').eq('id', participantId).single()
        await supabase.from('participants').update({ score: p.score + Math.round(score) }).eq('id', participantId)
    }

    return { success: true, isCorrect }
}

export async function nextQuestionAction(sessionId, nextIndex) {
    const supabase = await createClient()
    await supabase
        .from('sessions')
        .update({ current_question_index: nextIndex })
        .eq('id', sessionId)
}

export async function endGameAction(sessionId) {
    const supabase = await createClient()
    await supabase
        .from('sessions')
        .update({ status: 'finished' })
        .eq('id', sessionId)
}
