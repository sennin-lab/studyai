import { FlashcardDeck } from '../components/study/FlashcardDeck';
import { PageHeader } from '../components/ui';

/** スマート暗記カード */
export default function FlashcardPage() {
  return (
    <div>
      <PageHeader title="暗記カード" description="裏返して確認し、「覚えた！」「もう一度」で仕分け復習" />
      <FlashcardDeck />
    </div>
  );
}
