import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { SurveyService } from '../../../core/services/survey/survey.service';
import { SurveyDraft } from '../../../models/survey-draft.model';
import { ActivatedRoute } from '@angular/router';
import { LecturerNotificationsService } from '../../../core/services/lecturer-notifications/lecturer-notifications.service';

@Component({
  selector: 'app-survey-inbox',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  template: `
    <main class="survey-inbox">
      <h1>Umfragen</h1>
      <p *ngIf="error" role="alert">{{ error }}</p>
      <ul *ngIf="!selected">
        <li *ngFor="let survey of surveys">
          <button type="button" (click)="open(survey)">{{ survey.title }} <small>Frist: {{ survey.deadline | date:'dd.MM.yyyy' }}</small></button>
        </li>
        <li *ngIf="surveys.length === 0">Derzeit sind keine offenen Umfragen verfügbar.</li>
      </ul>
      <section *ngIf="selected">
        <button type="button" (click)="selected = null">Zurück</button>
        <h2>{{ selected.title }}</h2><p>{{ selected.description }}</p>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <fieldset *ngFor="let question of selected.questions">
            <legend>{{ question.text }}<span *ngIf="question.required"> *</span></legend>
            <textarea *ngIf="question.type === 'text'" [formControlName]="question._id"></textarea>
            <label *ngFor="let option of question.options">
              <input [type]="question.type === 'single_choice' ? 'radio' : 'checkbox'"
                [name]="question._id" [value]="option" (change)="answer(question._id, option, question.type, $event)">
              {{ option }}
            </label>
          </fieldset>
          <button type="submit" [disabled]="saving">Antwort absenden</button>
        </form>
      </section>
    </main>
  `,
  styles: [`.survey-inbox{max-width:760px;margin:2rem auto;padding:1rem}li{margin:.75rem 0}li button{width:100%;text-align:left;padding:1rem}fieldset{margin:1rem 0;padding:1rem}label{display:block;margin:.5rem 0}textarea{width:100%;min-height:5rem}`]
})
export class SurveyInboxComponent implements OnInit {
  surveys: any[] = [];
  selected: any = null;
  error = '';
  saving = false;
  form = new FormGroup<Record<string, FormControl<any>>>({});

  private requestedSurveyId = '';
  private notificationId = '';

  constructor(
    private readonly surveyService: SurveyService,
    private readonly notificationsService: LecturerNotificationsService,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.requestedSurveyId = this.route.snapshot.queryParamMap.get('survey') || '';
    this.notificationId = this.route.snapshot.queryParamMap.get('notification') || '';
    this.surveyService.getAvailable().subscribe({
      next: items => {
        this.surveys = items;
        const requested = items.find(item => item._id === this.requestedSurveyId);
        if (requested) this.open(requested);
      },
      error: e => this.error = e?.error?.message || 'Umfragen konnten nicht geladen werden.'
    });
  }

  open(survey: Pick<SurveyDraft, '_id'>): void {
    this.surveyService.getAvailableById(survey._id).subscribe({
      next: item => {
        this.selected = item;
        const controls: Record<string, FormControl<any>> = {};
        for (const q of item.questions) controls[q._id] = new FormControl('');
        this.form = new FormGroup(controls);
      }, error: e => this.error = e?.error?.message || 'Umfrage konnte nicht geöffnet werden.'
    });
  }

  answer(id: string, value: string, type: string, event: Event): void {
    if (type === 'text') return;
    const checked = (event.target as HTMLInputElement).checked;
    if (type === 'single_choice') this.form.controls[id].setValue(checked ? value : '');
    else {
      const current: string[] = this.form.controls[id].value || [];
      this.form.controls[id].setValue(checked ? [...current, value] : current.filter(v => v !== value));
    }
  }

  submit(): void {
    if (!this.selected || this.saving) return;
    const answers = this.selected.questions.filter((q: any) => this.form.controls[q._id].value !== '' && this.form.controls[q._id].value != null)
      .map((q: any) => ({ questionId: q._id, value: this.form.controls[q._id].value }));
    this.saving = true;
    this.surveyService.submitResponse(this.selected._id, answers).subscribe({
      next: () => {
        if (this.notificationId) this.notificationsService.markAsRead(this.notificationId);
        this.surveys = this.surveys.filter(s => s._id !== this.selected._id);
        this.selected = null;
        this.saving = false;
      },
      error: e => { this.error = e?.error?.message || 'Antwort konnte nicht gespeichert werden.'; this.saving = false; }
    });
  }
}
