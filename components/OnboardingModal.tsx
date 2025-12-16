import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Sparkles, GraduationCap, BarChart } from 'lucide-react';

interface OnboardingModalProps {
  initialName: string;
  onComplete: (name: string, education: string, difficulty: string) => void;
}

const OnboardingModal: React.FC<OnboardingModalProps> = ({ initialName, onComplete }) => {
  const [name, setName] = useState(initialName);
  const [education, setEducation] = useState('');
  const [difficulty, setDifficulty] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && education && difficulty) {
      onComplete(name, education, difficulty);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8 animate-in fade-in zoom-in duration-300">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-teal-100 text-teal-600 rounded-full mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Customize Your Experience</h2>
          <p className="text-slate-500 mt-2">Help the AI tailor practicals to your level.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">What should we call you?</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 outline-none"
              placeholder="Your Name"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-slate-500" /> Education Level
            </label>
            <select
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 outline-none bg-white"
              required
            >
              <option value="" disabled>Select your level</option>
              <option value="High School">High School</option>
              <option value="Undergraduate">Undergraduate (College/Uni)</option>
              <option value="Postgraduate">Postgraduate / Professional</option>
              <option value="Vocational">Vocational / Technical</option>
              <option value="Hobbyist">Hobbyist</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <BarChart className="w-4 h-4 text-slate-500" /> Difficulty Preference
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 outline-none bg-white"
              required
            >
              <option value="" disabled>Select difficulty</option>
              <option value="Beginner">Beginner (Guided, simple concepts)</option>
              <option value="Intermediate">Intermediate (Standard practicals)</option>
              <option value="Advanced">Advanced (Complex, analytical)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={!name || !education || !difficulty}
            className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition disabled:opacity-50 mt-4"
          >
            Create My Profile
          </button>
        </form>
      </div>
    </div>
  );
};

export default OnboardingModal;
