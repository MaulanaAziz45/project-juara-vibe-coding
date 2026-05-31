export interface FlowTask {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  burnoutPreventionAdvice: string;
  order: number;
  urgencyLevel: 'high' | 'medium' | 'low';
  status: 'pending' | 'focused' | 'completed';
  scheduledTime: string;
  phaseName: string;
  isReminderSet: boolean;
}

export interface ProjectBreakdownResponse {
  projectName: string;
  projectDescription: string;
  burnoutPreventionStrategy: string;
  scheduleOverview: string;
  tasks: FlowTask[];
}

export interface UserProfile {
  email: string;
  name: string;
  avatar: string;
  role?: string;
}

export interface AppState {
  user: UserProfile | null;
  onboardingStep: number;
  hasSeenOnboarding: boolean;
  projectName: string;
  projectDesc: string;
  tasks: FlowTask[];
  burnoutStr: string;
  scheduleOverview: string;
  activeTaskId: string | null;
  workingStyle: 'focus' | 'balanced' | 'steady';
  burnoutPreference: 'easy' | 'regular' | 'challenging';
}
