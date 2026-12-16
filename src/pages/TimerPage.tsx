import { PageHeader } from '../components/ui';
import { PomodoroPanel } from '../components/timer/PomodoroPanel';

/** 集中タイマーと学習記録 */
export default function TimerPage() {
  return (
    <div>
      <PageHeader title="集中タイマー" description="25分集中・5分休憩で、学習を習慣に" />
      <PomodoroPanel />
    </div>
  );
}
