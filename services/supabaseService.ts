
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://eqvvgnmwibywfdtnlgld.supabase.co';
const supabaseAnonKey = 'sb_publishable_8qgR8-XVpe5F718R28CrmQ_inImfpDm';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const checkSupabaseConnection = async (): Promise<boolean> => {
  try {
    const { error } = await supabase.from('quizzes').select('id').limit(1);
    if (error) {
      console.warn("Supabase check failed. Likely missing 'quizzes' table:", error.message);
      return false;
    }
    return true;
  } catch (e) {
    return false;
  }
};

export const saveQuizToSupabase = async (quiz: any) => {
  const { data, error } = await supabase
    .from('quizzes')
    .insert([quiz])
    .select();
  if (error) {
    console.error('Supabase Save Quiz Error:', error.message);
    alert(`Database Error: ${error.message}. Ensure you have created the 'quizzes' table in Supabase!`);
  }
  return { data, error };
};

export const saveAttemptToSupabase = async (attempt: any) => {
  const { data, error } = await supabase
    .from('attempts')
    .insert([attempt])
    .select();
  if (error) console.error('Supabase Save Attempt Error:', error.message);
  return { data, error };
};

export const fetchQuizzesFromSupabase = async () => {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*');
  if (error) return [];
  return data || [];
};

export const fetchQuizById = async (id: string) => {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*')
    .eq('id', id)
    .maybeSingle();
    
  if (error) {
    console.error('Supabase Fetch Quiz Error:', error.message);
    return null;
  }
  return data;
};

export const fetchAttemptsFromSupabase = async () => {
  const { data, error } = await supabase
    .from('attempts')
    .select('*');
  if (error) return [];
  return data || [];
};

export const fetchAttemptsByQuizId = async (quizId: string) => {
  const { data, error } = await supabase
    .from('attempts')
    .select('*')
    .eq('quizId', quizId);
  if (error) return [];
  return data || [];
};
