import React, { useState, useEffect } from 'react';
import { generatePracticalPlan, analyzeSessionPerformance } from './services/geminiService';
import { getUserProfile, updateUserProfileStats, updateUserProfileSettings, resetUserProfileMemory } from './services/userService';
import { PracticalPlan, AppState, UserAnswer, UserProfile, SessionAnalysis } from './types';
import LabSession from './components/LabSession';
import ReviewPanel from './components/ReviewPanel';
import AuthScreen from './components/AuthScreen';
import OnboardingModal from './components/OnboardingModal';
import { Microscope, Beaker, Wrench, Activity, BrainCircuit, PenTool, Loader2, LogOut, Trash2 } from 'lucide-react';

const CATEGORIES = [
  { id: 'biology', name: 'Biology & Anatomy', icon: Microscope, color: 'bg-green-500' },
  { id: 'chemistry', name: 'Chemistry', icon: Beaker, color: 'bg-indigo-500' },
  { id: 'physics', name: 'Physics & Mech', icon: Activity, color: 'bg-purple-500' },
  { id: 'engineering', name: 'Engineering', icon: Wrench, color: 'bg-orange-500' },
  { id: 'medical', name: 'Medical & Nursing', icon: Activity, color: 'bg-red-500' },
  { id: 'technical', name: 'Tech Drawing', icon: PenTool, color: 'bg-slate-600' },
];

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.LOGIN);
  const [currentPlan, setCurrentPlan] = useState<PracticalPlan | null>(null);
  const [sessionHistory, setSessionHistory] = useState<UserAnswer[]>([]);
  const [sessionAnalysis, setSessionAnalysis] = useState<SessionAnalysis | null>(null);
  const [customTopic, setCustomTopic] = useState('');
  const [selectedField, setSelectedField] = useState(CATEGORIES[0]);
  const [loadingMessage, setLoadingMessage] = useState('');
  
  // User Data State
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const storedUserEmail = localStorage.getItem('prac_master_current_user');
    if (storedUserEmail) {
      loadUser(storedUserEmail);
    }
  }, []);

  const loadUser = (email: string) => {
    setUserEmail(email);
    const profile = getUserProfile(email);
    setUserProfile(profile);
    
    // Check if onboarding is needed
    if (!profile.educationLevel || !profile.difficultyPreference) {
      setAppState(AppState.ONBOARDING);
    } else {
      setAppState(AppState.HOME);
    }
  };

  const handleAuthSuccess = (email: string) => {
    loadUser(email);
  };

  const handleOnboardingComplete = (name: string, education: string, difficulty: string) => {
    if (userEmail) {
      const updatedProfile = updateUserProfileSettings(userEmail, name, education, difficulty);
      setUserProfile(updatedProfile);
      setAppState(AppState.HOME);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('prac_master_current_user');
    setUserEmail(null);
    setUserProfile(null);
    setAppState(AppState.LOGIN);
    setCurrentPlan(null);
    setSessionHistory([]);
    setCustomTopic('');
  };

  const handleResetMemory = () => {
    if (userEmail && confirm("Are you sure you want to wipe your AI learning memory? This cannot be undone.")) {
      const newProfile = resetUserProfileMemory(userEmail);
      setUserProfile(newProfile);
    }
  };

  const handleStartSession = async (topicOverride?: string) => {
    const topic = topicOverride || customTopic;
    if (!topic.trim() || !userProfile) return;

    setAppState(AppState.LOADING_PLAN);
    setLoadingMessage(`PRAC Master is designing a simulation for "${topic}"...`);
    
    // Update customTopic if override was used (for Next Step button)
    if (topicOverride) setCustomTopic(topicOverride);

    try {
      // Generate plan with AI Memory Context
      const plan = await generatePracticalPlan(topic, selectedField.name, userProfile);
      setCurrentPlan(plan);
      setAppState(AppState.PRACTICAL_SESSION);
    } catch (error) {
      console.error(error);
      alert("Failed to generate practical plan. Please check your API key or try a different topic.");
      setAppState(AppState.HOME);
    }
  };

  const handleSessionComplete = async (history: UserAnswer[]) => {
    if (!currentPlan || !userProfile || !userEmail) return;

    setSessionHistory(history);
    setAppState(AppState.ANALYZING_SESSION);
    
    try {
      // 1. Generate AI Analysis Report
      const analysis = await analyzeSessionPerformance(userProfile, currentPlan.title, history);
      setSessionAnalysis(analysis);

      // 2. Update Persistent Profile with new stats and AI insights
      const updatedProfile = updateUserProfileStats(
        userEmail,
        userProfile,
        history,
        analysis.updatedStrengths,
        analysis.updatedWeaknesses,
        currentPlan.title
      );
      setUserProfile(updatedProfile);

      // 3. Show Review
      setAppState(AppState.REVIEW);

    } catch (error) {
      console.error("Analysis failed", error);
      // Fallback to review without analysis if AI fails
      setAppState(AppState.REVIEW); 
    }
  };

  const handleRestart = () => {
    setAppState(AppState.HOME);
    setCurrentPlan(null);
    setSessionHistory([]);
    setSessionAnalysis(null);
    setCustomTopic('');
  };

  // --- Render Views ---

  if (appState === AppState.LOGIN) {
    return (
      <AuthScreen 
        mode="LOGIN" 
        onSwitchMode={() => setAppState(AppState.SIGNUP)} 
        onAuthSuccess={handleAuthSuccess} 
      />
    );
  }

  if (appState === AppState.SIGNUP) {
    return (
      <AuthScreen 
        mode="SIGNUP" 
        onSwitchMode={() => setAppState(AppState.LOGIN)} 
        onAuthSuccess={handleAuthSuccess} 
      />
    );
  }

  if (appState === AppState.ONBOARDING && userProfile) {
    return (
      <OnboardingModal 
        initialName={userProfile.name}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  const renderHome = () => (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="absolute top-4 right-4 md:top-6 md:right-6 flex gap-2">
        <button 
          onClick={handleResetMemory}
          className="flex items-center gap-2 px-3 py-2 text-red-600 bg-red-50 rounded-lg border border-red-100 hover:bg-red-100 transition text-sm font-medium"
          title="Reset Learning Memory"
        >
          <Trash2 className="w-4 h-4" />
        </button>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 bg-white text-slate-600 rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 transition text-sm font-medium"
        >
          <LogOut className="w-4 h-4" /> Log Out
        </button>
      </div>

      <div className="max-w-2xl w-full space-y-8 animate-in fade-in duration-500">
        
        {/* Logo / Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-900 rounded-2xl mb-4 shadow-xl">
            <BrainCircuit className="w-10 h-10 text-teal-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">PRAC Master</h1>
          <p className="text-lg text-slate-600 max-w-md mx-auto">
            Welcome back, <span className="font-semibold text-teal-700">{userProfile?.name}</span>.
          </p>
          
          {/* Quick Stats */}
          {userProfile && (
             <div className="flex flex-wrap justify-center gap-3 mt-4 text-sm">
                <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-slate-700">
                   Level: <b>{userProfile.educationLevel}</b>
                </span>
                <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-slate-700">
                   Sessions: <b>{userProfile.totalSessions}</b>
                </span>
                <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-slate-700">
                   Avg Score: <b>{userProfile.averageScore}%</b>
                </span>
             </div>
          )}
        </div>

        {/* Input Card */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-slate-100 space-y-6">
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">1. Select Field</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedField(cat)}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    selectedField.id === cat.id 
                      ? 'border-teal-500 bg-teal-50 text-teal-900 ring-1 ring-teal-500' 
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <cat.icon className={`w-6 h-6 ${selectedField.id === cat.id ? 'text-teal-600' : 'text-slate-400'}`} />
                  <span className="text-xs font-medium text-center">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">2. Topic / Experiment</label>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="e.g. Titration of HCl, Dissecting a Frog, Ohm's Law..."
              className="w-full p-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition"
              onKeyDown={(e) => e.key === 'Enter' && handleStartSession()}
            />
          </div>

          <button
            onClick={() => handleStartSession()}
            disabled={!customTopic.trim()}
            className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center justify-center gap-2"
          >
             Start Simulation
          </button>
        </div>
        
        <p className="text-center text-xs text-slate-400">
          Powered by Gemini AI. Educational Simulation Only.
        </p>
      </div>
    </div>
  );

  const renderLoading = () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-4">
      <Loader2 className="w-16 h-16 text-teal-600 animate-spin mb-6" />
      <h2 className="text-2xl font-bold text-slate-800 text-center animate-pulse">Initializing Lab Environment</h2>
      <p className="text-slate-500 mt-2 max-w-md text-center">{loadingMessage}</p>
    </div>
  );

  const renderAnalyzing = () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full border border-slate-100">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-900">Grading Practical...</h2>
        <p className="text-slate-500 mt-2 text-sm">
          The AI is analyzing your performance, identifying weaknesses, and preparing your report.
        </p>
        <div className="w-full bg-slate-100 h-2 rounded-full mt-6 overflow-hidden">
             <div className="h-full bg-indigo-500 animate-[width_1.5s_ease-in-out_infinite] w-full origin-left"></div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900 font-sans">
      {appState === AppState.HOME && renderHome()}
      {appState === AppState.LOADING_PLAN && renderLoading()}
      {appState === AppState.ANALYZING_SESSION && renderAnalyzing()}
      
      {appState === AppState.PRACTICAL_SESSION && currentPlan && (
        <LabSession 
          plan={currentPlan} 
          onComplete={handleSessionComplete} 
          onExit={handleRestart}
        />
      )}
      
      {appState === AppState.REVIEW && currentPlan && (
        <ReviewPanel 
          plan={currentPlan} 
          history={sessionHistory}
          analysis={sessionAnalysis}
          onRestart={handleRestart} 
          onApplySuggestion={(t) => handleStartSession(t)}
        />
      )}
    </div>
  );
}

export default App;
