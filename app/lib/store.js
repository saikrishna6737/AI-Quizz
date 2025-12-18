// Simple in-memory store for demonstration purposes
// In a real app, use a database (Redis, Postgres, etc.)

const globalStore = globalThis;

if (!globalStore.quizzes) {
    globalStore.quizzes = {};
}

export const quizzes = globalStore.quizzes;

export const generateCode = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
};
