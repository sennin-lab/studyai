import { TutorChat } from '../components/tutor/TutorChat';
import { PageHeader } from '../components/ui';

/** AI先生に質問（答えより、ヒントで一緒に考える） */
export default function TutorPage() {
  return (
    <div>
      <PageHeader title="AI先生に質問" description="教科とレベルを選んで、わからないところを聞いてみましょう" />
      <TutorChat />
    </div>
  );
}
