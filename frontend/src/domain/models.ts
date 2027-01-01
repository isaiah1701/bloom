export type DateKey = string;
export type Frequency = 'Daily' | 'Weekly' | 'Monthly' | 'Every 2 months' | 'Once';
export type Period = 'Week' | 'Month' | 'Year';
export type Status = 'on_track' | 'behind' | 'reset' | 'not_due';
export type Mode = 'islamic' | 'general';
export type Tone = 'gentle' | 'balanced' | 'direct';
export type Widget = 'calendar' | 'quote' | 'prayers' | 'daily' | 'weeklyGoals' | 'fasting' | 'wrapped' | 'journal' | 'garden';
export type QuoteMode = 'auto' | 'islamic' | 'general' | 'custom';
export type Category = {id: string; name: string; icon: string; description: string; archived?: boolean};
export type Goal = {id: string; categoryId: string; name: string; frequency: Frequency; target: number; unit: string; start: DateKey; due?: DateKey; icon: string; archived?: boolean};
export type Activity = {id: string; goalId: string; date: DateKey; amount: number};
export type Reflection = {date: DateKey; answers: string[]};
export type ChatMessage = {role: 'user' | 'assistant'; text: string};
export type Prayer = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
export type Preferences = {
  widgets: Record<Widget, boolean>; mode: Mode; quoteMode: QuoteMode; customQuote: string;
  city: string; asr: 1 | 2; method: 'MWL' | 'ISNA' | 'Egyptian'; questions: string[];
  aiConsent: boolean; shareJournal: boolean; shareFaith: boolean; shareFinance: boolean; tone: Tone;
  plusPreview: boolean;
};
export type BloomState = {
  version: 1; demo: boolean; categories: Category[]; goals: Goal[]; activities: Activity[];
  fasts: DateKey[]; prayerLogs: Record<DateKey, Prayer[]>; reflections: Reflection[];
  preferences: Preferences; messages: ChatMessage[];
};
export type GoalProgress = {actual: number; target: number; expected: number; percentage: number; status: Status};
