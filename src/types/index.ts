export type SubjectKey = 'math' | 'english' | 'japanese' | 'science' | 'social' | 'break';
export type StudyLevel = 'basic' | 'standard' | 'advanced';
export type AnnouncementCategory = 'important' | 'test' | 'assignment' | 'event';
export type InquiryCategory = 'bug' | 'usage' | 'account' | 'other';
export type InquiryStatus = 'open' | 'in_progress' | 'answered';
export type DocKind = 'memo' | 'slide';

export interface AppUser {
  id: string;
  email: string;
  displayName: string;
}

export interface Classroom {
  id: string;
  name: string;
  description: string;
  invite_code: string;
  owner_id: string;
  created_at: string;
}

export interface TimetableBlock {
  id: string;
  plan_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM(:SS)
  end_time: string;
  subject: SubjectKey;
  title: string;
  unit: string | null;
  is_break: boolean;
  done: boolean;
}

export type DraftBlock = Omit<TimetableBlock, 'id' | 'done'>;

export interface PlanInput {
  goal: string;
  examDate: string;
  clubReturnTime: string;
  weakSubjects: SubjectKey[];
  presetId: string | null;
  days: number;
}

export interface StudyLog {
  log_date: string;
  minutes: number;
  problems_solved: number;
}

export interface Assignment {
  id: string;
  classroom_id: string;
  title: string;
  subject: SubjectKey;
  description: string;
  due_date: string;
}

export type AssignmentDraft = {
  title: string;
  subject: SubjectKey;
  description: string;
  due_date: string;
};

export interface Submission {
  assignment_id: string;
  answer_text: string;
  file_path: string | null;
  submitted_at: string;
}

export interface Announcement {
  id: string;
  classroom_id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  created_at: string;
}

export type AnnouncementDraft = {
  title: string;
  body: string;
  category: AnnouncementCategory;
};

export interface Inquiry {
  id: string;
  category: InquiryCategory;
  body: string;
  status: InquiryStatus;
  reply: string | null;
  created_at: string;
}

export interface Slide {
  id: string;
  title: string;
  body: string;
}

export interface MemoContent {
  text: string;
}

export interface SlideContent {
  slides: Slide[];
}

export type DocContent = MemoContent | SlideContent;

export interface Doc {
  id: string;
  classroom_id: string;
  kind: DocKind;
  title: string;
  content: DocContent;
  updated_at: string;
}

export interface QuizQuestion {
  question: string;
  choices: string[];
  answer_index: number;
  explanation: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  status: 'new' | 'learned' | 'review';
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
