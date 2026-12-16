import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnnouncementBoard } from '../components/classroom/AnnouncementBoard';
import { AssignmentList } from '../components/classroom/AssignmentList';
import { ComposeDialog } from '../components/classroom/ComposeDialog';
import { DocList } from '../components/workspace/DocList';
import { Badge, Card, EmptyState, FAB, Tabs } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { useClassroom } from '../hooks/useClassrooms';
import { useAnnouncements, useAssignments } from '../hooks/useClassroomContent';
import { useDocuments } from '../hooks/useDocuments';

type TabId = 'work' | 'assign' | 'notice';

const TABS: { id: TabId; label: string }[] = [
  { id: 'work', label: 'ワークスペース' },
  { id: 'assign', label: '課題' },
  { id: 'notice', label: 'お知らせ' },
];

/** クラス画面：ワークスペース・課題・クラスからのお知らせ */
export default function ClassroomPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { classroom, loaded } = useClassroom(id);
  const { assignments, submissions, submit, addAssignment } = useAssignments(id);
  const { items, markRead, addAnnouncement } = useAnnouncements(id);
  const { docs, create, remove } = useDocuments(id);
  const [tab, setTab] = useState<TabId>('work');
  const [compose, setCompose] = useState<'assignment' | 'announcement' | null>(null);

  if (!loaded) return <div className="h-40 animate-pulse rounded-2xl bg-slate-200/70" />;
  if (!classroom) return <EmptyState>クラスが見つからないか、参加していません。</EmptyState>;

  const isOwner = classroom.owner_id === user?.id;

  const onCreateDoc = async (kind: 'memo' | 'slide') => {
    const newId = await create(kind);
    navigate(`/classrooms/${id}/docs/${newId}`);
  };

  const onDeleteDoc = (d: { id: string; title: string }) => {
    if (window.confirm(`「${d.title}」を削除しますか？`)) void remove(d.id);
  };

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-blue-100 text-xl font-medium text-blue-900">
          {classroom.name.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-medium text-slate-900">{classroom.name}</h2>
          <p className="text-sm text-slate-600">{classroom.description || '説明はありません'}</p>
        </div>
        {isOwner && <Badge>招待コード {classroom.invite_code}</Badge>}
      </Card>

      <Tabs items={TABS} value={tab} onChange={setTab} />

      {tab === 'work' && (
        <DocList classroomId={id} docs={docs} onCreate={(k) => void onCreateDoc(k)} onDelete={onDeleteDoc} />
      )}
      {tab === 'assign' && (
        <AssignmentList
          assignments={assignments}
          submissions={submissions}
          onSubmit={(aid, text, file) => submit(aid, text, file)}
        />
      )}
      {tab === 'notice' && <AnnouncementBoard items={items} onRead={markRead} />}

      {isOwner && tab !== 'work' && (
        <FAB
          label={tab === 'assign' ? '課題を出す' : 'お知らせを送る'}
          icon={<Plus size={20} />}
          extended
          onClick={() => setCompose(tab === 'assign' ? 'assignment' : 'announcement')}
        />
      )}

      <ComposeDialog
        open={compose !== null}
        kind={compose ?? 'assignment'}
        onClose={() => setCompose(null)}
        onAssignment={addAssignment}
        onAnnouncement={addAnnouncement}
      />
    </div>
  );
}
