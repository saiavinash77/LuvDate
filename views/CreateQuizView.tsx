
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Quiz, Question, Category, RelationshipType, QuizTheme } from '../types';
import { Button } from '../components/Button';
import { DEFAULT_QUESTIONS, RELATIONSHIP_OPTIONS, CATEGORY_OPTIONS, THEME_OPTIONS } from '../constants';
import { suggestQuestions } from '../services/geminiService';

interface CreateQuizViewProps {
  onSave: (quiz: Quiz) => Promise<void>;
}

export const CreateQuizView: React.FC<CreateQuizViewProps> = ({ onSave }) => {
  const navigate = useNavigate();
  const [creatorName, setCreatorName] = useState('');
  const [relType, setRelType] = useState<RelationshipType>(RelationshipType.FRIEND);
  const [theme, setTheme] = useState<QuizTheme>(QuizTheme.PINK_ROMANCE);
  const [questions, setQuestions] = useState<Question[]>(
    DEFAULT_QUESTIONS.map((q) => ({
      ...q,
      id: Math.random().toString(36).substr(2, 9),
      correctIndex: 0
    }))
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [newQuizId, setNewQuizId] = useState('');
  const [showErrors, setShowErrors] = useState(false);

  const addQuestion = () => {
    setQuestions([...questions, {
      id: Math.random().toString(36).substr(2, 9),
      text: '',
      options: ['', '', '', ''],
      category: Category.ABOUT_ME,
      correctIndex: 0
    }]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, data: Partial<Question>) => {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], ...data };
    setQuestions(newQuestions);
  };

  const updateOption = (qIdx: number, oIdx: number, val: string) => {
    const newQuestions = [...questions];
    const newOptions = [...(newQuestions[qIdx].options || [])];
    newOptions[oIdx] = val;
    newQuestions[qIdx].options = newOptions;
    setQuestions(newQuestions);
  };

  const handleAISuggest = async () => {
    if (!creatorName) {
      alert("Please enter your name first so AI can personalize the questions! ✨");
      return;
    }
    setIsGenerating(true);
    const suggested = await suggestQuestions(creatorName, relType);
    if (suggested) {
      const formatted = suggested.map((s: any) => ({
        ...s,
        id: Math.random().toString(36).substr(2, 9),
        correctIndex: 0
      }));
      setQuestions([...questions, ...formatted]);
    }
    setIsGenerating(false);
  };

  const handleSave = async () => {
    setShowErrors(true);
    
    if (!creatorName.trim()) {
      alert("Please enter your name! ✍️");
      return;
    }

    const invalidQuestionIdx = questions.findIndex(q => !q.text.trim() || q.options.some(o => !o.trim()));
    if (invalidQuestionIdx !== -1) {
      alert(`Please finish Question ${invalidQuestionIdx + 1}!`);
      return;
    }

    setIsSaving(true);
    const quizId = Math.random().toString(36).substr(2, 6);
    const adminKey = Math.random().toString(36).substr(2, 10);
    
    const quiz: Quiz = {
      id: quizId,
      adminKey,
      creatorName,
      relationshipType: relType,
      theme,
      questions,
      createdAt: Date.now()
    };

    try {
      const { error } = await onSave(quiz);
      if (!error) {
        setNewQuizId(quizId);
        setIsSaved(true);
      }
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  if (isSaved) {
    // Standardized URL building
    const url = new URL(window.location.href);
    url.search = ''; // Clear query params
    const baseUrl = url.origin + url.pathname;
    const shareUrl = `${baseUrl}#/play/${newQuizId}`;
    const resultsUrl = `${baseUrl}#/results/${newQuizId}`;

    return (
      <div className="bg-white rounded-[2.5rem] p-10 shadow-2xl border border-pink-100 space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center space-y-4">
          <div className="text-7xl">🎈</div>
          <h2 className="text-4xl font-black text-slate-900 brand-font">LuvDate Live!</h2>
          <p className="text-slate-600 text-lg font-medium">Your quiz is now reaching the stars! Share the link below.</p>
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-pink-50 rounded-2xl border border-pink-100">
            <label className="block text-sm font-bold text-pink-600 uppercase tracking-widest mb-3">Copy to Share</label>
            <div className="flex gap-2">
              <input readOnly value={shareUrl} className="flex-1 bg-white border border-pink-200 p-4 rounded-xl text-slate-800 font-mono text-xs overflow-x-auto" />
              <Button onClick={() => { navigator.clipboard.writeText(shareUrl); alert("Link copied to clipboard! 💘"); }}>Copy</Button>
            </div>
            <p className="mt-2 text-[10px] text-pink-400 font-bold uppercase tracking-tighter">Tip: Send this via WhatsApp or DM!</p>
          </div>
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
            <label className="block text-sm font-bold text-slate-500 uppercase tracking-widest mb-3">Your Results Dashboard</label>
            <div className="flex gap-2">
              <input readOnly value={resultsUrl} className="flex-1 bg-white border border-slate-200 p-4 rounded-xl text-slate-800 font-mono text-xs overflow-x-auto" />
              <Button variant="outline" onClick={() => navigate(`/results/${newQuizId}`)}>View</Button>
            </div>
          </div>
        </div>
        
        <div className="pt-4 flex justify-center">
            <Button variant="ghost" onClick={() => navigate('/')}>Back to Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 max-w-2xl mx-auto pb-32">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-pink-50 space-y-8">
        <h2 className="text-3xl font-black text-slate-900">1. Setup your Vibe</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Your Name</label>
            <input 
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
              placeholder="e.g. Juliet"
              className={`w-full bg-slate-50 border-2 p-4 rounded-2xl focus:ring-4 focus:ring-pink-100 focus:border-pink-300 outline-none transition-all font-bold text-slate-900 placeholder:text-slate-300 ${showErrors && !creatorName ? 'border-red-400' : 'border-slate-50'}`}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Quiz For</label>
            <select 
              value={relType}
              onChange={(e) => setRelType(e.target.value as RelationshipType)}
              className="w-full bg-slate-50 border-2 border-slate-50 p-4 rounded-2xl focus:ring-4 focus:ring-pink-100 focus:border-pink-300 outline-none transition-all font-bold text-slate-900"
            >
              {RELATIONSHIP_OPTIONS.map(opt => <option key={opt} value={opt} className="text-slate-900">{opt}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-4">
            <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Pick a Theme</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {THEME_OPTIONS.map(opt => (
                    <button
                        key={opt}
                        type="button"
                        onClick={() => setTheme(opt)}
                        className={`p-3 rounded-xl border-2 transition-all text-xs font-bold ${theme === opt ? 'border-pink-500 bg-pink-50 text-pink-700' : 'border-slate-100 hover:border-pink-200 text-slate-600'}`}
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </div>
      </div>

      <div className="space-y-8">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-3xl font-black text-slate-900">2. Customize Questions</h2>
          <Button variant="ghost" size="sm" onClick={handleAISuggest} isLoading={isGenerating} className="animate-pulse">
            ✨ AI Magic
          </Button>
        </div>

        {questions.map((q, qIdx) => (
          <div key={q.id} className={`bg-white p-8 rounded-[2rem] shadow-sm border space-y-6 relative group animate-in slide-in-from-bottom-4 duration-300 ${showErrors && (!q.text.trim() || q.options.some(o => !o.trim())) ? 'border-red-200 shadow-red-50' : 'border-pink-50'}`}>
            <button 
              type="button"
              onClick={() => removeQuestion(qIdx)}
              className="absolute -top-3 -right-3 w-10 h-10 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-sm font-bold text-xl z-10"
            >
              ×
            </button>
            
            <div className="flex justify-between items-center">
                <select 
                value={q.category}
                onChange={(e) => updateQuestion(qIdx, { category: e.target.value as Category })}
                className="text-xs bg-pink-50 text-pink-600 px-3 py-1 rounded-full font-black uppercase tracking-widest border border-pink-100 outline-none"
                >
                {CATEGORY_OPTIONS.map(opt => <option key={opt} value={opt} className="text-pink-600">{opt}</option>)}
                </select>
                <span className="text-xs font-bold text-slate-400">Question {qIdx + 1}</span>
            </div>

            <input 
              value={q.text}
              onChange={(e) => updateQuestion(qIdx, { text: e.target.value })}
              placeholder="Type your question here..."
              className={`w-full text-2xl font-black bg-transparent border-b-4 focus:border-pink-500 outline-none pb-4 transition-colors text-slate-900 placeholder:text-slate-200 ${showErrors && !q.text.trim() ? 'border-red-200' : 'border-slate-50'}`}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {q.options.map((opt, oIdx) => (
                <div key={oIdx} className="relative group/opt">
                  <input 
                    value={opt}
                    onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                    placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                    className={`w-full p-4 rounded-2xl border-2 transition-all outline-none font-bold text-slate-900 placeholder:text-slate-300 ${q.correctIndex === oIdx ? 'border-pink-500 bg-pink-50 text-pink-700' : showErrors && !opt.trim() ? 'border-red-200 bg-red-50/10' : 'border-slate-50 bg-slate-50/50 focus:border-pink-200'}`}
                  />
                  <button
                    type="button"
                    onClick={() => updateQuestion(qIdx, { correctIndex: oIdx })}
                    className={`absolute right-4 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-4 transition-all ${q.correctIndex === oIdx ? 'bg-pink-500 border-pink-500 shadow-sm' : 'border-slate-200 group-hover/opt:border-pink-200'}`}
                    title="Mark as correct answer"
                  >
                    {q.correctIndex === oIdx && <span className="text-white text-[10px] flex items-center justify-center font-bold">✓</span>}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}

        <button 
          type="button"
          onClick={addQuestion} 
          className="w-full py-6 rounded-[2rem] border-4 border-dashed border-pink-100 text-pink-300 font-black text-xl hover:border-pink-300 hover:text-pink-400 transition-all bg-white/50"
        >
          + Add Your Own Question
        </button>
      </div>

      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 z-50">
        <Button onClick={handleSave} size="lg" className="w-full py-6 rounded-2xl shadow-2xl text-xl animate-bounce-slow" isLoading={isSaving}>
          Launch LuvDate 🚀
        </Button>
      </div>
    </div>
  );
};
