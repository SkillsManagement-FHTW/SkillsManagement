import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { AbstractControl, FormArray, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { SurveyAudienceMode, SurveyDraft, SurveyDraftQuestion, SurveyQuestionType } from '../../../models/survey-draft.model';
import { SurveyService } from '../../../core/services/survey/survey.service';
import { UserService } from '../../../core/services/user/user.service';
import { User } from '../../../models/user.model';
import { UserRole } from '../../../models/enums/user-roles.enum';
import { CompetenceField } from '../../../models/enums/competence-field.enum';

interface QuestionControls {
  text: FormControl<string>;
  type: FormControl<SurveyQuestionType>;
  required: FormControl<boolean>;
  options: FormArray<FormControl<string>>;
}

type QuestionForm = FormGroup<QuestionControls>;

interface SurveyFormControls {
  title: FormControl<string>;
  description: FormControl<string>;
  deadline: FormControl<string>;
  questions: FormArray<QuestionForm>;
  anonymous: FormControl<boolean>;
  audienceMode: FormControl<SurveyAudienceMode>;
  competenceField: FormControl<string>;
  audienceRole: FormControl<string>;
}

type SurveyForm = FormGroup<SurveyFormControls>;

const trimmedRequiredValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  typeof control.value === 'string' && control.value.trim().length > 0 ? null : { required: true };

const futureDateValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) {
    return null;
  }

  const [year, month, day] = String(control.value).split('-').map(Number);
  const deadline = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return deadline > today ? null : { futureDate: true };
};

const questionOptionsValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const question = control as QuestionForm;
  if (question.controls.type.value === 'text') {
    return null;
  }

  const options = question.controls.options.controls.map(option => option.value.trim());
  if (options.length < 2 || options.filter(Boolean).length < 2) {
    return { minimumOptions: true };
  }
  if (options.some(option => !option)) {
    return { emptyOption: true };
  }
  if (new Set(options.map(option => option.toLocaleLowerCase())).size !== options.length) {
    return { duplicateOptions: true };
  }

  return null;
};

@Component({
  selector: 'app-create-survey',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, TranslateModule],
  templateUrl: './create-survey.component.html',
  styleUrls: ['./create-survey.component.scss']
})
export class CreateSurveyComponent implements OnInit {
  readonly minDeadline = this.formatLocalDate(new Date());
  readonly questionTypes: { value: SurveyQuestionType; label: string }[] = [
    { value: 'text', label: 'SURVEY_FORM.TYPE_TEXT' },
    { value: 'single_choice', label: 'SURVEY_FORM.TYPE_SINGLE_CHOICE' },
    { value: 'multiple_choice', label: 'SURVEY_FORM.TYPE_MULTIPLE_CHOICE' }
  ];

  readonly surveyForm: SurveyForm = new FormGroup<SurveyFormControls>({
    title: new FormControl('', {
      nonNullable: true,
      validators: [trimmedRequiredValidator, Validators.maxLength(120)]
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)]
    }),
    deadline: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, futureDateValidator]
    }),
    questions: new FormArray<QuestionForm>([], { validators: [Validators.minLength(1)] }),
    anonymous: new FormControl(false, { nonNullable: true }),
    audienceMode: new FormControl<SurveyAudienceMode>('selected_users', { nonNullable: true }),
    competenceField: new FormControl(CompetenceField.FIELD_1, { nonNullable: true }),
    audienceRole: new FormControl(UserRole.LECTURER, { nonNullable: true })
  });

  drafts: SurveyDraft[] = [];
  submitted = false;
  savedLocally = false;
  storageError = '';
  saving = false;
  publishing = '';
  lecturers: User[] = [];
  selectedRecipients: string[] = [];
  editingId = '';
  readonly audienceModes = [
    { value: 'selected_users' as SurveyAudienceMode, label: 'Einzelne Lehrende' },
    { value: 'competence_field' as SurveyAudienceMode, label: 'Kompetenzfeld' },
    { value: 'role' as SurveyAudienceMode, label: 'Rolle' },
    { value: 'all_lecturers' as SurveyAudienceMode, label: 'Alle aktiven Lehrenden' }
  ];
  readonly competenceFields = Object.values(CompetenceField);
  readonly audienceRoles = [UserRole.LECTURER, UserRole.COMPETENCE_LEADER, UserRole.ADMIN];

  constructor(private readonly surveyService: SurveyService, private readonly userService: UserService) {
    this.addQuestion(false);
  }

  ngOnInit(): void {
    this.loadDrafts();
    this.userService.getAllUsers().subscribe({
      next: users => this.lecturers = users.filter(user => user.role === UserRole.LECTURER),
      error: () => this.storageError = 'Lehrende konnten nicht geladen werden.'
    });
  }

  get questions(): FormArray<QuestionForm> {
    return this.surveyForm.controls.questions;
  }

  addQuestion(markDirty = true): void {
    this.questions.push(this.createQuestion());
    if (markDirty) {
      this.questions.markAsDirty();
    }
  }

  removeQuestion(index: number): void {
    this.questions.removeAt(index);
    this.questions.markAsDirty();
  }

  addOption(question: QuestionForm): void {
    question.controls.options.push(new FormControl('', { nonNullable: true }));
    question.controls.options.markAsDirty();
    question.updateValueAndValidity();
  }

  removeOption(question: QuestionForm, index: number): void {
    question.controls.options.removeAt(index);
    question.controls.options.markAsDirty();
    question.updateValueAndValidity();
  }

  onQuestionTypeChange(question: QuestionForm): void {
    if (question.controls.type.value !== 'text' && question.controls.options.length === 0) {
      this.addOption(question);
      this.addOption(question);
    }
    question.updateValueAndValidity();
  }

  isChoiceQuestion(question: QuestionForm): boolean {
    return question.controls.type.value !== 'text';
  }

  saveDraft(): void {
    this.submitted = true;
    this.savedLocally = false;
    this.storageError = '';
    this.surveyForm.markAllAsTouched();

    if (this.surveyForm.invalid) {
      return;
    }

    const value = this.surveyForm.getRawValue();
    const questions: SurveyDraftQuestion[] = value.questions.map(question => ({
      text: question.text.trim(),
      type: question.type,
      required: question.required,
      options: question.type === 'text'
        ? []
        : question.options.map(option => option.trim())
    }));

    this.saving = true;
    this.surveyService.create({
        title: value.title.trim(),
        description: value.description.trim(),
        deadline: value.deadline,
        questions,
        recipients: this.selectedRecipients,
        anonymous: value.anonymous,
        targetAudience: {
          mode: value.audienceMode,
          userIds: value.audienceMode === 'selected_users' ? this.selectedRecipients : [],
          competenceField: value.audienceMode === 'competence_field' ? value.competenceField : undefined,
          role: value.audienceMode === 'role' ? value.audienceRole : undefined
        }
      }).pipe(finalize(() => this.saving = false)).subscribe({
        next: survey => {
          this.drafts = this.editingId
            ? this.drafts.map(item => item._id === survey._id ? survey : item)
            : [survey, ...this.drafts];
          this.savedLocally = true;
          this.resetForm();
        },
        error: error => {
          this.storageError = error?.error?.message || 'The survey draft could not be saved.';
        }
      });
  }

  toggleRecipient(id: string, checked: boolean): void {
    this.selectedRecipients = checked
      ? [...new Set([...this.selectedRecipients, id])]
      : this.selectedRecipients.filter(recipientId => recipientId !== id);
  }

  userId(user: User): string {
    return user._id ?? user.id;
  }

  publish(draft: SurveyDraft): void {
    this.publishing = draft._id;
    this.surveyService.publish(draft._id).pipe(finalize(() => this.publishing = '')).subscribe({
      next: published => this.drafts = this.drafts.map(item => item._id === published._id ? published : item),
      error: error => this.storageError = error?.error?.message || 'Die Umfrage konnte nicht veröffentlicht werden.'
    });
  }

  editDraft(draft: SurveyDraft): void {
    if (draft.status !== 'draft') return;
    const source = draft as SurveyDraft & { questions: Array<any>; targetAudience?: any };
    this.editingId = draft._id;
    this.surveyForm.patchValue({
      title: draft.title,
      description: draft.description,
      deadline: draft.deadline.slice(0, 10),
      anonymous: draft.anonymous ?? false,
      audienceMode: source.targetAudience?.mode ?? 'selected_users',
      competenceField: source.targetAudience?.competenceField ?? CompetenceField.FIELD_1,
      audienceRole: source.targetAudience?.role ?? UserRole.LECTURER
    });
    this.selectedRecipients = source.targetAudience?.userIds ?? draft.recipients as string[] ?? [];
    this.questions.clear();
    for (const question of source.questions) {
      const control = this.createQuestion();
      control.patchValue({ text: question.text, type: question.type, required: question.required });
      for (const option of question.options ?? []) control.controls.options.push(new FormControl(option, { nonNullable: true }));
      this.questions.push(control);
    }
  }

  deleteDraft(draft: SurveyDraft): void {
    if (!confirm(`Survey "${draft.title}" löschen?`)) return;
    this.surveyService.delete(draft._id).subscribe({
      next: () => this.drafts = this.drafts.filter(item => item._id !== draft._id),
      error: error => this.storageError = error?.error?.message || 'Die Umfrage konnte nicht gelöscht werden.'
    });
  }

  close(draft: SurveyDraft): void {
    this.surveyService.close(draft._id).subscribe({
      next: closed => this.drafts = this.drafts.map(item => item._id === closed._id ? closed : item),
      error: error => this.storageError = error?.error?.message || 'Die Umfrage konnte nicht geschlossen werden.'
    });
  }

  formatDeadline(deadline: string): string {
    const [year, month, day] = deadline.split('-');
    return `${day}.${month}.${year}`;
  }

  trackDraft(_index: number, draft: SurveyDraft): string {
    return draft._id;
  }

  private createQuestion(): QuestionForm {
    return new FormGroup<QuestionControls>({
      text: new FormControl('', {
        nonNullable: true,
        validators: [trimmedRequiredValidator, Validators.maxLength(240)]
      }),
      type: new FormControl<SurveyQuestionType>('text', { nonNullable: true }),
      required: new FormControl(true, { nonNullable: true }),
      options: new FormArray<FormControl<string>>([])
    }, { validators: [questionOptionsValidator] });
  }

  private loadDrafts(): void {
    this.surveyService.getMine().subscribe({
      next: surveys => this.drafts = surveys,
      error: error => this.storageError = error?.error?.message || 'Saved surveys could not be loaded.'
    });
  }

  private resetForm(): void {
    this.surveyForm.controls.title.setValue('');
    this.surveyForm.controls.description.setValue('');
    this.surveyForm.controls.deadline.setValue('');
    this.surveyForm.controls.anonymous.setValue(false);
    this.surveyForm.controls.audienceMode.setValue('selected_users');
    this.surveyForm.controls.competenceField.setValue(CompetenceField.FIELD_1);
    this.surveyForm.controls.audienceRole.setValue(UserRole.LECTURER);
    this.selectedRecipients = [];
    this.editingId = '';
    this.questions.clear();
    this.addQuestion(false);
    this.surveyForm.markAsPristine();
    this.surveyForm.markAsUntouched();
    this.submitted = false;
  }

  private formatLocalDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
