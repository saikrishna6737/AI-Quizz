'use server'

import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import * as cheerio from 'cheerio'
const pdf = require('pdf-parse')

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

export async function generateQuizAction(formData) {
    const type = formData.get('type') // 'topic', 'url', 'pdf'
    let contextContent = ''
    let topic = ''

    if (!process.env.GEMINI_API_KEY) {
        return { error: 'Gemini API Key is missing.' }
    }

    try {
        // 1. Extract Content
        if (!type || type === 'topic') {
            topic = formData.get('topic')
            if (!topic) return { error: 'Topic is required' }
            contextContent = `topic: "${topic}"`
        } else if (type === 'url') {
            const url = formData.get('url')
            if (!url) return { error: 'URL is required' }
            topic = `Web Page: ${url}`

            try {
                const res = await fetch(url)
                if (!res.ok) throw new Error('Failed to fetch URL')
                const html = await res.text()
                const $ = cheerio.load(html)

                // Extract text from paragraphs and clean it up
                contextContent = $('p').map((i, el) => $(el).text()).get().join('\n')
                contextContent = contextContent.slice(0, 30000) // Limit context to avoid token limits

                if (contextContent.length < 50) throw new Error('Not enough text content found on page')
            } catch (e) {
                console.error("URL Fetch Error", e)
                return { error: 'Failed to read content from URL. Ensure it is public.' }
            }

        } else if (type === 'pdf') {
            const file = formData.get('file')
            if (!file || file.size === 0) return { error: 'PDF file is required' }

            topic = file.name

            try {
                const arrayBuffer = await file.arrayBuffer()
                const buffer = Buffer.from(arrayBuffer)
                const data = await pdf(buffer)
                contextContent = data.text.slice(0, 30000) // Limit context

                if (contextContent.length < 50) throw new Error('Could not extract text from PDF')
            } catch (e) {
                console.error("PDF Parse Error", e)
                return { error: 'Failed to parse PDF file.' }
            }
        }

        // 2. Generate with AI
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

        const prompt = `Generate 10 multiple choice questions based on the following content.
    
    Content:
    """
    ${contextContent}
    """
    
    Return ONLY a raw JSON array (no markdown code blocks) with objects having the following structure:
    {
        "content": string (the question text),
        "options": string[] (array of 4 distinct options),
        "correct_index": number (index 0-3 of the correct option),
        "explanation": string (brief explanation of the correct answer)
    }`

        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()

        // Clean up markdown if present
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim()
        let questions;
        try {
            questions = JSON.parse(jsonStr)
        } catch (e) {
            console.error("JSON Parse Error", text)
            return { error: 'AI generated invalid JSON. Please try again.' }
        }

        // Save to Supabase
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) throw new Error('User not authenticated')

        const { data: quiz, error: insertError } = await supabase
            .from('quizzes')
            .insert({
                creator_id: user.id,
                topic: topic.slice(0, 255),
                source_type: (!type || type === 'topic') ? 'text' : type,
                source_content: type === 'url' ? formData.get('url') : topic,
                questions: questions,
                status: 'ready'
            })
            .select()
            .single()

        if (insertError) throw insertError

    } catch (error) {
        console.error('Quiz Generation Error:', error)
        return { error: error.message || 'Failed to generate quiz. Please try again.' }
    }

    revalidatePath('/dashboard')
    redirect('/dashboard')
}
