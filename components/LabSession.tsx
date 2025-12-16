import React, { useState, useEffect, useRef } from 'react';
import { PracticalPlan, PracticalStep, UserAnswer, AppState } from '../types';
import { generateSceneImage, evaluateStudentAnswer } from '../services/geminiService';
import Visualizer from './Visualizer';
import { ArrowRight, CheckCircle2, FlaskConical, AlertTriangle, Send } from 'lucide-react';

interface LabSessionProps {
  plan: PracticalPlan;
  onComplete: (history: UserAnswer[]) => void;
  onExit: () => void;
}

const LabSession: React.FC<LabSessionProps> = ({ plan, onComplete, onExit }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(-1); // -1 is Intro/PPE
  const [imageData, setImageData] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [sessionHistory, setSessionHistory] = useState<UserAnswer[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Pre-load logic or state reset
  useEffect(() => {
    // Initial load logic if needed
    window.scrollTo(0, 0);
  }, [currentStepIndex]);

  // Effect to generate image when step changes
  useEffect(() => {
    const loadVisuals = async () => {
      if (currentStepIndex === -1) {
        // Generate an establishing shot for the PPE/Intro
        setIsImageLoading(true);
        try {
            const prompt = `A clean, professional workbench or field setup for ${plan.title}. Displaying safety equipment: ${plan.ppe.join(', ')} and tools: ${plan.tools.join(', ')}.`;
            const img = await generateSceneImage(prompt);
            setImageData(img);
        } catch (e) {
            console.error(e);
        } finally {
            setIsImageLoading(false);
        }
        return;
      }

      const step = plan.steps[currentStepIndex];
      if (step) {
        setIsImageLoading(true);
        setImageData(null); // Clear previous
        try {
          const img = await generateSceneImage(step.visualPrompt);
          setImageData(img);
        } catch (error) {
          console.error("Failed to load image", error);
        } finally {
          setIsImageLoading(false);
        }
      }
    };

    loadVisuals();
  }, [currentStepIndex, plan]);

  const handleNext = () => {
    setFeedback(null);
    setUserInput('');
    if (currentStepIndex < plan.steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      onComplete(sessionHistory);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!userInput.trim()) return;
    
    setIsEvaluating(true);
    const step = plan.steps[currentStepIndex];
    
    try {
      const evaluation = await evaluateStudentAnswer(
        step.question || "Describe what you observe.",
        userInput,
        step.expectedAnswer || step.description,
        step.title
      );

      // Add stepId for tracking
      evaluation.stepId = step.id;
      
      setSessionHistory(prev => [...prev, evaluation]);

      if (evaluation.isCorrect) {
        setFeedback({ type: 'success', message: "Correct! " + evaluation.learningTip });
        // Auto advance after a brief pause if desired, or let user click next.
      } else {
        setFeedback({ type: 'error', message: "Not quite. Check the review later for details. Moving on..." });
      }

    } catch (e) {
      console.error(e);
      setFeedback({ type: 'error', message: "Communication error. Please try again." });
    } finally {
      setIsEvaluating(false);
    }
  };

  const currentStep: PracticalStep | undefined = plan.steps[currentStepIndex];

  // Intro Screen (PPE Check)
  if (currentStepIndex === -1) {
    return (
      <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6 animate-in fade-in duration-500">
        <header className="mb-6 border-b border-slate-200 pb-4">
          <button onClick={onExit} className="text-slate-500 hover:text-slate-800 text-sm mb-2">← Exit Practical</button>
          <h1 className="text-3xl font-bold text-slate-900">{plan.title}</h1>
          <p className="text-slate-600 mt-2">{plan.objective}</p>
        </header>

        <Visualizer 
          imageData={imageData} 
          isLoading={isImageLoading} 
          altText="Laboratory Workbench Setup" 
        />

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Safety & PPE Check
            </h3>
            <ul className="space-y-2">
              {plan.ppe.map((item, idx) => (
                <li key={idx} className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-400 mt-4 italic">Confirm you have reviewed safety protocols.</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-4">
              <FlaskConical className="w-5 h-5 text-indigo-500" />
              Apparatus Required
            </h3>
            <div className="flex flex-wrap gap-2">
              {plan.tools.map((item, idx) => (
                <span key={idx} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        <button 
          onClick={handleNext}
          className="w-full py-4 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold text-lg transition flex items-center justify-center gap-2 shadow-lg"
        >
          Start Practical <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  // Active Step Screen
  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 flex flex-col gap-6 h-[calc(100vh-80px)]">
      
      {/* Top Bar */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Step {currentStepIndex + 1}: {currentStep.title}</h2>
        <span className="text-sm font-medium text-slate-500">
          {currentStepIndex + 1} / {plan.steps.length}
        </span>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row gap-6 flex-grow">
        
        {/* Left: Visuals & Description */}
        <div className="lg:w-2/3 flex flex-col gap-4">
          <Visualizer 
            imageData={imageData} 
            isLoading={isImageLoading} 
            altText={currentStep.visualPrompt} 
          />
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex-grow">
            <h3 className="font-semibold text-slate-700 mb-2">Procedure</h3>
            <p className="text-slate-600 leading-relaxed text-lg">{currentStep.description}</p>
          </div>
        </div>

        {/* Right: Interaction Panel */}
        <div className="lg:w-1/3 flex flex-col gap-4">
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 shadow-sm h-full flex flex-col">
            <div className="flex-grow">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></div>
                Action Required
              </h3>
              
              {currentStep.isInteractive ? (
                <div className="space-y-4">
                  <p className="text-slate-800 font-medium">{currentStep.question}</p>
                  
                  {!feedback && (
                    <div className="relative">
                      <textarea
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Type your observation or answer here..."
                        className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none resize-none h-32"
                        disabled={isEvaluating}
                      />
                      <button
                        onClick={handleSubmitAnswer}
                        disabled={isEvaluating || !userInput.trim()}
                        className="absolute bottom-3 right-3 p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 transition"
                      >
                         {isEvaluating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Send className="w-4 h-4" />}
                      </button>
                    </div>
                  )}

                  {feedback && (
                    <div className={`p-4 rounded-lg animate-in fade-in slide-in-from-bottom-2 ${feedback.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                      <p className="font-medium mb-1">{feedback.type === 'success' ? 'Good Job!' : 'Noted.'}</p>
                      <p className="text-sm">{feedback.message}</p>
                    </div>
                  )}

                  {/* If feedback exists (question answered), show Next button here */}
                  {feedback && (
                    <button 
                      onClick={handleNext}
                      className="w-full py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition flex items-center justify-center gap-2 mt-4"
                    >
                      Continue <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col justify-between h-full">
                  <p className="text-slate-600 italic">Observe the simulation. No input required for this step.</p>
                  <button 
                    onClick={handleNext}
                    className="w-full py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition flex items-center justify-center gap-2 mt-auto"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LabSession;
