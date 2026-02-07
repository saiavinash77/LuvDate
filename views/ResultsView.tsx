
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Quiz, Attempt } from '../types';
import { Button } from '../components/Button';
import { MATCH_TYPES } from '../constants';
import { fetchQuizById, fetchAttemptsByQuizId } from '../services/supabaseService';

interface ResultsViewProps {
  quizzes: Quiz[];
  attempts: Attempt[];
}

export const ResultsView: React.FC<ResultsViewProps> = ({ quizzes, attempts }) => {
  const { quizId } = useParams<{ quizId: string }>();
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [activeAttempts, setActiveAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      if (!quizId) {
        setLoading(false);
        return;
      }

      // Try local state first
      const localQuiz = quizzes.find(q => q.id === quizId);
      const localAttempts = attempts.filter(a => a.quizId === quizId);

      if (localQuiz) {
        setActiveQuiz(localQuiz);
        setActiveAttempts(localAttempts.sort((a, b) => b.timestamp - a.timestamp));
        setLoading(false);
      } else {
        // Fetch from Supabase directly
        const [fetchedQuiz, fetchedAttempts] = await Promise.all([
          fetchQuizById(quizId),
          fetchAttemptsByQuizId(quizId)
        ]);
        
        if (fetchedQuiz) {
          setActiveQuiz(fetchedQuiz);
          setActiveAttempts(fetchedAttempts.sort((a: Attempt, b: Attempt) => b.timestamp - a.timestamp));
        }
        setLoading(false);
      }
    };

    loadData();
  }, [quizId, quizzes, attempts]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <div className="w-12 h-12 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin"></div>
        <p className="brand-font text-2xl text-pink-600 animate-pulse">Fetching Results...</p>
      </div>
    );
  }

  if (!activeQuiz) {
    return (
      <div className="text-center py-20 bg-white rounded-[2.5rem] shadow-2xl border border-pink-100 max-w-lg mx-auto px-10">
        <div className="text-6xl mb-6">🔍</div>
        <h2 className="text-3xl font-bold text-slate-800 brand-font">LuvDate Missing</h2>
        <p className="text-slate-600 mt-4 text-lg">We couldn't find the results for this quiz ID.</p>
        <Link to="/" className="mt-8 inline-block"><Button variant="outline">Back Home</Button></Link>
      </div>
    );
  }

  const avgScore = activeAttempts.length > 0 
    ? Math.round(activeAttempts.reduce((a, b) => a + b.percentage, 0) / activeAttempts.length) 
    : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-pink-50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 brand-font">{activeQuiz.creatorName}'s Dashboard</h2>
            <p className="text-slate-500 font-medium">Tracking connections and soulmate energy.</p>
          </div>
          <div className="flex gap-3">
            <Button size="sm" onClick={() => {
                const url = `${window.location.origin}${window.location.pathname}#/play/${activeQuiz.id}`;
                navigator.clipboard.writeText(url);
                alert("Share link copied! 💘");
            }}>Share Link</Button>
            <Link to="/"><Button variant="outline" size="sm">Home</Button></Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white p-6 rounded-3xl border border-pink-50 text-center shadow-sm">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Plays</div>
            <div className="text-4xl font-black text-pink-600">{activeAttempts.length}</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-pink-50 text-center shadow-sm">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Avg Score</div>
            <div className="text-4xl font-black text-rose-500">{avgScore}%</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-pink-50 text-center shadow-sm">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Questions</div>
            <div className="text-4xl font-black text-emerald-500">{activeQuiz.questions.length}</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-pink-50 text-center shadow-sm">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Type</div>
            <div className="text-xl font-bold text-slate-700 mt-2">{activeQuiz.relationshipType}</div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-pink-50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Friend Name</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Performance</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Match Type</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {activeAttempts.length === 0 ? (
                  <tr>
                      <td colSpan={4} className="px-8 py-20 text-center text-slate-400 italic font-medium">
                        <div className="text-4xl mb-4">🎈</div>
                        No one has taken the quiz yet. Share your link!
                      </td>
                  </tr>
              ) : activeAttempts.map(attempt => {
                const match = MATCH_TYPES.find(m => attempt.percentage >= m.minScore) || MATCH_TYPES[MATCH_TYPES.length - 1];
                return (
                  <tr key={attempt.id} className="hover:bg-pink-50/10 transition-colors">
                    <td className="px-8 py-6">
                      <div className="font-bold text-slate-900 text-lg">{attempt.playerName}</div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="text-pink-600 font-black text-lg">{attempt.score} / {activeQuiz.questions.length}</div>
                      <div className="text-sm font-bold text-slate-300">{attempt.percentage}% Bond</div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="inline-flex items-center gap-2 bg-pink-50 text-pink-700 px-4 py-1.5 rounded-full text-sm font-bold border border-pink-100">
                          <span>{match.emoji}</span>
                          <span>{match.label.split(' ')[0]}</span>
                      </span>
                    </td>
                    <td className="px-8 py-6 text-sm font-bold text-slate-400">
                      {new Date(attempt.timestamp).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
