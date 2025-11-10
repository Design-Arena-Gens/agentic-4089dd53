import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'GTM Agent',
  description: 'Go-To-Market AI Agent to launch your product',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">
        <div className="container py-8">
          <header className="mb-8">
            <h1 className="text-2xl font-bold">Go To Market AI Agent</h1>
            <p className="text-gray-600">Plan, craft, and launch with AI-backed templates or your own key.</p>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
