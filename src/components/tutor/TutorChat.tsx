import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LEVELS, STUDY_SUBJECTS, SUBJECTS } from '../../constants';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { askTutor } from '../../services/aiService';
import { EASE_STANDARD } from '../../lib/motion';
import type { ChatMessage, StudyLevel, SubjectKey } from '../../types';
import { Button, Chip, TypingDots, fieldCls } from '../ui';

/** AI先生チャット（時間割の「AI先生に質問」から教科・単元を引き継ぐ） */
export function TutorChat() {
  const location = useLocation();
  const incoming = (location.state ?? {}) as { subject?: SubjectKey; unit?: string };

  const [subject, setSubject] = useLocalStorage<SubjectKey>('tutor.subject', 'math');
  const [level, setLevel] = useLocalStorage<StudyLevel>('tutor.level', 'standard');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState(
    incoming.unit ? `${incoming.unit}について、どこから理解すればいいか教えてください` : '',
  );
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (incoming.subject && STUDY_SUBJECTS.includes(incoming.subject)) setSubject(incoming.subject);
  }, [incoming.subject, setSubject]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const history = messages;
    setMessages([...history, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);
    try {
      const reply = await askTutor(history, subject, level, text);
      setMessages((p) => [...p, { role: 'assistant', content: reply }]);
    } catch (e) {
      setMessages((p) => [
        ...p,
        { role: 'assistant', content: e instanceof Error ? e.message : 'エラーが発生しました' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[70vh] flex-col gap-4">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {STUDY_SUBJECTS.map((s) => (
            <Chip key={s} selected={subject === s} onClick={() => setSubject(s)}>{SUBJECTS[s].label}</Chip>
          ))}
        </div>
        <div className="flex gap-2">
          {(Object.keys(LEVELS) as StudyLevel[]).map((l) => (
            <Chip key={l} selected={level === l} onClick={() => setLevel(l)}>{LEVELS[l]}</Chip>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-elev1">
        {messages.length === 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="pt-10 text-center text-sm text-slate-500"
          >
            わからないところを質問してみましょう。答えではなく、ヒントから一緒に考えます。
          </motion.p>
        )}
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: EASE_STANDARD }}
              className={clsx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}
            >
              <div
                className={clsx(
                  'max-w-[80%] whitespace-pre-wrap rounded-3xl px-4 py-3 text-sm leading-relaxed shadow-elev1',
                  m.role === 'user'
                    ? 'rounded-br-md bg-blue-600 text-white'
                    : 'rounded-bl-md border border-slate-200 bg-slate-50 text-slate-900',
                )}
              >
                {m.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && <TypingDots />}
        <div ref={bottomRef} />
      </div>

      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <textarea
          className={clsx(fieldCls, 'h-12 flex-1 resize-none py-3')}
          placeholder="質問を入力"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send();
            }
          }}
        />
        <Button type="submit" disabled={loading || !input.trim()}>
          <Send size={16} /> 送信
        </Button>
      </form>
    </div>
  );
}
