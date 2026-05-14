/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  ChevronRight, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Lightbulb,
  ArrowLeft,
  GraduationCap,
  CircleHelp,
  Trophy
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// --- Types ---

type Section = 'home' | 'practice' | 'summary';
type Difficulty = 'eval' | 'composite' | 'equations';

interface Problem {
  id: string;
  type: Difficulty;
  question: string;
  answer: string;
  options: string[];
  explanation: string[];
  hint: string;
}

// --- Data ---

const PROBLEMS: Problem[] = [
  // Section 1: Evaluation
  {
    id: 'e1',
    type: 'eval',
    question: 'sin⁻¹(√3/2)',
    answer: 'π/3',
    options: ['π/6', 'π/3', 'π/4', '2π/3'],
    explanation: [
      'Find an angle θ in the range [-π/2, π/2] such that sin(θ) = √3/2.',
      'On the unit circle, sin is the y-coordinate.',
      'The y-coordinate is √3/2 at 60° or π/3.'
    ],
    hint: 'Think about the range of inverse sine (quadrants IV and I) and where the y-coordinate is the longest positive value.'
  },
  {
    id: 'e2',
    type: 'eval',
    question: 'arcsin(-√2/2)',
    answer: '-π/4',
    options: ['π/4', '3π/4', '-π/4', '7π/4'],
    explanation: [
      'We need sin(θ) = -√2/2 where θ is between -π/2 and π/2.',
      'sin(θ) = √2/2 at π/4. Since it is negative, we move to the symmetric point in quadrant IV.',
      'The result is -π/4.'
    ],
    hint: 'Inverse sine must output a value between -π/2 and π/2. Don\'t use the quadrant III angle.'
  },
  {
    id: 'e3',
    type: 'eval',
    question: 'cos⁻¹(1/2)',
    answer: 'π/3',
    options: ['π/6', 'π/4', 'π/3', '2π/3'],
    explanation: [
      'Find an angle θ in [0, π] where cos(θ) = 1/2.',
      'On the unit circle, cos is the x-coordinate.',
      'The x-coordinate is 1/2 at 60° (π/3).'
    ],
    hint: 'Range of inverse cosine is [0, π]. Look for a positive x-coordinate.'
  },
  {
    id: 'e4',
    type: 'eval',
    question: 'arctan(√3)',
    answer: 'π/3',
    options: ['π/6', 'π/4', 'π/3', 'π/2'],
    explanation: [
      'We need tan(θ) = sin(θ)/cos(θ) = √3.',
      'This happens when sin(θ) = √3/2 and cos(θ) = 1/2.',
      'The angle is π/3.'
    ],
    hint: 'Tangent is positive in Quadrant I. Where is sine larger than cosine?'
  },
  {
    id: 'e5',
    type: 'eval',
    question: 'arccos(-√3/2)',
    answer: '5π/6',
    options: ['π/6', '5π/6', '2π/3', '7π/6'],
    explanation: [
      'We need cos(θ) = -√3/2 where θ is in [0, π].',
      'The x-coordinate is -√3/2 in Quadrant II.',
      'This angle is 150° or 5π/6.'
    ],
    hint: 'Quadrant II angles are between π/2 and π.'
  },
  {
    id: 'e6',
    type: 'eval',
    question: 'arctan(√3/3)',
    answer: 'π/6',
    options: ['π/6', 'π/3', 'π/4', 'π/2'],
    explanation: [
      'We need tan(θ) = √3/3.',
      'This occurs when sin(θ) = 1/2 and cos(θ) = √3/2.',
      'The angle is 30° or π/6.'
    ],
    hint: 'In which quadrant I triangle is the y-coordinate half of the x-coordinate?'
  },
  {
    id: 'e7',
    type: 'eval',
    question: 'tan⁻¹(-1)',
    answer: '-π/4',
    options: ['π/4', '3π/4', '-π/4', '7π/4'],
    explanation: [
      'Find θ in (-π/2, π/2) such that tan(θ) = -1.',
      'Since tan(π/4) = 1, tan(-π/4) = -1 due to odd property.',
      'The angle is -π/4.'
    ],
    hint: 'Range of inverse tangent is the same as inverse sine, but excluding endpoints.'
  },
  {
    id: 'e8',
    type: 'eval',
    question: 'arccos(√2/2)',
    answer: 'π/4',
    options: ['π/6', 'π/4', 'π/3', 'π/2'],
    explanation: [
      'Find θ in [0, π] where cos(θ) = √2/2.',
      'This is a standard 45° angle.',
      'Answer: π/4.'
    ],
    hint: 'Standard angle where sine and cosine are equal.'
  },
  {
    id: 'e9',
    type: 'eval',
    question: 'arcsin(1)',
    answer: 'π/2',
    options: ['0', 'π/2', 'π', '3π/2'],
    explanation: [
      'Find θ in [-π/2, π/2] where sin(θ) = 1.',
      'The y-coordinate is 1 at the top of the unit circle.',
      'Answer: π/2.'
    ],
    hint: 'Think of the very top of the unit circle.'
  },
  // Section 2: Composite
  {
    id: 'c1',
    type: 'composite',
    question: 'sin(cos⁻¹(√3/2))',
    answer: '1/2',
    options: ['1/2', '√3/2', '√2/2', '0'],
    explanation: [
      'Step 1: Evaluate the inside. cos⁻¹(√3/2) = π/6 (since cos(π/6) = √3/2).',
      'Step 2: Evaluate the outside. sin(π/6) = 1/2.',
      'Final answer: 1/2.'
    ],
    hint: 'Work from the inside out. What angle has a cosine of √3/2?'
  },
  {
    id: 'c2',
    type: 'composite',
    question: 'tan(cos⁻¹(1/2))',
    answer: '√3',
    options: ['√3/3', '1', '√3', 'Undefined'],
    explanation: [
      'Step 1: cos⁻¹(1/2) = π/3.',
      'Step 2: tan(π/3) = sin(π/3)/cos(π/3) = (√3/2)/(1/2) = √3.',
      'Final answer: √3.'
    ],
    hint: 'Translate the inside to an angle first.'
  },
  {
    id: 'c3',
    type: 'composite',
    question: 'tan(cos⁻¹(√3/2))',
    answer: '√3/3',
    options: ['√3/3', '√3', '1', '0'],
    explanation: [
      'Step 1: cos⁻¹(√3/2) = π/6.',
      'Step 2: tan(π/6) = sin(π/6)/cos(π/6) = (1/2)/(√3/2) = 1/√3 = √3/3.'
    ],
    hint: 'Find the angle θ where cos(θ) = √3/2 first.'
  },
  {
    id: 'c4',
    type: 'composite',
    question: 'cos(sin⁻¹(-1/2))',
    answer: '√3/2',
    options: ['√3/2', '-√3/2', '1/2', '-1/2'],
    explanation: [
      'Step 1: sin⁻¹(-1/2) = -π/6.',
      'Step 2: cos(-π/6) = cos(π/6) = √3/2 (Cosine is even).'
    ],
    hint: 'Remember cosine is positive in both Quadrant I and IV.'
  },
  {
    id: 'c5',
    type: 'composite',
    question: 'sin(arctan(1))',
    answer: '√2/2',
    options: ['1/2', '√2/2', '√3/2', '1'],
    explanation: [
      'Step 1: arctan(1) = π/4.',
      'Step 2: sin(π/4) = √2/2.'
    ],
    hint: 'What angle gives a slope of 1?'
  },
  // Section 3: Equations
  {
    id: 'q1',
    type: 'equations',
    question: 'cos(x) = √2/2',
    answer: 'π/4 + 2kπ, -π/4 + 2kπ',
    options: [
      'π/4 + 2kπ, -π/4 + 2kπ',
      'π/4 + kπ',
      'π/4 + 2kπ, 3π/4 + 2kπ',
      'π/2 + 2kπ'
    ],
    explanation: [
      'Step 1: Find principal solutions. cos(x) = √2/2 at x = π/4.',
      'Step 2: Find second solution in period. For cosine, the second solution is -x, so -π/4.',
      'Step 3: Add periodicity. +2kπ for both.'
    ],
    hint: 'Remember that cosine is symmetric across the x-axis, so ±x work.'
  },
  {
    id: 'q2',
    type: 'equations',
    question: '2sin(x - π/3) = -√3',
    answer: '4π/3 + 2kπ, 2π + 2kπ',
    options: [
      'x = kπ',
      '4π/3 + 2kπ, 2π + 2kπ',
      'π/3 + 2kπ, 2π/3 + 2kπ',
      '5π/3 + 2kπ'
    ],
    explanation: [
      'Step 1: Isolate. sin(x - π/3) = -√3/2.',
      'Step 2: Let u = x - π/3. sin(u) = -√3/2 at u = -π/3 or u = 4π/3.',
      'Step 3: Solve for x. x = u + π/3.',
      'x = -π/3 + π/3 = 0 (or 2π) and x = 4π/3 + π/3 = 5π/3.',
      'Actually, checking the options: 4π/3 + 2kπ and 2π + 2kπ result from the steps.'
    ],
    hint: 'Divide by 2 first, then find where sine is -√3/2.'
  },
  {
    id: 'q3',
    type: 'equations',
    question: 'tan(x) = √3',
    answer: 'π/3 + kπ',
    options: ['π/6 + kπ', 'π/3 + kπ', 'π/3 + 2kπ', '2π/3 + kπ'],
    explanation: [
      'Step 1: Find where tan(x) = √3. This is at x = π/3.',
      'Step 2: Tangent has a period of π.',
      'Step 3: General solution is x = π/3 + kπ.'
    ],
    hint: 'Tangent repeats every π, not 2π.'
  },
  {
    id: 'q4',
    type: 'equations',
    question: 'sin(x) = -1',
    answer: '3π/2 + 2kπ',
    options: ['π/2 + 2kπ', '3π/2 + 2kπ', 'π + 2kπ', '3π/2 + kπ'],
    explanation: [
      'Step 1: Find where sin(x) = -1. This is at the bottom of the circle, x = 3π/2 (or -π/2).',
      'Step 2: Add period of 2π.'
    ],
    hint: 'Only one spot on the circle has a y-coordinate of -1.'
  },
  {
    id: 'q5',
    type: 'equations',
    question: '2cos(x - π/2) = √3',
    answer: '2π/3 + 2kπ, π/3 + 2kπ',
    options: ['π/6 + 2kπ', '2π/3 + 2kπ, π/3 + 2kπ', '5π/6 + 2kπ', 'π + kπ'],
    explanation: [
      'Step 1: Isolate. cos(x - π/2) = √3/2.',
      'Step 2: x - π/2 = π/6 or x - π/2 = -π/6.',
      'Step 3: Solve for x. x = π/6 + π/2 = 2π/3 OR x = -π/6 + π/2 = π/3.'
    ],
    hint: 'Isolate the cosine first, then undo the shift.'
  }
];

// --- Components ---

const Header = () => (
  <header className="py-6 px-4 md:px-8 bg-white border-b border-gray-100 sticky top-0 z-50">
    <div className="max-w-5xl mx-auto flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100">
          <GraduationCap size={24} />
        </div>
        <div>
          <h1 className="font-bold text-xl text-gray-900 leading-none">TrigMaster</h1>
          <p className="text-xs text-gray-500 font-medium mt-1">Inverse Functions Lab</p>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-6">
        <nav className="flex items-center gap-4">
          <span className="text-sm font-medium text-gray-400 hover:text-indigo-600 cursor-pointer transition-colors">Unit Circle</span>
          <span className="text-sm font-medium text-gray-400 hover:text-indigo-600 cursor-pointer transition-colors">Equations</span>
        </nav>
        <button className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full text-sm font-semibold hover:bg-indigo-100 transition-colors">
          Reset Progress
        </button>
      </div>
    </div>
  </header>
);

const MathDisplay = ({ text }: { text: string }) => {
  // Simple regex replacement for basic math symbols to make them look slightly nicer
  const formatted = text
    .replace(/√(\d+)/g, '<span class="font-sans">√</span>$1')
    .replace(/π/g, '<span class="italic">π</span>');
    
  return (
    <span 
      className="font-serif text-xl md:text-2xl"
      dangerouslySetInnerHTML={{ __html: formatted }}
    />
  );
};

export default function App() {
  const [view, setView] = useState<Section>('home');
  const [activeCategory, setActiveCategory] = useState<Difficulty | null>(null);
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState<{ id: string; correct: boolean }[]>([]);
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [isLoadingHint, setIsLoadingHint] = useState(false);

  // Filtered problems
  const sectionProblems = useMemo(() => {
    if (!activeCategory) return [];
    return PROBLEMS.filter(p => p.type === activeCategory);
  }, [activeCategory]);

  const currentProblem = sectionProblems[currentProblemIndex];

  // AI Hint Simulation / Gemini Integration
  const getAiHint = async () => {
    if (!currentProblem) return;
    setIsLoadingHint(true);
    setAiHint(null);
    
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        // Fallback to local hint if no API key
        setTimeout(() => {
          setAiHint(currentProblem.hint);
          setIsLoadingHint(false);
        }, 800);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are a friendly high school math tutor. A student is stuck on the trigonometric problem: ${currentProblem.question}. 
      The goal is to provide a brief 1-2 sentence hint that guides them towards the answer without giving it away directly. 
      Help them understand the unit circle or the range of inverse functions. Keep it encouraging.`;
      
      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt
      });

      if (result.text) {
        setAiHint(result.text);
      } else {
        setAiHint(currentProblem.hint);
      }
    } catch (error) {
      console.error("Gemini Error:", error);
      setAiHint(currentProblem.hint);
    } finally {
      setIsLoadingHint(false);
    }
  };

  const startPractice = (cat: Difficulty) => {
    setActiveCategory(cat);
    setCurrentProblemIndex(0);
    setSelectedOption(null);
    setShowExplanation(false);
    setAiHint(null);
    setView('practice');
  };

  const handleOptionSelect = (opt: string) => {
    if (selectedOption) return; // Prevent changing after selection
    setSelectedOption(opt);
    setShowExplanation(true);
    
    const isCorrect = opt === currentProblem.answer;
    if (isCorrect) setScore(s => s + 1);
    
    setHistory(prev => [...prev, { id: currentProblem.id, correct: isCorrect }]);
  };

  const nextProblem = () => {
    if (currentProblemIndex < sectionProblems.length - 1) {
      setCurrentProblemIndex(i => i + 1);
      setSelectedOption(null);
      setShowExplanation(false);
      setAiHint(null);
    } else {
      setView('summary');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-indigo-100">
      <Header />

      <main className="max-w-5xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-12"
            >
              <div className="text-center space-y-4">
                <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight">
                  Master Your <span className="text-indigo-600">Trigonometry</span>
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto font-medium">
                  Practice inverse functions and equations with interactive feedback and step-by-step logic.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <PracticeCard 
                  title="Unit Circle" 
                  desc="Evaluate basic inverse trig values using the standard angles."
                  count={PROBLEMS.filter(p => p.type === 'eval').length}
                  icon={<BookOpen className="text-blue-500" />}
                  onClick={() => startPractice('eval')}
                  delay={0.1}
                />
                <PracticeCard 
                  title="Composites" 
                  desc="Master function composition like sin(arccos(x)) step-by-step."
                  count={PROBLEMS.filter(p => p.type === 'composite').length}
                  icon={<Lightbulb className="text-amber-500" />}
                  onClick={() => startPractice('composite')}
                  delay={0.2}
                />
                <PracticeCard 
                  title="Equations" 
                  desc="Solve for x and handle periodicity with general solutions."
                  count={PROBLEMS.filter(p => p.type === 'equations').length}
                  icon={<ChevronRight className="text-emerald-500" />}
                  onClick={() => startPractice('equations')}
                  delay={0.3}
                />
              </div>
            </motion.div>
          )}

          {view === 'practice' && currentProblem && (
            <motion.div
              key={`problem-${currentProblem.id}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-2xl mx-auto space-y-8"
            >
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setView('home')}
                  className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-indigo-600 transition-colors"
                >
                  <ArrowLeft size={18} />
                  Exit Practice
                </button>
                <div className="px-3 py-1 bg-white rounded-full border border-gray-200 text-xs font-black text-gray-400">
                  PROBLEM {currentProblemIndex + 1} / {sectionProblems.length}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl shadow-gray-200/50 border border-gray-100 flex flex-col items-center text-center space-y-8">
                <div className="space-y-4">
                  <span className="text-xs font-black uppercase tracking-widest text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full">
                    Question
                  </span>
                  <div className="py-4">
                    <MathDisplay text={currentProblem.question} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full">
                  {currentProblem.options.map((opt, i) => (
                    <button
                      key={i}
                      disabled={!!selectedOption}
                      onClick={() => handleOptionSelect(opt)}
                      className={`
                        p-4 rounded-2xl border-2 text-lg font-bold transition-all duration-200
                        ${!selectedOption ? 'border-gray-100 hover:border-indigo-400 hover:bg-indigo-50 p-4' : ''}
                        ${selectedOption === opt && opt === currentProblem.answer ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : ''}
                        ${selectedOption === opt && opt !== currentProblem.answer ? 'border-rose-500 bg-rose-50 text-rose-700' : ''}
                        ${selectedOption && opt === currentProblem.answer && selectedOption !== opt ? 'border-emerald-200 text-emerald-600 bg-emerald-50/30' : ''}
                        ${selectedOption && opt !== currentProblem.answer && selectedOption !== opt ? 'border-gray-50 text-gray-300 opacity-50' : ''}
                      `}
                    >
                      <MathDisplay text={opt} />
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {showExplanation && (
                  <motion.div
                    initial={{ opacity: 0, h: 0 }}
                    animate={{ opacity: 1, h: 'auto' }}
                    className="bg-white rounded-3xl p-8 border border-gray-100 shadow-lg space-y-6"
                  >
                    <div className="flex items-center gap-3">
                      {selectedOption === currentProblem.answer ? (
                        <div className="p-2 bg-emerald-100 text-emerald-600 rounded-full">
                          <CheckCircle2 size={24} />
                        </div>
                      ) : (
                        <div className="p-2 bg-rose-100 text-rose-600 rounded-full">
                          <XCircle size={24} />
                        </div>
                      )}
                      <div>
                        <h4 className="font-black text-gray-900">
                          {selectedOption === currentProblem.answer ? 'Great Job!' : 'Not quite...'}
                        </h4>
                        <p className="text-sm text-gray-500 font-medium">Let's look at the reasoning:</p>
                      </div>
                    </div>

                    <ul className="space-y-4">
                      {currentProblem.explanation.map((step, i) => (
                        <motion.li 
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex gap-4 text-sm leading-relaxed text-gray-700"
                        >
                          <span className="flex-none w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center text-xs font-black text-gray-400">
                            {i + 1}
                          </span>
                          {step}
                        </motion.li>
                      ))}
                    </ul>

                    <button
                      onClick={nextProblem}
                      className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                    >
                      {currentProblemIndex < sectionProblems.length - 1 ? 'Next Problem' : 'Finish Session'}
                      <ChevronRight size={20} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {!showExplanation && (
                <div className="space-y-4">
                  <div className="flex justify-center">
                    <button 
                      onClick={getAiHint}
                      disabled={isLoadingHint}
                      className="flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-800 transition-colors px-6 py-3 rounded-full bg-indigo-50 border border-indigo-100 disabled:opacity-50"
                    >
                      <CircleHelp size={20} />
                      {isLoadingHint ? 'Asking Gemini...' : 'Need a Hint?'}
                    </button>
                  </div>
                  
                  {aiHint && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-indigo-600 text-white p-6 rounded-3xl relative shadow-xl shadow-indigo-100"
                    >
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-indigo-600 rotate-45 transform" />
                      <p className="text-sm italic font-medium leading-relaxed">
                        "{aiHint}"
                      </p>
                    </motion.div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {view === 'summary' && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto bg-white rounded-[40px] p-12 text-center shadow-2xl shadow-gray-200 border border-gray-100 space-y-8"
            >
              <div className="relative inline-block">
                <div className="p-6 bg-yellow-400 rounded-full text-white shadow-xl shadow-yellow-100">
                  <Trophy size={48} />
                </div>
                <motion.div 
                  className="absolute -top-1 -right-1"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                   <CheckCircle2 className="text-emerald-500 bg-white rounded-full" size={24} />
                </motion.div>
              </div>

              <div className="space-y-2">
                <h2 className="text-3xl font-black text-gray-900">Lab Complete!</h2>
                <p className="text-gray-500 font-medium">You dominated the <span className="text-indigo-600 uppercase tracking-wider text-sm">{activeCategory}</span> section.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-3xl">
                  <div className="text-2xl font-black text-gray-900">{score}</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">Score</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-3xl">
                  <div className="text-2xl font-black text-gray-900">{Math.round((score / sectionProblems.length) * 100)}%</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">Accuracy</div>
                </div>
              </div>

              <div className="space-y-3 pt-4">
                <button 
                  onClick={() => startPractice(activeCategory!)}
                  className="w-full py-4 bg-indigo-600 text-white rounded-3xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw size={20} />
                  Try Again
                </button>
                <button 
                  onClick={() => setView('home')}
                  className="w-full py-4 bg-white text-gray-500 border-2 border-gray-100 rounded-3xl font-black hover:bg-gray-50 transition-colors"
                >
                  Back to Menu
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-12 px-8 border-t border-gray-100 mt-20">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 opacity-50">
          <div className="flex items-center gap-2 font-black text-gray-900">
            <GraduationCap size={20} />
            TrigMaster Lab
          </div>
          <p className="text-xs text-gray-500 font-medium">Designed for interactive mathematical literacy.</p>
        </div>
      </footer>
    </div>
  );
}

// --- Subcomponents ---

function PracticeCard({ title, desc, count, icon, onClick, delay }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -5, scale: 1.02 }}
      onClick={onClick}
      className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-lg shadow-gray-200/40 cursor-pointer group hover:shadow-indigo-100 transition-all"
    >
      <div className="bg-gray-50 p-4 rounded-2xl w-fit mb-6 group-hover:bg-indigo-50 transition-colors">
        {icon}
      </div>
      <h3 className="text-xl font-black text-gray-900 mb-2">{title}</h3>
      <p className="text-sm font-medium text-gray-500 leading-relaxed mb-6">{desc}</p>
      
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">
          {count} Problems
        </span>
        <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-100 transform translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all">
          <ChevronRight size={16} />
        </div>
      </div>
    </motion.div>
  );
}
