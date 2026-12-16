import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { todayStr } from '../lib/utils';
import type { StudyLog } from '../types';

const ymd = (d: Date) => d.toLocaleDateString('sv-SE');

/** 連続学習日数。今日がまだでも昨日までの連続を数える */
function calcStreak(dates: Set<string>) {
  const d = new Date();
  let streak = 0;
  if (!dates.has(ymd(d))) d.setDate(d.getDate() - 1);
  while (dates.has(ymd(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function useStudyStats() {
  const [logs, setLogs] = useState<StudyLog[]>([]);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('study_logs')
      .select('log_date,minutes,problems_solved')
      .order('log_date', { ascending: false })
      .limit(400);
    setLogs((data ?? []) as StudyLog[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const addStudy = useCallback(async (minutes: number, problems = 0) => {
    const today = todayStr();
    const { data: row } = await supabase
      .from('study_logs')
      .select('minutes,problems_solved')
      .eq('log_date', today)
      .maybeSingle();

    await supabase.from('study_logs').upsert(
      {
        log_date: today,
        minutes: (row?.minutes ?? 0) + minutes,
        problems_solved: (row?.problems_solved ?? 0) + problems,
      },
      { onConflict: 'user_id,log_date' },
    );
    await load();
  }, [load]);

  const streak = useMemo(() => calcStreak(new Set(logs.map((l) => l.log_date))), [logs]);
  const todayLog = logs.find((l) => l.log_date === todayStr());

  return {
    streak,
    todayMinutes: todayLog?.minutes ?? 0,
    todayProblems: todayLog?.problems_solved ?? 0,
    addStudy,
  };
}
