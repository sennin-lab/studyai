import { AssignmentList } from '../components/school/AssignmentList';
import { PageHeader } from '../components/ui';

/** 課題提出（AI添削なし・提出状況の管理のみ） */
export default function AssignmentsPage() {
  return (
    <div>
      <PageHeader title="課題提出" description="先生から出された課題を確認して、解答やファイルを提出できます" />
      <AssignmentList />
    </div>
  );
}
