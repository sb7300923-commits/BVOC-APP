import React from 'react';
import { UserAnswer, PracticalPlan, SessionAnalysis } from '../types';
import { CheckCircle, XCircle, BookOpen, RotateCcw, Award, TrendingUp, Lightbulb, ArrowRight } from 'lucide-react';

interface ReviewPanelProps {
  plan: PracticalPlan;
  history: UserAnswer[];
  analysis: SessionAnalysis | null;
  onRestart: () => void;
  onApplySuggestion: (topic: string) => void;
}

const ReviewPanel: React.FC<ReviewPanelProps> = ({ plan, history, analysis, onRestart, onApplySuggestion }) => {
  const correctCount = history.filter(h => h.isCorrect).length;
  const score = Math.round((correctCount / history.length) * 100) || 0;

  // Determine color based on score
  const scoreColor = score >= 80 ? 'text-green-600' : score >= 60 ? 'text-indigo-600' : 'text-amber-600';
  const badgeColor = score >= 80 ? 'bg-green-100 text-green-700' : score >= 60 ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700';

  if (!analysis) return <div className="p-10 text-center text-slate-500">Generating Performance Report...</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      
      {/* 1. Report Header Card */}
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 text-white p-6 text-center">
            <h2 className="text-2xl font-bold">Practical Grading Report</h2>
            <p className="opacity-80 text-sm mt-1">{plan.title}</p>
        </div>
        
        <div className="p-8">
            <div className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16 mb-8">
                <div className="text-center">
                    <div className="text-4xl font-black text-slate-800">{history.length}</div>
                    <div className="text-xs uppercase tracking-wide text-slate-400 font-semibold mt-1">Questions</div>
                </div>
                <div className="text-center">
                    <div className={`text-6xl font-black ${scoreColor}`}>{score}%</div>
                    <div className="text-xs uppercase tracking-wide text-slate-400 font-semibold mt-1">Final Score</div>
                </div>
                <div className="text-center">
                    <span className={`inline-block px-4 py-2 rounded-full font-bold text-sm ${badgeColor}`}>
                        {analysis.performanceLevel}
                    </span>
                    <div className="text-xs uppercase tracking-wide text-slate-400 font-semibold mt-2">Performance</div>
                </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-center">
                <h3 className="text-slate-900 font-semibold mb-2 flex items-center justify-center gap-2">
                    <Award className="w-5 h-5 text-teal-600" /> AI Coach Summary
                </h3>
                <p className="text-slate-600 leading-relaxed italic">
                    "{analysis.summary}"
                </p>
            </div>
        </div>
      </div>

      {/* 2. Key Learning Points */}
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-6">
            <Lightbulb className="w-6 h-6 text-yellow-500" />
            Key Learning Points
        </h3>
        <ul className="space-y-3">
            {analysis.keyLearningPoints.map((point, i) => (
                <li key={i} className="flex items-start gap-3 p-3 bg-yellow-50/50 rounded-lg border border-yellow-100">
                    <div className="mt-1 min-w-[6px] h-[6px] rounded-full bg-yellow-500"></div>
                    <span className="text-slate-700">{point}</span>
                </li>
            ))}
        </ul>
      </div>

      {/* 3. Detailed Corrections */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 px-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          Question Review & Corrections
        </h3>

        {history.length === 0 && (
          <p className="text-slate-500 italic px-2">No interactive questions were asked in this session.</p>
        )}

        {history.map((item, index) => (
          <div 
            key={index} 
            className={`p-6 rounded-xl border-l-4 shadow-sm bg-white ${
              item.isCorrect ? 'border-l-green-500' : 'border-l-red-500'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <h4 className="font-medium text-slate-900 text-lg">Q: {item.question}</h4>
              {item.isCorrect ? (
                <span className="flex items-center text-green-600 text-sm font-semibold bg-green-50 px-3 py-1 rounded-full whitespace-nowrap ml-2">
                  <CheckCircle className="w-4 h-4 mr-1" /> Correct
                </span>
              ) : (
                <span className="flex items-center text-red-600 text-sm font-semibold bg-red-50 px-3 py-1 rounded-full whitespace-nowrap ml-2">
                  <XCircle className="w-4 h-4 mr-1" /> Incorrect
                </span>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <p className="text-xs text-slate-500 uppercase mb-2 font-bold">Your Answer</p>
                <p className="text-slate-800 font-medium">{item.userResponse}</p>
              </div>
              <div className="bg-teal-50 p-4 rounded-lg border border-teal-100">
                <p className="text-xs text-teal-600 uppercase mb-2 font-bold">Correct Answer</p>
                <p className="text-teal-900 font-medium">{item.correctAnswer}</p>
              </div>
            </div>

            <div className="bg-slate-50 p-5 rounded-lg space-y-2 border border-slate-200">
              <h5 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
                 Reasoning & Explanation
              </h5>
              <p className="text-slate-600 text-sm leading-relaxed">{item.explanation}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Next Steps */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
                <h3 className="text-xl font-bold flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-teal-400" />
                    Recommended Next Step
                </h3>
                <p className="text-slate-300 max-w-lg">
                    Based on your performance, the AI suggests practicing: <br/>
                    <span className="font-semibold text-white text-lg">"{analysis.suggestedNextTopic}"</span>
                </p>
            </div>
            <button 
                onClick={() => onApplySuggestion(analysis.suggestedNextTopic)}
                className="px-6 py-3 bg-white text-slate-900 rounded-full font-bold hover:bg-teal-50 transition shadow-lg flex items-center gap-2 whitespace-nowrap"
            >
                Start This Practical <ArrowRight className="w-4 h-4" />
            </button>
        </div>
      </div>

      <div className="flex justify-center pt-4">
        <button 
          onClick={onRestart}
          className="text-slate-500 hover:text-slate-800 font-medium flex items-center gap-2 transition"
        >
          <RotateCcw className="w-4 h-4" />
          Choose a different topic manually
        </button>
      </div>
    </div>
  );
};

export default ReviewPanel;
