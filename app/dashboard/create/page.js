'use client'

import { generateQuizAction } from '@/app/actions/quiz'
import { useFormStatus } from 'react-dom'
import { Loader2, Wand2 } from 'lucide-react'
import { useState } from 'react'

function SubmitButton() {
    const { pending } = useFormStatus()

    return (
        <button
            type="submit"
            disabled={pending}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-3 px-4 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {pending ? (
                <>
                    <Loader2 className="animate-spin" />
                    <span>Generating Magic...</span>
                </>
            ) : (
                <>
                    <Wand2 size={20} />
                    <span>Generate Quiz</span>
                </>
            )}
        </button>
    )
}

export default function CreateQuizPage() {
    const [error, setError] = useState('')
    const [activeTab, setActiveTab] = useState('Topic')

    async function clientAction(formData) {
        setError('')
        const result = await generateQuizAction(formData)
        if (result?.error) {
            setError(result.error)
        }
    }

    return (
        <div className="max-w-2xl mx-auto pt-10">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-xl">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-500/10 text-indigo-400 mb-4">
                        <Wand2 size={24} />
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">Create New Quiz</h1>
                    <p className="text-slate-400">
                        Enter a topic and let our AI generate a unique quiz for your students.
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="flex gap-4 border-b border-slate-800 pb-1">
                        {['Topic', 'URL', 'PDF'].map((type) => (
                            <button
                                key={type}
                                type="button"
                                className={`pb-3 px-2 text-sm font-medium transition-colors relative
                  ${activeTab === type ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'}
                `}
                                onClick={() => setActiveTab(type)}
                            >
                                {type}
                                {activeTab === type && (
                                    <span className="absolute bottom-[-1px] left-0 w-full h-0.5 bg-indigo-500 rounded-full" />
                                )}
                            </button>
                        ))}
                    </div>

                    <form action={clientAction} className="space-y-6">
                        <input type="hidden" name="type" value={activeTab.toLowerCase()} />

                        {activeTab === 'Topic' && (
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Topic
                                </label>
                                <input
                                    name="topic"
                                    type="text"
                                    required
                                    placeholder="e.g. Quantum Physics, Roman History..."
                                    className="w-full bg-slate-950 border border-slate-800 rounded-md px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                />
                            </div>
                        )}

                        {activeTab === 'URL' && (
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Web Page URL
                                </label>
                                <input
                                    name="url"
                                    type="url"
                                    required
                                    placeholder="https://en.wikipedia.org/wiki/Artificial_intelligence"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-md px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                />
                            </div>
                        )}

                        {activeTab === 'PDF' && (
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Upload PDF Document
                                </label>
                                <div className="border-2 border-dashed border-slate-800 rounded-lg p-8 text-center hover:border-indigo-500/50 transition-colors bg-slate-950">
                                    <input
                                        name="file"
                                        type="file"
                                        accept=".pdf"
                                        required
                                        className="block w-full text-sm text-slate-400
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-full file:border-0
                      file:text-sm file:font-semibold
                      file:bg-indigo-500/10 file:text-indigo-400
                      hover:file:bg-indigo-500/20
                      cursor-pointer"
                                    />
                                    <p className="mt-2 text-xs text-slate-500">
                                        Max size: 10MB. Text-based PDFs only.
                                    </p>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-400 text-sm text-center">
                                {error}
                            </div>
                        )}

                        <SubmitButton />
                    </form>
                </div>
            </div>
        </div>
    )
}
