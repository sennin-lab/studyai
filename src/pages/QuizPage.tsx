import { Quiz } from '../components/study/Quiz';
import { PageHeader } from '../components/ui';

/** 4択クイズ（AI生成・即時採点） */
export default function QuizPage() {
  return (
    <div>
      <PageHeader title="AIクイズ" description="単元名を入力して、4択問題で理解を確かめましょう" />
      <Quiz />
    </div>
  );
}
