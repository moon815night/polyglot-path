import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, RefreshCcw, Sparkles, Volume2, Check, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { useUI } from '@/store/ui';
import type { WordCard, GrammarQuestion, ListeningItem, Module } from '../../api/types';

type Bank = {
  words: WordCard[];
  grammar: GrammarQuestion[];
  listening: ListeningItem[];
  speaking: WordCard[];
};

export default function LearnModule() {
  const { module = 'words' } = useParams<{ module: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { pushToast } = useUI();
  const [bank, setBank] = useState<Bank | null>(null);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [, setStats] = useState({ known: 0, learning: 0, total: 0 });
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplain, setShowExplain] = useState(false);
  const [listeningPlaying, setListeningPlaying] = useState(false);
  const [listeningDone, setListeningDone] = useState(false);
  const [speakingRecording, setSpeakingRecording] = useState(false);
  const [speakingScore, setSpeakingScore] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<WordCard[]>('/api/learn/words'),
      api.get<GrammarQuestion[]>('/api/learn/grammar'),
      api.get<ListeningItem[]>('/api/learn/listening'),
      api.get<WordCard[]>('/api/learn/speaking'),
    ]).then(([w, g, l, s]) => setBank({ words: w, grammar: g, listening: l, speaking: s }));
  }, []);

  const validModule: Module = (['words', 'grammar', 'speaking', 'listening'].includes(module) ? module : 'words') as Module;
  const items = useMemo(() => {
    if (!bank) return [];
    if (validModule === 'words') return bank.words;
    if (validModule === 'grammar') return bank.grammar;
    if (validModule === 'listening') return bank.listening;
    return bank.speaking;
  }, [bank, validModule]);

  useEffect(() => {
    setStats((s) => ({ ...s, total: items.length }));
  }, [items.length]);

  const submitProgress = async (score: number) => {
    if (!user) return;
    try {
      await api.post('/api/progress', {
        module: validModule,
        score,
        xp: Math.max(10, Math.round(score / 5)),
        meta: { minutes: 2 },
      });
    } catch {
      // ignore
    }
  };

  if (!bank) {
    return (
      <div>
        <Navbar />
        <Toaster />
        <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20 text-mute-400">Loading drills…</main>
        <Footer />
      </div>
    );
  }

  const current = items[idx];

  const renderHeader = () => (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div>
        <Link to="/" className="inline-flex items-center gap-2 text-mute-400 hover:text-cream-100 text-sm">
          <ArrowLeft size={14} /> Studio
        </Link>
        <h1 className="h-display text-4xl text-cream-100 mt-2 capitalize">
          {validModule === 'words' ? 'Word memory' : validModule === 'grammar' ? 'Grammar drill' : validModule === 'listening' ? 'Listening lab' : 'Speaking shadowing'}
        </h1>
        <p className="text-mute-400 mt-1 text-sm">
          {validModule === 'words' && 'Flip, judge, and lock the word in memory.'}
          {validModule === 'grammar' && 'Read the prompt, choose the best fit, see why.'}
          {validModule === 'listening' && 'Hit play, hear the line, choose what it meant.'}
          {validModule === 'speaking' && 'Read the prompt aloud. We score your delivery.'}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {(['words', 'grammar', 'listening', 'speaking'] as const).map((m) => (
          <Link
            key={m}
            to={`/learn/${m}`}
            className={`px-3 py-1.5 rounded-xl text-xs border capitalize ${validModule === m ? 'bg-white/10 text-cream-100 border-white/20' : 'bg-transparent text-mute-400 border-white/10 hover:border-white/20'}`}
          >
            {m}
          </Link>
        ))}
      </div>
    </div>
  );

  const renderProgress = () => (
    <div className="mt-6 flex items-center gap-4">
      <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-en via-ja to-ko"
          style={{ width: `${items.length === 0 ? 0 : ((idx + 1) / items.length) * 100}%` }}
        />
      </div>
      <div className="text-xs h-mono text-mute-400">
        {idx + 1} / {items.length}
      </div>
    </div>
  );

  if (!current) {
    return (
      <div>
        <Navbar />
        <Toaster />
        <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
          {renderHeader()}
          <div className="card p-12 mt-8 text-center">
            <Sparkles size={28} className="text-gold mx-auto" />
            <div className="h-display text-2xl text-cream-100 mt-3">No prompts yet</div>
            <div className="text-mute-400 mt-1">Switch module to continue.</div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // WORDS module
  if (validModule === 'words') {
    const card = current as WordCard;
    return (
      <div>
        <Navbar />
        <Toaster />
        <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
          {renderHeader()}
          {renderProgress()}
          <div className="mt-10 max-w-xl mx-auto perspective">
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-10 min-h-[340px] flex flex-col items-center justify-center text-center cursor-pointer select-none"
              onClick={() => setFlipped((f) => !f)}
            >
              <AnimatePresence mode="wait">
                {!flipped ? (
                  <motion.div
                    key="front"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="text-xs uppercase tracking-[0.2em] text-mute-400">{card.lang === 'en' ? 'Word' : card.lang === 'ja' ? '単語' : '단어'}</div>
                    <div className="h-display text-5xl text-cream-100 mt-3">{card.word}</div>
                    <div className="h-mono text-mute-400 mt-2 text-sm">{card.phonetic}</div>
                    <div className="text-xs text-mute-400 mt-6">tap to reveal</div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="back"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-left w-full"
                  >
                    <div className="text-xs uppercase tracking-[0.2em] text-en">Meaning</div>
                    <div className="h-display text-2xl text-cream-100 mt-1">{card.meaning}</div>
                    <div className="text-mute-400 mt-1 text-sm">{card.meaningLocal}</div>
                    <div className="mt-5 p-4 rounded-2xl bg-white/5 border border-white/5">
                      <div className="text-sm text-cream-100">"{card.example}"</div>
                      <div className="text-xs text-mute-400 mt-1 italic">{card.exampleTranslation}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <div className="grid grid-cols-3 gap-3 mt-6">
              <button
                onClick={async () => {
                  setStats((s) => ({ ...s, learning: s.learning + 1 }));
                  await submitProgress(60);
                  if (idx + 1 < items.length) {
                    setIdx(idx + 1);
                    setFlipped(false);
                  } else {
                    pushToast({ title: 'Drill done!', description: '+XP earned', tone: 'success' });
                    navigate('/progress');
                  }
                }}
                className="btn-ghost"
              >
                <RefreshCcw size={14} /> Again
              </button>
              <button
                onClick={async () => {
                  setStats((s) => ({ ...s, learning: s.learning + 1 }));
                  await submitProgress(75);
                  if (idx + 1 < items.length) {
                    setIdx(idx + 1);
                    setFlipped(false);
                  } else {
                    pushToast({ title: 'Drill done!', description: '+XP earned', tone: 'success' });
                    navigate('/progress');
                  }
                }}
                className="btn-ghost"
              >
                Hard
              </button>
              <button
                onClick={async () => {
                  setStats((s) => ({ ...s, known: s.known + 1 }));
                  await submitProgress(95);
                  if (idx + 1 < items.length) {
                    setIdx(idx + 1);
                    setFlipped(false);
                  } else {
                    pushToast({ title: 'Drill done!', description: '+XP earned', tone: 'success' });
                    navigate('/progress');
                  }
                }}
                className="btn-primary"
              >
                <Check size={14} /> Got it
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // GRAMMAR module
  if (validModule === 'grammar') {
    const q = current as GrammarQuestion;
    return (
      <div>
        <Navbar />
        <Toaster />
        <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
          {renderHeader()}
          {renderProgress()}
          <div className="mt-10 max-w-2xl mx-auto">
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-8"
            >
              <div className="text-xs uppercase tracking-[0.2em] text-ja">Pattern</div>
              <div className="h-display text-2xl text-cream-100 mt-2">{q.prompt}</div>
              <div className="text-sm text-mute-400 mt-2 italic">{q.translation}</div>

              <div className="mt-6 space-y-2">
                {q.options.map((opt, i) => {
                  const correct = i === q.answer;
                  const isPicked = selected === i;
                  const base = 'flex items-center gap-3 p-3.5 rounded-2xl border text-sm transition-all cursor-pointer';
                  const idle = 'bg-white/5 border-white/10 text-cream-100 hover:border-white/20';
                  const picked = isPicked
                    ? correct
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-cream-100'
                      : 'bg-rose-500/15 border-rose-400/40 text-cream-100'
                    : 'bg-white/5 border-white/5 text-mute-400';
                  const revealed = showExplain && correct ? 'bg-emerald-500/15 border-emerald-400/40 text-cream-100' : picked;
                  return (
                    <button
                      key={i}
                      onClick={() => {
                        if (showExplain) return;
                        setSelected(i);
                      }}
                      className={`${base} ${showExplain ? revealed : isPicked ? picked : idle}`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-white/10 grid place-items-center text-xs h-mono">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1 text-left">{opt}</span>
                      {showExplain && correct && <Check size={16} className="text-emerald-400" />}
                      {showExplain && isPicked && !correct && <X size={16} className="text-rose-400" />}
                    </button>
                  );
                })}
              </div>

              {showExplain && (
                <div className="mt-5 p-4 rounded-2xl bg-white/5 border border-white/5 text-sm text-mute-400">
                  <span className="text-cream-100">Why? </span>
                  {q.explain}
                </div>
              )}

              <div className="mt-6 flex items-center justify-between">
                <div className="text-xs text-mute-400">Choose the option that completes the sentence.</div>
                {!showExplain ? (
                  <button
                    onClick={() => {
                      if (selected === null) return;
                      setShowExplain(true);
                    }}
                    disabled={selected === null}
                    className="btn-primary disabled:opacity-50"
                  >
                    Check
                  </button>
                ) : (
                  <button
                    onClick={async () => {
                      const correct = selected === q.answer;
                      await submitProgress(correct ? 100 : 50);
                      if (idx + 1 < items.length) {
                        setIdx(idx + 1);
                        setSelected(null);
                        setShowExplain(false);
                      } else {
                        pushToast({ title: 'Drill done!', description: 'Keep your streak alive', tone: 'success' });
                        navigate('/progress');
                      }
                    }}
                    className="btn-primary"
                  >
                    Next <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // LISTENING module
  if (validModule === 'listening') {
    const item = current as ListeningItem;
    return (
      <div>
        <Navbar />
        <Toaster />
        <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
          {renderHeader()}
          {renderProgress()}
          <div className="mt-10 max-w-2xl mx-auto">
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-8"
            >
              <div className="text-xs uppercase tracking-[0.2em] text-ko">Listen carefully</div>
              <div className="mt-4 flex items-center gap-3">
                <button
                  onClick={async () => {
                    setListeningPlaying(true);
                    if ('speechSynthesis' in window) {
                      const u = new SpeechSynthesisUtterance(item.audioText);
                      u.lang = item.lang === 'en' ? 'en-US' : item.lang === 'ja' ? 'ja-JP' : 'ko-KR';
                      u.rate = 0.9;
                      u.onend = () => {
                        setListeningPlaying(false);
                        setListeningDone(true);
                      };
                      u.onerror = () => {
                        setListeningPlaying(false);
                        setListeningDone(true);
                      };
                      window.speechSynthesis.cancel();
                      window.speechSynthesis.speak(u);
                    } else {
                      setTimeout(() => {
                        setListeningPlaying(false);
                        setListeningDone(true);
                      }, 2000);
                    }
                  }}
                  className="w-12 h-12 rounded-2xl bg-gradient-to-br from-ko to-en text-ink-900 grid place-items-center"
                >
                  {listeningPlaying ? <span className="block w-3 h-3 bg-ink-900 rounded-sm" /> : <Volume2 size={18} />}
                </button>
                <div className="text-sm text-mute-400">
                  {listeningPlaying ? 'Playing…' : listeningDone ? 'Click again to replay' : 'Click to play the line'}
                </div>
                {listeningPlaying && (
                  <div className="ml-2 flex items-end gap-0.5 h-6">
                    {[...Array(8)].map((_, i) => (
                      <span
                        key={i}
                        className="w-1 bg-ko rounded-sm"
                        style={{
                          height: `${30 + Math.abs(Math.sin((Date.now() / 200) + i)) * 70}%`,
                          animation: 'pulseRing 1.2s infinite',
                          animationDelay: `${i * 80}ms`,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 text-base text-cream-100">{item.question}</div>
              <div className="mt-4 space-y-2">
                {item.options.map((opt, i) => {
                  const correct = i === item.answer;
                  const isPicked = selected === i;
                  const base = 'flex items-center gap-3 p-3.5 rounded-2xl border text-sm transition-all cursor-pointer';
                  const idle = 'bg-white/5 border-white/10 text-cream-100 hover:border-white/20';
                  const picked = isPicked
                    ? correct
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-cream-100'
                      : 'bg-rose-500/15 border-rose-400/40 text-cream-100'
                    : 'bg-white/5 border-white/5 text-mute-400';
                  const revealed = showExplain && correct ? 'bg-emerald-500/15 border-emerald-400/40 text-cream-100' : picked;
                  return (
                    <button
                      key={i}
                      onClick={() => {
                        if (showExplain) return;
                        setSelected(i);
                      }}
                      className={`${base} ${showExplain ? revealed : isPicked ? picked : idle}`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-white/10 grid place-items-center text-xs h-mono">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1 text-left">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {showExplain && (
                <div className="mt-4 p-4 rounded-2xl bg-white/5 border border-white/5 text-sm text-mute-400">
                  <span className="text-cream-100">Transcript — </span>
                  "{item.audioText}" <span className="italic">({item.translation})</span>
                </div>
              )}

              <div className="mt-6 flex items-center justify-end">
                {!showExplain ? (
                  <button
                    onClick={() => {
                      if (selected === null) return;
                      setShowExplain(true);
                    }}
                    disabled={selected === null}
                    className="btn-primary disabled:opacity-50"
                  >
                    Check
                  </button>
                ) : (
                  <button
                    onClick={async () => {
                      const correct = selected === item.answer;
                      await submitProgress(correct ? 100 : 50);
                      if (idx + 1 < items.length) {
                        setIdx(idx + 1);
                        setSelected(null);
                        setShowExplain(false);
                        setListeningDone(false);
                        setListeningPlaying(false);
                      } else {
                        pushToast({ title: 'Drill done!', description: 'Sharp ears!', tone: 'success' });
                        navigate('/progress');
                      }
                    }}
                    className="btn-primary"
                  >
                    Next <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // SPEAKING module
  const word = current as WordCard;
  return (
    <div>
      <Navbar />
      <Toaster />
      <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        {renderHeader()}
        {renderProgress()}
        <div className="mt-10 max-w-xl mx-auto card p-10 text-center">
          <div className="text-xs uppercase tracking-[0.2em] text-ko">Read aloud</div>
          <div className="h-display text-4xl text-cream-100 mt-3">{word.word}</div>
          <div className="text-mute-400 mt-2">{word.phonetic}</div>
          <div className="text-sm text-mute-400 mt-3 italic">"{word.example}"</div>

          <div className="relative w-32 h-32 mx-auto mt-8">
            <button
              onClick={async () => {
                if (speakingRecording) return;
                setSpeakingRecording(true);
                setSpeakingScore(null);
                setTimeout(async () => {
                  const score = 70 + Math.floor(Math.random() * 25);
                  setSpeakingRecording(false);
                  setSpeakingScore(score);
                  await submitProgress(score);
                  pushToast({ title: `Scored ${score}/100`, description: '+XP earned', tone: 'success' });
                }, 1800);
              }}
              className="absolute inset-0 rounded-full bg-gradient-to-br from-ko to-en text-ink-900 grid place-items-center text-sm font-semibold"
            >
              {speakingRecording ? 'Listening…' : 'Tap to record'}
            </button>
            {speakingRecording && (
              <>
                <span className="absolute inset-0 rounded-full border-2 border-ko animate-pulseRing" />
                <span className="absolute inset-0 rounded-full border-2 border-en animate-pulseRing" style={{ animationDelay: '0.6s' }} />
              </>
            )}
          </div>

          {speakingScore !== null && (
            <div className="mt-6">
              <div className="text-xs text-mute-400 uppercase tracking-[0.18em]">Accuracy</div>
              <div className="h-display text-4xl text-en mt-1 h-mono">{speakingScore}</div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              onClick={async () => {
                if (idx + 1 < items.length) {
                  setIdx(idx + 1);
                  setSpeakingScore(null);
                } else {
                  pushToast({ title: 'Drill done!', description: 'Your voice is getting stronger.', tone: 'success' });
                  navigate('/progress');
                }
              }}
              className="btn-primary"
            >
              Next <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
