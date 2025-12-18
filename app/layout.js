import './globals.css';

export const metadata = {
  title: 'AI Quiz Genie',
  description: 'Generate quizzes on any topic instantly with AI.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
