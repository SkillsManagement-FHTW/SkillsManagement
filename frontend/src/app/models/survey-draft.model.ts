export type SurveyQuestionType = 'text' | 'single_choice' | 'multiple_choice';

export interface SurveyDraftQuestion {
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
  status: 'draft' | 'published' | 'closed';
  createdAt: string;
}
