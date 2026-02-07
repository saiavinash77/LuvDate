
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Quiz, Attempt, MatchType, QuizTheme } from '../types';
import { Button } from '../components/Button';
import { MATCH_TYPES, THEME_CONFIGS } from '../constants';
import { fetchQuizById } from '../services/supabaseService';
import confetti from 'canvas-confetti';

interface PlayQuizViewProps {
  quizzes: Quiz[];
  onComplete: (attempt: Attempt) => void;
}

export const PlayQuizView: React.FC<PlayQuizViewProps> = ({ quizzes, onComplete }) => {
  const { quizId } = useParams<{ quizId: string }>();
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [playerName, setPlayerName] = useState('');
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [result, setResult] = useState<{ score: number, percentage: number, match: MatchType | null }>({
    score: 0,
    percentage: 0,
    match: null
  });

  useEffect(() => {
    const getQuiz = async () => {
      if (!quizId) {
        setError("Invalid link. The Quiz ID is missing.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      
      try {
        const existing = quizzes.find(q => q.id === quizId);
        if (existing) {
          setActiveQuiz(existing);
          setLoading(false);
          return;
        }

        const fetched = await fetchQuizById(quizId);
        if (fetched) {
          setActiveQuiz(fetched);
        } else {
          setError("LuvDate not found in the cloud.");
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setError("Network error connecting to LuvDate.");
      } finally {
        setLoading(false);
      }
    };
    getQuiz();
  }, [quizId, quizzes]);

  const theme = activeQuiz?.theme || QuizTheme.PINK_ROMANCE;
  const config = THEME_CONFIGS[theme];

  useEffect(() => {
    if (activeQuiz) {
        document.body.style.background = config.bg;
    }
    return () => {
        document.body.style.background = '';
    }
  }, [activeQuiz, config]);

  const fireConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: theme === QuizTheme.MIDNIGHT_CRUSH ? ['#c026d3', '#a21caf', '#701a75'] : ['#f472b6', '#fb7185', '#db2777']
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-6">
        <div className="w-16 h-16 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin"></div>
        <p className="brand-font text-2xl text-pink-600 animate-pulse">Summoning your LuvDate...</p>
      </div>
    );
  }

  if (error || !activeQuiz) {
    return (
      <div className="max-w-xl mx-auto space-y-6 px-4 py-12">
        <div className="text-center py-16 bg-white rounded-[3rem] shadow-2xl border border-pink-100 px-10 animate-in fade-in duration-500">
            <div className="text-6xl mb-6">🏜️</div>
            <h2 className="text-3xl font-bold text-slate-800 brand-font">Quiz Not Reachable</h2>
            <p className="text-slate-600 mt-4 text-lg leading-relaxed">{error}</p>
            <div className="mt-8 flex flex-col gap-3">
                <Button onClick={() => window.location.reload()}>Retry Connection</Button>
                <Link to="/"><Button variant="outline">Create Your Own</Button></Link>
            </div>
        </div>

        <div className="bg-white/50 backdrop-blur-sm p-6 rounded-3xl border border-white text-xs text-slate-500 space-y-4 shadow-sm">
            <h3 className="font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 bg-pink-500 rounded-full"></span> 
                Fix for Creators
            </h3>
            <p>If you just created this, your Supabase Database might not have the <b>'quizzes'</b> table yet.</p>
            <ol className="list-decimal list-inside space-y-2 font-medium">
                <li>Go to your Supabase SQL Editor.</li>
                <li>Create the <code className="bg-slate-100 px-1 rounded">quizzes</code> table.</li>
                <li>Ensure <b>Public Read</b> policies are enabled!</li>
            </ol>
        </div>
      </div>
    );
  }

  const handleStart = () => {
    if (!playerName.trim()) return alert("Enter your name! ✨");
    setStarted(true);
  };

  const handleAnswer = (idx: number) => {
    const newAnswers = [...answers, idx];
    setAnswers(newAnswers);

    if (currentIdx < activeQuiz.questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      const correctCount = newAnswers.reduce((acc, ans, i) => {
        return acc + (ans === activeQuiz.questions[i].correctIndex ? 1 : 0);
      }, 0);
      const percentage = Math.round((correctCount / activeQuiz.questions.length) * 100);
      const match = MATCH_TYPES.find(m => percentage >= m.minScore) || MATCH_TYPES[MATCH_TYPES.length - 1];

      const attempt: Attempt = {
        id: Math.random().toString(36).substr(2, 9),
        quizId: activeQuiz.id,
        playerName,
        score: correctCount,
        percentage,
        timestamp: Date.now(),
        answers: newAnswers
      };

      onComplete(attempt);
      setResult({ score: correctCount, percentage, match });
      setFinished(true);
      if (percentage > 50) fireConfetti();
    }
  };

  if (finished) {
    return (
      <div className={`${config.card} backdrop-blur-2xl rounded-[3rem] p-10 md:p-16 shadow-2xl border border-white/20 text-center space-y-10 animate-in fade-in slide-in-from-bottom-12 duration-700`}>
        <div className="space-y-6">
          <div className="text-8xl animate-bounce">{result.match?.emoji}</div>
          <h2 className={`text-5xl font-black ${config.text} leading-tight`}>{result.match?.label}</h2>
          <p className={`text-2xl ${config.text} opacity-80 max-w-lg mx-auto leading-relaxed italic brand-font`}>{result.match?.description}</p>
        </div>

        <div className="relative py-12">
            <div className="absolute inset-0 flex items-center justify-center opacity-10">
                <span className="text-[12rem]">🤝</span>
            </div>
            <div className="relative z-10 space-y-2">
                <div className={`text-sm font-bold ${config.accent} uppercase tracking-[0.2em]`}>Bond Strength</div>
                <div className={`text-7xl font-black ${config.accent} drop-shadow-sm`}>{result.percentage}%</div>
                <div className={`text-xl font-bold ${config.accent} opacity-70`}>Score: {result.score} / {activeQuiz.questions.length}</div>
            </div>
        </div>

        <div className="space-y-4 pt-8 border-t border-white/20">
            <Link to="/create">
                <Button variant="primary" size="lg" className={`w-full ${config.primary}`}>Create Your Own LuvDate 🚀</Button>
            </Link>
        </div>
      </div>
    );
  }

  if (!started) {
    return (
      <div className={`${config.card} backdrop-blur-2xl rounded-[3rem] p-12 shadow-2xl border border-white/20 text-center space-y-10 max-w-xl mx-auto animate-in zoom-in duration-500`}>
        <div className="space-y-4">
          <div className="text-6xl mb-4">✨</div>
          <h2 className={`text-4xl font-black ${config.text}`}>Connect with {activeQuiz.creatorName}</h2>
          <p className={`text-xl ${config.text} opacity-70 font-medium`}>See how well you know {activeQuiz.creatorName}. Ready?</p>
        </div>

        <div className="space-y-6">
          <div className="text-left">
            <label className={`block text-xs font-bold ${config.text} opacity-50 uppercase tracking-widest mb-3 ml-1`}>Your Name</label>
            <input 
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="e.g. Romeo"
              className={`w-full bg-white/20 border-2 border-white/40 p-6 rounded-2xl text-2xl font-black ${config.text} focus:ring-4 focus:ring-white/10 outline-none transition-all placeholder:text-slate-500 placeholder:opacity-50`}
            />
          </div>
          <Button onClick={handleStart} size="lg" className={`w-full text-xl py-6 rounded-2xl shadow-xl ${config.primary}`}>
            Start Quiz
          </Button>
        </div>
      </div>
    );
  }

  const q = activeQuiz.questions[currentIdx];
  const progress = ((currentIdx + 1) / activeQuiz.questions.length) * 100;

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-in slide-in-from-right duration-300">
      <div className="flex items-center gap-4">
        <div className="text-2xl">💫</div>
        <div className="flex-1 bg-white/10 h-4 rounded-full overflow-hidden shadow-inner border border-white/10">
            <div 
            className={`h-full ${config.primary} transition-all duration-500 ease-out relative`} 
            style={{ width: `${progress}%` }} 
            >
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
            </div>
        </div>
        <div className={`font-bold text-sm tracking-tighter ${config.text}`}>
            {currentIdx + 1}/{activeQuiz.questions.length}
        </div>
      </div>

      <div className={`${config.card} backdrop-blur-xl rounded-[2.5rem] p-10 md:p-12 shadow-2xl border border-white/20 space-y-10`}>
        <div className="space-y-4">
          <span className={`text-xs font-black px-3 py-1.5 rounded-full uppercase tracking-[0.15em] border border-white/20 ${config.text} bg-white/5`}>
            {q.category}
          </span>
          <h2 className={`text-3xl md:text-4xl font-black ${config.text} leading-tight`}>{q.text}</h2>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {q.options.map((opt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleAnswer(i)}
              className={`w-full p-6 rounded-3xl border-2 border-white/10 bg-white/5 hover:bg-white/20 transition-all duration-300 text-left font-bold ${config.text} group flex items-center gap-6`}
            >
              <span className={`w-12 h-12 rounded-2xl bg-white/10 border-2 border-white/20 flex items-center justify-center text-xl font-black opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all shadow-sm`}>
                {String.fromCharCode(65 + i)}
              </span>
              <span className="text-lg md:text-xl flex-1">{opt}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
