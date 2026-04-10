export interface Transaction {
  id: string;
  type: 'spend' | 'saving' | 'investment';
  category: string;
  amount: number;
  date: string;
  note?: string;
}

export interface Skill {
  id: string;
  name: string;
  progress: number; // 0 to 100
  milestones: string[];
  category: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  hours: number;
  completed: boolean;
  date: string;
  category: string;
  reminderTime?: string;
  recurrence?: 'none' | 'daily' | 'weekly';
}

export interface AppState {
  transactions: Transaction[];
  skills: Skill[];
  tasks: Task[];
  userName: string;
  userBio?: string;
  userGoal?: string;
  userAvatar?: string;
  currency: 'USD' | 'INR';
}
