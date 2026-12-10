export interface Notification {
  _id: string;
  type: 'survey' | 'info';
  category: 'action_required' | 'just_read';
  title: string;
  deadline?: string | Date;
  status: 'open' | 'read' | 'expired';
  description: string;
  survey?: string;
}
