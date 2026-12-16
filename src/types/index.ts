export type SubjectKey = 'math' | 'english' | 'japanese' | 'science' | 'social' | 'break';
export type StudyLevel = 'basic' | 'standard' | 'advanced';
export type AnnouncementCategory = 'important' | 'test' | 'assignment' | 'event';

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
  title: string;
  subject: SubjectKey;
  description: string;
  due_date: string;
}

export interface Submission {
  assignment_id: string;
  answer_text: string;
  file_path: string | null;
  submitted_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  created_at: string;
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
