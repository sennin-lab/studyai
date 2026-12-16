import { AnnouncementBoard } from '../components/classroom/AnnouncementBoard';
import { PageHeader } from '../components/ui';
import { useMyClassrooms } from '../hooks/useClassrooms';
import { useAnnouncements } from '../hooks/useClassroomContent';

/** お知らせ：所属するすべてのクラスの連絡を一覧 */
export default function AnnouncementsPage() {
  const { items, markRead } = useAnnouncements();
  const { classrooms } = useMyClassrooms();
  const names: Record<string, string> = Object.fromEntries(classrooms.map((c) => [c.id, c.name]));

  return (
    <div>
      <PageHeader title="お知らせ" description="先生からの連絡を確認し、既読をつけましょう" />
      <AnnouncementBoard items={items} onRead={markRead} classNames={names} />
    </div>
  );
}
