"use client";
import { useState, useEffect } from "react";

export default function TeacherPage() {
    const [topic, setTopic] = useState("");
    const [gameCode, setGameCode] = useState(null);
    const [loading, setLoading] = useState(false);
    const [students, setStudents] = useState([]);

    // Polling for updates when game is active
    useEffect(() => {
        let interval;
        if (gameCode) {
            interval = setInterval(fetchGameStatus, 2000);
        }
        return () => clearInterval(interval);
    }, [gameCode]);

    const fetchGameStatus = async () => {
        try {
            const res = await fetch(`/api/quiz/${gameCode}`);
            const data = await res.json();
            if (data.quiz) {
                // Sort students by score descending
                const sortedStudents = [...data.quiz.students].sort((a, b) => b.score - a.score);
                setStudents(sortedStudents);
            }
        } catch (error) {
            console.error("Failed to fetch status", error);
        }
    };

    const createQuiz = async (e) => {
        e.preventDefault();
        if (!topic.trim()) return;
        setLoading(true);

        try {
            const res = await fetch('/api/quiz/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic })
            });
            const data = await res.json();
            if (data.success) {
                setGameCode(data.code);
                fetchGameStatus(); // Initial fetch
            }
        } catch (error) {
            alert("Failed to create quiz");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ minHeight: "100vh", paddingTop: "4rem" }}>
            {!gameCode ? (
                <div className="glass-panel" style={{ maxWidth: "600px", margin: "0 auto", padding: "3rem", textAlign: "center" }}>
                    <h1 style={{ marginBottom: "2rem" }}>Create Class Quiz</h1>
                    <form onSubmit={createQuiz} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                        <input
                            type="text"
                            placeholder="Enter Quiz Topic (e.g. World Capitals)..."
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            style={{
                                width: "100%", padding: "1rem", borderRadius: "0.5rem",
                                border: "1px solid var(--glass-border)", background: "rgba(15, 23, 42, 0.5)",
                                color: "white", fontSize: "1.1rem"
                            }}
                        />
                        <button type="submit" className="btn-primary" disabled={loading} style={{ fontSize: "1.2rem" }}>
                            {loading ? "Generating..." : "Generate Code 🚀"}
                        </button>
                    </form>
                </div>
            ) : (
                <div className="glass-panel" style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
                    <div style={{ textAlign: "center", marginBottom: "3rem", borderBottom: "1px solid var(--glass-border)", paddingBottom: "2rem" }}>
                        <p style={{ color: "var(--secondary)", marginBottom: "0.5rem" }}>JOIN CODE</p>
                        <h1 style={{ fontSize: "5rem", letterSpacing: "0.5rem", color: "var(--primary)" }}>{gameCode}</h1>
                        <p style={{ marginTop: "1rem" }}>Topic: {topic}</p>
                    </div>

                    <div>
                        <h2 style={{ marginBottom: "1.5rem" }}>Live Leaderboard ({students.length} students)</h2>

                        {students.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "3rem", color: "var(--secondary)", border: "2px dashed var(--glass-border)", borderRadius: "1rem" }}>
                                Waiting for students to join...
                            </div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                                {students.map((student, index) => (
                                    <div key={index} style={{
                                        display: "flex", alignItems: "center", padding: "1rem",
                                        background: index === 0 ? "rgba(255, 215, 0, 0.1)" : "rgba(30, 41, 59, 0.6)",
                                        border: index === 0 ? "1px solid rgba(255, 215, 0, 0.5)" : "1px solid var(--glass-border)",
                                        borderRadius: "0.5rem"
                                    }}>
                                        <div style={{
                                            width: "2.5rem", height: "2.5rem", borderRadius: "50%",
                                            background: index === 0 ? "#fbbf24" : "var(--secondary)",
                                            color: index === 0 ? "black" : "white",
                                            display: "flex", justifyContent: "center", alignItems: "center", fontWeight: "bold", marginRight: "1rem"
                                        }}>
                                            #{index + 1}
                                        </div>
                                        <div style={{ flex: 1, fontSize: "1.2rem", fontWeight: "bold" }}>{student.name}</div>
                                        <div style={{ fontSize: "1.2rem", color: "var(--primary)" }}>{student.score} pts</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
