import { AnnouncementBoard } from '../components/school/AnnouncementBoard';
import { PageHeader } from '../components/ui';

/** 先生からのお知らせ */
export default function AnnouncementsPage() {
  return (
    <div>
      <PageHeader title="お知らせ" description="先生からの連絡を確認し、既読をつけましょう" />
      <AnnouncementBoard />
    </div>
  );
}
