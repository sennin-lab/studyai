import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { Check, Loader2, RotateCcw, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useStudy } from '../../contexts/StudyContext';
import { listContainer, listItem, EASE_STANDARD } from '../../lib/motion';
import { supabase } from '../../lib/supabase';
import { errMsg } from '../../lib/utils';
import { generateQuiz } from '../../services/aiService';
import type { QuizQuestion } from '../../types';
import { Button, Card, ProgressBar, Stat, fieldCls } from '../ui';

const LABELS = ['A', 'B', 'C', 'D'];

/** 4択クイズ（AI生成・即時採点） */
export function Quiz() {
  const { stats } = useStudy();
  const [unit, setUnit] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const savedRef = useRef(false);

  const answeredCount = Object.keys(answers).length;
  const finished = questions.length > 0 && answeredCount === questions.length;
  const score = questions.reduce((s, q, i) => s + (answers[i] === q.answer_index ? 1 : 0), 0);

  // 全問回答時に結果と学習記録を保存（1回だけ）
  useEffect(() => {
    if (!finished || savedRef.current) return;
    savedRef.current = true;
    void (async () => {
      await supabase.from('quiz_results').insert({ unit, score, total: questions.length });
      await stats.addStudy(0, questions.length);
    })();
  }, [finished, unit, score, questions.length, stats]);

  const generate = async () => {
    if (!unit.trim()) return;
    setBusy(true);
    setError(null);
    setAnswers({});
    savedRef.current = false;
    try {
      const qs = await generateQuiz(unit.trim());
      if (!qs.length) throw new Error('問題を作成できませんでした。単元名を変えてお試しください。');
      setQuestions(qs);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const select = (qi: number, ci: number) => {
    if (answers[qi] !== undefined) return;
    setAnswers((p) => ({ ...p, [qi]: ci }));
  };

  const reset = () => {
    setQuestions([]);
    setAnswers({});
    savedRef.current = false;
  };

  if (questions.length === 0) {
    return (
      <Card className="space-y-4">
        <p className="text-sm text-slate-500">単元名を入力すると、AIが4択問題を5問作成します。</p>
        <form
          className="flex flex-col gap-3 md:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            void generate();
          }}
        >
          <input
            className={fieldCls}
            placeholder="例：二次関数の頂点と軸"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          />
          <Button type="submit" disabled={busy || !unit.trim()} className="md:w-40">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            問題を作成
          </Button>
        </form>
        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="rounded-2xl bg-slate-100 p-3 text-sm">{error}</motion.p>
          )}
        </AnimatePresence>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center gap-6">
        <div className="min-w-48 flex-1">
          <p className="text-sm text-slate-500">単元：{unit}</p>
          <ProgressBar value={(answeredCount / questions.length) * 100} className="mt-3" />
        </div>
        <Stat label="正解数" value={`${score} / ${questions.length}`} />
        <Button variant="outlined" onClick={reset}><RotateCcw size={16} /> 別の単元</Button>
      </Card>

      <motion.div variants={listContainer} initial="hidden" animate="show" className="space-y-4">
        {questions.map((q, qi) => {
          const picked = answers[qi];
          const answered = picked !== undefined;
          return (
            <motion.div key={qi} variants={listItem}>
              <Card className="space-y-3">
                <p className="text-xs font-medium text-blue-700">第{qi + 1}問</p>
                <p className="font-medium leading-relaxed">{q.question}</p>
                <div className="grid gap-2 md:grid-cols-2">
                  {q.choices.map((choice, ci) => {
                    const isCorrect = ci === q.answer_index;
                    const isPicked = ci === picked;
                    return (
                      <motion.button
                        key={ci}
                        type="button"
                        disabled={answered}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => select(qi, ci)}
                        className={clsx(
                          'flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-colors',
                          answered && isCorrect && 'border-blue-600 bg-blue-50',
                          answered && isPicked && !isCorrect && 'border-slate-900 bg-slate-100',
                          !answered && 'border-slate-200 bg-white hover:bg-slate-50',
                          answered && !isCorrect && !isPicked && 'border-slate-200 bg-white opacity-60',
                        )}
                      >
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-slate-300 text-xs">
                          {LABELS[ci]}
                        </span>
                        <span className="flex-1">{choice}</span>
                        {answered && isCorrect && <Check size={16} className="text-blue-600" />}
                        {answered && isPicked && !isCorrect && <X size={16} />}
                      </motion.button>
                    );
                  })}
                </div>
                <AnimatePresence>
                  {answered && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3, ease: EASE_STANDARD }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                        <p className="mb-1 font-medium text-slate-900">
                          {picked === q.answer_index ? '正解！' : `不正解…（正解は ${LABELS[q.answer_index]}）`}
                        </p>
                        {q.explanation}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      <AnimatePresence>
        {finished && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            <Card className="text-center">
              <p className="text-sm text-slate-500">結果</p>
              <p className="mt-2 text-4xl font-semibold tabular-nums">{score} / {questions.length}</p>
              <p className="mt-2 text-sm text-slate-500">
                {score === questions.length ? '全問正解！すばらしいです。' : '解説を読んで、もう一度挑戦してみましょう。'}
              </p>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
