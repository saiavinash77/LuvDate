
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';

export const LandingView: React.FC = () => {
  return (
    <div className="text-center space-y-16 py-12 px-4">
      <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in slide-in-from-top-4 duration-1000">
        <div className="inline-block px-4 py-1.5 rounded-full bg-pink-100 text-pink-600 text-sm font-bold tracking-widest uppercase mb-4 shadow-sm border border-pink-200">
          Find Your Match ✨
        </div>
        <h1 className="text-6xl md:text-8xl font-black text-slate-900 leading-[1.1] tracking-tight">
          Are you <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-600 brand-font">LuvDated?</span>
        </h1>
        <p className="text-xl md:text-2xl text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
          Create a magical quiz, share it with someone special, and discover the depth of your bond.
        </p>
      </div>

      <div className="relative inline-block group animate-in zoom-in fade-in duration-700 delay-300">
        <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-rose-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <Link to="/create">
          <Button size="lg" className="relative text-xl px-12 py-6 rounded-2xl shadow-2xl">
            Start Your LuvDate 🚀
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32 max-w-5xl mx-auto">
        {[
          { title: "Personalize", desc: "Design a quiz as unique as you are. Add your favorite colors, foods, and dreams.", icon: "🎨", color: "bg-pink-50" },
          { title: "Challenge", desc: "Send your secret link via WhatsApp or Insta. Who knows you best?", icon: "💘", color: "bg-rose-50" },
          { title: "Bond", desc: "Compare results and spark new conversations. Grow closer with every answer.", icon: "🤝", color: "bg-fuchsia-50" }
        ].map((feat, idx) => (
          <div key={idx} className={`${feat.color} p-10 rounded-[2.5rem] shadow-sm border border-white/50 backdrop-blur-sm hover:-translate-y-2 transition-all duration-300 group`}>
            <div className="text-5xl mb-6 group-hover:scale-125 transition-transform duration-300 inline-block">{feat.icon}</div>
            <h3 className="text-2xl font-bold text-slate-800 mb-3">{feat.title}</h3>
            <p className="text-slate-600 leading-relaxed font-medium">{feat.desc}</p>
          </div>
        ))}
      </div>

      <div className="pt-20 opacity-60 italic text-slate-400 brand-font text-3xl">
        Where heartbeats find their match...
      </div>
    </div>
  );
};
