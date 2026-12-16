import type {
  AnnouncementCategory, InquiryCategory, InquiryStatus, StudyLevel, SubjectKey,
} from '../types';

export const SUBJECTS: Record<SubjectKey, { label: string; color: string }> = {
  math: { label: '数学', color: '#2563EB' },
  english: { label: '英語', color: '#3B82F6' },
  japanese: { label: '国語', color: '#1D4ED8' },
  science: { label: '理科', color: '#60A5FA' },
  social: { label: '社会', color: '#1E293B' },
  break: { label: '休憩', color: '#CBD5E1' },
};

export const STUDY_SUBJECTS: SubjectKey[] = ['math', 'english', 'japanese', 'science', 'social'];

export const LEVELS: Record<StudyLevel, string> = {
  basic: '超基礎',
  standard: '標準',
  advanced: '応用',
};

export const PRESETS = [
  { id: 'test2w', label: '定期テスト2週間前', hint: '範囲の総復習と苦手単元の演習を中心に、複数教科をバランスよく' },
  { id: 'club', label: '部活と両立（平日）', hint: '平日は短時間で高効率の学習、就寝前は暗記の復習' },
  { id: 'holiday', label: '休日しっかり演習', hint: '休日は長めの演習ブロックと適度な休憩を配置' },
  { id: 'weak', label: '苦手科目克服', hint: '苦手科目に毎日時間を割き、基礎→標準→応用の順で段階的に' },
];

export const CATEGORY_META: Record<AnnouncementCategory, string> = {
  important: '重要',
  test: 'テスト',
  assignment: '課題',
  event: '学校行事',
};

export const INQUIRY_CATEGORIES: Record<InquiryCategory, string> = {
  bug: '不具合',
  usage: '使い方',
  account: 'アカウント',
  other: 'その他',
};

export const INQUIRY_STATUS: Record<InquiryStatus, string> = {
  open: '受付済み',
  in_progress: '確認中',
  answered: '回答済み',
};

export const FOCUS_PRESETS = [15, 25, 45];
