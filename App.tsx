
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Quiz, Attempt } from './types';
import { LandingView } from './views/LandingView';
import { CreateQuizView } from './views/CreateQuizView';
import { PlayQuizView } from './views/PlayQuizView';
import { ResultsView } from './views/ResultsView';
import { 
  saveQuizToSupabase, 
  saveAttemptToSupabase, 
  fetchQuizzesFromSupabase, 
  fetchAttemptsFromSupabase,
  checkSupabaseConnection
} from './services/supabaseService';

const App: React.FC = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  useEffect(() => {
    const initData = async () => {
      // Check if Supabase is actually reachable/configured
      const healthy = await checkSupabaseConnection();
      setIsConnected(healthy);

      try {
        const [sq, sa] = await Promise.all([
          fetchQuizzesFromSupabase(),
          fetchAttemptsFromSupabase()
        ]);
        
        const localQuizzes = JSON.parse(localStorage.getItem('luvdate_quizzes') || '[]');
        const localAttempts = JSON.parse(localStorage.getItem('luvdate_attempts') || '[]');
        
        const quizMap = new Map();
        [...localQuizzes, ...sq].forEach(q => quizMap.set(q.id, q));
        const finalQuizzes = Array.from(quizMap.values());

        const attemptMap = new Map();
        [...localAttempts, ...sa].forEach(a => attemptMap.set(a.id, a));
        const finalAttempts = Array.from(attemptMap.values());

        setQuizzes(finalQuizzes);
        setAttempts(finalAttempts);
      } catch (e) {
        console.error("Sync failed", e);
        setQuizzes(JSON.parse(localStorage.getItem('luvdate_quizzes') || '[]'));
        setAttempts(JSON.parse(localStorage.getItem('luvdate_attempts') || '[]'));
      }
    };
    initData();
  }, []);

  useEffect(() => {
    localStorage.setItem('luvdate_quizzes', JSON.stringify(quizzes));
  }, [quizzes]);

  useEffect(() => {
    localStorage.setItem('luvdate_attempts', JSON.stringify(attempts));
  }, [attempts]);

  const addQuiz = async (quiz: Quiz) => {
    setQuizzes(prev => [...prev, quiz]);
    await saveQuizToSupabase(quiz);
  };

  const addAttempt = async (attempt: Attempt) => {
    setAttempts(prev => [...prev, attempt]);
    await saveAttemptToSupabase(attempt);
  };

  return (
    <Router>
      <div className="max-w-4xl mx-auto px-4 py-8 min-h-screen flex flex-col">
        <header className="mb-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-pink-600 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-pink-200 group-hover:rotate-12 transition-transform">
              L
            </div>
            <span className="text-3xl font-bold text-slate-800 brand-font">LuvDate</span>
          </Link>
          
          {isConnected === false && (
            <div className="text-[10px] bg-red-100 text-red-600 px-2 py-1 rounded-full font-bold uppercase tracking-widest border border-red-200">
              Database Offline ⚠️
            </div>
          )}
        </header>

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingView />} />
            <Route path="/create" element={<CreateQuizView onSave={addQuiz} />} />
            <Route path="/play/:quizId" element={<PlayQuizView quizzes={quizzes} onComplete={addAttempt} />} />
            <Route path="/results/:quizId" element={<ResultsView quizzes={quizzes} attempts={attempts} />} />
          </Routes>
        </main>

        <footer className="mt-16 pt-8 border-t border-pink-100 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            Cloud Sync Status: 
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]' : isConnected === null ? 'bg-slate-300' : 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.5)]'}`}></span>
          </div>
          <p className="text-slate-400 text-xs">© {new Date().getFullYear()} LuvDate. Build bonds, not just quizzes.</p>
        </footer>
      </div>
    </Router>
  );
};

export default App;
