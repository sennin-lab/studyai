import { useState } from 'react';
import { FlashcardDeck } from '../components/study/FlashcardDeck';
import { Quiz } from '../components/study/Quiz';
import { TutorChat } from '../components/tutor/TutorChat';
import { PageHeader, Tabs } from '../components/ui';

type AiTab = 'tutor' | 'quiz' | 'cards';

const TABS: { id: AiTab; label: string }[] = [
  { id: 'tutor', label: '先生に質問' },
  { id: 'quiz', label: 'クイズ' },
  { id: 'cards', label: '暗記カード' },
];

/** AI：先生への質問・4択クイズ・暗記カード */
export default function AiPage() {
  const [tab, setTab] = useState<AiTab>('tutor');
  return (
    <div className="space-y-6">
      <PageHeader title="AI" description="わからないところを聞いたり、問題や暗記カードで練習したりできます" />
      <Tabs items={TABS} value={tab} onChange={setTab} />
      {tab === 'tutor' && <TutorChat />}
      {tab === 'quiz' && <Quiz />}
      {tab === 'cards' && <FlashcardDeck />}
    </div>
  );
}
