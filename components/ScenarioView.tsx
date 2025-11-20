import React, { useState } from 'react';
import { ScenarioData } from '../types';
import AudioPlayer from './AudioPlayer';
import { Mic, Check, Copy, ArrowLeft, Download } from './Icons';

interface ScenarioViewProps {
  data: ScenarioData;
  onBack: () => void;
  onRolePlay: () => void;
}

type TabType = 'dialogue' | 'vocab' | 'practice';

const ScenarioView: React.FC<ScenarioViewProps> = ({ data, onBack, onRolePlay }) => {
  const [activeTab, setActiveTab] = useState<TabType>('dialogue');
  const [activeLineIndex, setActiveLineIndex] = useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<{ [key: number]: string }>({});
  const [quizFeedback, setQuizFeedback] = useState<{ [key: number]: boolean | null }>({});
  const [copyStatus, setCopyStatus] = useState(false);

  const handleCheckQuiz = (index: number, correctAnswer: string) => {
    const isCorrect = (quizAnswers[index] || '').trim().toLowerCase() === correctAnswer.toLowerCase();
    setQuizFeedback({ ...quizFeedback, [index]: isCorrect });
  };

  const generateTextContent = () => {
    let content = `📝 LingoFlow Study Note: ${data.topic_en} (${data.topic_cn})\n\n`;
    
    content += `🗣️ Dialogues:\n`;
    data.dialogues.forEach(d => {
        content += `${d.speaker}: ${d.text}\n(${d.translation})\n\n`;
    });
    
    content += `📚 Vocabulary:\n`;
    data.vocabulary.forEach(v => {
        content += `• ${v.word} /${v.ipa}/: ${v.meaning}\n  Eg: ${v.example}\n  (${v.example_translation})\n\n`;
    });
    return content;
  };

  const handleCopyContent = async () => {
    try {
        await navigator.clipboard.writeText(generateTextContent());
        setCopyStatus(true);
        setTimeout(() => setCopyStatus(false), 2000);
    } catch (err) {
        // Fallback for some mobile browsers
        const textArea = document.createElement("textarea");
        textArea.value = generateTextContent();
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            setCopyStatus(true);
            setTimeout(() => setCopyStatus(false), 2000);
        } catch (e) {
            alert("Unable to copy. Please select text manually.");
        }
        document.body.removeChild(textArea);
    }
  };

  const handleDownload = () => {
    const content = generateTextContent();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.topic_en.replace(/\s+/g, '_')}_LingoFlow.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Simulated Pronunciation Scoring
  const [recordingState, setRecordingState] = useState<{ [key: number]: 'idle' | 'recording' | 'scored' }>({});
  const [scores, setScores] = useState<{ [key: number]: number }>({});

  const toggleRecord = (index: number) => {
    const current = recordingState[index] || 'idle';
    if (current === 'idle') {
      setRecordingState({ ...recordingState, [index]: 'recording' });
      // Mock recording duration
      setTimeout(() => {
        setRecordingState({ ...recordingState, [index]: 'scored' });
        // Mock score 70-98
        setScores({ ...scores, [index]: Math.floor(Math.random() * (98 - 70) + 70) });
      }, 2000);
    } else if (current === 'scored') {
        setRecordingState({ ...recordingState, [index]: 'idle' });
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen pb-safe">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 px-4 py-3 pt-safe flex items-center justify-between shadow-sm">
        <button onClick={onBack} className="text-slate-600 dark:text-slate-300 p-1 active:opacity-60">
          <ArrowLeft />
        </button>
        <div className="flex flex-col items-center max-w-[50%]">
            <h1 className="font-bold text-lg truncate w-full text-center text-slate-800 dark:text-white">{data.topic_en}</h1>
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate w-full text-center">{data.topic_cn}</span>
        </div>
        <div className="flex items-center gap-1">
            <button 
                onClick={handleDownload} 
                className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                title="Download TXT"
            >
                <Download size={20} />
            </button>
            <button 
                onClick={handleCopyContent} 
                className={`p-2 rounded-full transition-all ${copyStatus ? 'bg-green-100 text-green-600' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                title="Copy to Clipboard"
            >
                {copyStatus ? <Check size={20} /> : <Copy size={20} />}
            </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-2 gap-2 bg-white dark:bg-slate-800 shadow-sm mb-4 sticky top-[60px] z-10">
        {[
            { id: 'dialogue', label: 'Dialogue' }, 
            { id: 'vocab', label: 'Words' }, 
            { id: 'practice', label: 'Practice' }
        ].map(tab => (
            <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeTab === tab.id 
                    ? 'bg-primary text-white shadow-md' 
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
            >
                {tab.label}
            </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="px-4 pb-20 space-y-6 max-w-2xl mx-auto selectable-text">
        
        {/* Dialogue View */}
        {activeTab === 'dialogue' && (
          <div className="space-y-4">
            {data.dialogues.map((line, idx) => (
              <div 
                key={idx} 
                className={`p-4 rounded-xl transition-all cursor-pointer border ${
                  activeLineIndex === idx 
                  ? 'bg-white dark:bg-slate-800 border-primary ring-1 ring-primary' 
                  : 'bg-white dark:bg-slate-800 border-transparent active:bg-slate-100 dark:active:bg-slate-700 shadow-sm'
                }`}
                onClick={() => setActiveLineIndex(idx)}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="text-xs font-bold text-secondary uppercase tracking-wide">{line.speaker}</span>
                </div>
                <p className="text-lg font-medium text-slate-800 dark:text-slate-100 leading-relaxed">{line.text}</p>
                {activeLineIndex === idx && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 animate-fadeIn">
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{line.translation}</p>
                    <div className="flex items-center justify-between">
                        <AudioPlayer text={line.text} />
                        <div className="flex items-center gap-2">
                            {recordingState[idx] === 'scored' && (
                                <span className={`text-sm font-bold ${scores[idx] > 85 ? 'text-green-500' : 'text-amber-500'}`}>
                                    {scores[idx]}%
                                </span>
                            )}
                            <button 
                                onClick={(e) => { e.stopPropagation(); toggleRecord(idx); }}
                                className={`p-3 rounded-full transition-colors ${
                                    recordingState[idx] === 'recording' 
                                    ? 'bg-red-100 text-red-600 animate-pulse' 
                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                                }`}
                            >
                                <Mic size={20} />
                            </button>
                        </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            <div className="pt-8 pb-safe">
                <button 
                    onClick={onRolePlay}
                    className="w-full bg-gradient-to-r from-primary to-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
                >
                    <span>Start AI Roleplay</span>
                </button>
            </div>
          </div>
        )}

        {/* Vocabulary View */}
        {activeTab === 'vocab' && (
            <div className="grid gap-4">
                {data.vocabulary.map((v, idx) => (
                    <div key={idx} className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{v.word}</h3>
                                <span className="text-sm font-mono text-slate-500">/{v.ipa}/</span>
                            </div>
                            <span className="text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded uppercase">
                                {v.partOfSpeech}
                            </span>
                        </div>
                        <div className="mt-2 space-y-1">
                            <p className="text-slate-600 dark:text-slate-300">{v.meaning}</p>
                            <div className="pt-2 mt-2 border-t border-slate-50 dark:border-slate-700">
                                <p className="text-sm text-slate-500 dark:text-slate-400 italic">"{v.example}"</p>
                                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{v.example_translation}</p>
                            </div>
                            <div className="pt-2">
                                <AudioPlayer text={v.word} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}

        {/* Practice View */}
        {activeTab === 'practice' && (
            <div className="space-y-6">
                {data.quiz.map((q, idx) => {
                    const isAnswered = quizFeedback[idx] !== undefined;
                    const isCorrect = quizFeedback[idx] === true;
                    
                    return (
                        <div key={idx} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
                            <div className="mb-4">
                                <span className="text-xs font-bold text-primary uppercase tracking-wider">Quiz {idx + 1}</span>
                                <p className="text-lg font-medium text-slate-800 dark:text-slate-100 mt-1">{q.question.replace('_______', '______')}</p>
                                <p className="text-sm text-slate-500 mt-1 italic">{q.context}</p>
                            </div>
                            
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    disabled={isCorrect}
                                    value={quizAnswers[idx] || ''}
                                    onChange={(e) => setQuizAnswers({...quizAnswers, [idx]: e.target.value})}
                                    placeholder="Type missing word..."
                                    className={`flex-1 px-4 py-3 rounded-lg border outline-none transition-colors dark:bg-slate-900 dark:text-white ${
                                        isAnswered 
                                        ? (isCorrect ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20') 
                                        : 'border-slate-200 dark:border-slate-600 focus:border-primary focus:ring-1 focus:ring-primary'
                                    }`}
                                />
                                <button 
                                    onClick={() => handleCheckQuiz(idx, q.answer)}
                                    disabled={!quizAnswers[idx] || isCorrect}
                                    className={`px-4 rounded-lg font-bold transition-colors ${
                                        isCorrect 
                                        ? 'bg-green-500 text-white' 
                                        : 'bg-primary text-white disabled:opacity-50'
                                    }`}
                                >
                                    {isCorrect ? <Check /> : 'Check'}
                                </button>
                            </div>
                            {isAnswered && !isCorrect && (
                                <p className="mt-2 text-sm text-red-500">Try again!</p>
                            )}
                        </div>
                    );
                })}
            </div>
        )}
      </div>
    </div>
  );
};

export default ScenarioView;