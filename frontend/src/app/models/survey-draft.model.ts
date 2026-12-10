export type SurveyQuestionType = 'text' | 'single_choice' | 'multiple_choice';
export type SurveyAudienceMode = 'selected_users' | 'competence_field' | 'role' | 'all_lecturers';

export interface SurveyTargetAudience {
  mode: SurveyAudienceMode;
  userIds?: string[];
  competenceField?: string;
  role?: string;
}

export interface SurveyDraftQuestion {
  _id?: string;
  text: string;
  type: SurveyQuestionType;
  options: string[];
  required: boolean;
}

export interface SurveyDraft {
  _id: string;
  title: string;
  description: string;
  deadline: string;
  questions: SurveyDraftQuestion[];
  recipients?: string[];
  anonymous?: boolean;
  targetAudience?: SurveyTargetAudience;
  status: 'draft' | 'published' | 'closed';
  createdAt: string;
}
