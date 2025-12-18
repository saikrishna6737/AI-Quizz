"use client";
import { useState } from "react";

export default function StudentPage() {
    // States: 'login' | 'quiz' | 'result'
    const [stage, setStage] = useState('login');
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [error, setError] = useState("");

    const [quizData, setQuizData] = useState(null);
    const [currentQ, setCurrentQ] = useState(0);
    const [score, setScore] = useState(0);
    const [selected, setSelected] = useState(null);

    const joinQuiz = async (e) => {
        e.preventDefault();
        setError("");
        if (!name || !code) return;

        try {
            // 1. Join request
            const joinRes = await fetch(`/api/quiz/${code}/join`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });
            const joinData = await joinRes.json();

            if (!joinData.success) {
                setError(joinData.error || "Failed to join");
                return;
            }

            // 2. Get Quiz Data
            const quizRes = await fetch(`/api/quiz/${code}`);
            const quizDataFull = await quizRes.json();

            setQuizData(quizDataFull.quiz);
            setStage('quiz');

        } catch (err) {
            setError("Connection error");
        }
    };

    const handleAnswer = (optionIndex) => {
        setSelected(optionIndex);
    };

    const nextQuestion = async () => {
        let newScore = score;
        if (selected === quizData.questions[currentQ].correct) {
            newScore = score + 10; // 10 points per question
            setScore(newScore);
        }

        const nextQ = currentQ + 1;
        if (nextQ < quizData.questions.length) {
            setCurrentQ(nextQ);
            setSelected(null);
        } else {
            await submitScore(newScore);
        }
    };

    const submitScore = async (finalScore) => {
        try {
            await fetch(`/api/quiz/${code}/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, score: finalScore })
            });
            setStage('result');
        } catch (err) {
            console.error("Failed to submit score");
        }
    };

    if (stage === 'login') {
        return (
            <div className="container" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div className="glass-panel" style={{ padding: "3rem", width: "100%", maxWidth: "500px", textAlign: "center" }}>
                    <h1 style={{ marginBottom: "2rem" }}>Student Join</h1>
                    {error && <div style={{ color: "var(--error)", marginBottom: "1rem" }}>{error}</div>}
                    <form onSubmit={joinQuiz} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                        <input
                            type="text" placeholder="Game Code (e.g. 1234)"
                            value={code} onChange={e => setCode(e.target.value)}
                            style={{ padding: "1rem", borderRadius: "0.5rem", border: "1px solid var(--glass-border)", background: "rgba(15, 23, 42, 0.5)", color: "white" }}
                        />
                        <input
                            type="text" placeholder="Your Name"
                            value={name} onChange={e => setName(e.target.value)}
                            style={{ padding: "1rem", borderRadius: "0.5rem", border: "1px solid var(--glass-border)", background: "rgba(15, 23, 42, 0.5)", color: "white" }}
                        />
                        <button type="submit" className="btn-primary">Join Class</button>
                    </form>
                </div>
            </div>
        );
    }

    if (stage === 'result') {
        return (
            <div className="container" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div className="glass-panel" style={{ padding: "3rem", textAlign: "center" }}>
                    <h1>Quiz Complete! 🌟</h1>
                    <p style={{ fontSize: "1.5rem", margin: "2rem 0" }}>You scored: <strong style={{ color: "var(--primary)" }}>{score}</strong></p>
                    <div style={{ color: "var(--secondary)" }}>Check the teacher's board to see your rank!</div>
                    <button onClick={() => window.location.href = '/student'} className="btn-primary" style={{ marginTop: "2rem" }}>Exit</button>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ minHeight: "100vh", paddingTop: "4rem" }}>
            <div className="glass-panel" style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2rem" }}>
                    <span style={{ color: "var(--secondary)" }}>Player: {name}</span>
                    <span style={{ color: "var(--primary)" }}>Q{currentQ + 1}/{quizData.questions.length}</span>
                </div>

                <h2 style={{ fontSize: "1.5rem", marginBottom: "2rem" }}>{quizData.questions[currentQ].question}</h2>

                <div style={{ display: "grid", gap: "1rem", marginBottom: "2rem" }}>
                    {quizData.questions[currentQ].options.map((opt, idx) => (
                        <button key={idx} onClick={() => handleAnswer(idx)}
                            style={{
                                padding: "1rem", textAlign: "left", borderRadius: "0.5rem",
                                border: selected === idx ? "1px solid var(--primary)" : "1px solid var(--glass-border)",
                                background: selected === idx ? "rgba(139, 92, 246, 0.1)" : "rgba(30, 41, 59, 0.4)",
                                color: "white", cursor: "pointer"
                            }}
                        >
                            {opt}
                        </button>
                    ))}
                </div>

                <div style={{ textAlign: "right" }}>
                    <button className="btn-primary" onClick={nextQuestion} disabled={selected === null}>
                        {currentQ + 1 === quizData.questions.length ? "Submit Quiz" : "Next"}
                    </button>
                </div>
            </div>
        </div>
    );
}
