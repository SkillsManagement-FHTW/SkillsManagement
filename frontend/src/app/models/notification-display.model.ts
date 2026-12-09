export type NotificationCategory =
  | 'action_required'
  | 'just_read';

export type NotificationProgress =
  | 'unread'
  | 'read'
  | 'in_progress'
  | 'completed';

export type NotificationAction =
  | 'survey'
  | 'thesis_supervision'
  | 'none';

export interface NotificationDisplay {
  id: string;
  type: 'survey' | 'info';
  survey?: string;
  category: NotificationCategory;
  action: NotificationAction;

  title: string;
  description: string;
  deadline?: string;

  progress: NotificationProgress;
  supervisionAnswer?: 'yes' | 'no';
}
