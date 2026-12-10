import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { UserService } from '../../../core/services/user/user.service';
import { InformationRecipientStatus, InformationService } from '../../../core/services/information/information.service';
import { User } from '../../../models/user.model';
import { UserRole } from '../../../models/enums/user-roles.enum';
import { CompetenceField } from '../../../models/enums/competence-field.enum';
import { SurveyAudienceMode, SurveyTargetAudience } from '../../../models/survey-draft.model';

@Component({
  selector: 'app-create-information',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  template: `
    <main class="information-page">
      <a routerLink="/main">{{ 'INFORMATION.BACK' | translate }}</a>
      <h1>{{ 'INFORMATION.TITLE' | translate }}</h1>
      <p *ngIf="error" class="error" role="alert">{{ error }}</p>
      <p *ngIf="success" class="success" role="status">{{ 'INFORMATION.SENT_TO' | translate:{count: status.length} }}</p>
      <form (ngSubmit)="send()" #form="ngForm">
        <label>{{ 'INFORMATION.TITLE_LABEL' | translate }}<input name="title" [(ngModel)]="title" required maxlength="120"></label>
        <label>{{ 'INFORMATION.DESCRIPTION_LABEL' | translate }}<textarea name="description" [(ngModel)]="description" required rows="7"></textarea></label>
        <label>{{ 'INFORMATION.AUDIENCE' | translate }}
          <select name="mode" [(ngModel)]="audienceMode">
            <option value="selected_users">{{ 'INFORMATION.SELECTED_LECTURERS' | translate }}</option>
            <option value="competence_field">{{ 'INFORMATION.COMPETENCE_FIELD' | translate }}</option>
            <option value="role">{{ 'INFORMATION.ROLE' | translate }}</option>
            <option value="all_lecturers">{{ 'INFORMATION.ALL_LECTURERS' | translate }}</option>
          </select>
        </label>
        <label *ngIf="audienceMode === 'competence_field'">{{ 'INFORMATION.COMPETENCE_FIELD' | translate }}
          <select name="field" [(ngModel)]="competenceField"><option *ngFor="let field of competenceFields" [value]="field">{{ field }}</option></select>
        </label>
        <label *ngIf="audienceMode === 'role'">{{ 'INFORMATION.ROLE' | translate }}
          <select name="role" [(ngModel)]="audienceRole"><option *ngFor="let role of audienceRoles" [value]="role">{{ role }}</option></select>
        </label>
        <fieldset *ngIf="audienceMode === 'selected_users'"><legend>{{ 'INFORMATION.SELECT_LECTURERS' | translate }}</legend>
          <label *ngFor="let lecturer of lecturers" class="recipient"><input type="checkbox" [checked]="selectedRecipients.includes(userId(lecturer))" (change)="toggle(lecturer, $event)">{{ lecturer.firstName }} {{ lecturer.lastName }}</label>
        </fieldset>
        <button type="submit" [disabled]="sending || !form.valid">{{ 'INFORMATION.SEND' | translate }}</button>
      </form>
      <section *ngIf="status.length" class="status-list"><h2>{{ 'INFORMATION.READ_STATUS' | translate }}</h2>
        <p *ngFor="let item of status"><strong>{{ item.recipient.firstName }} {{ item.recipient.lastName }}</strong>: {{ item.status === 'read' ? ('INFORMATION.READ' | translate) : ('INFORMATION.OPEN' | translate) }}</p>
      </section>
    </main>
  `,
  styles: [`.information-page{max-width:760px;margin:2rem auto;padding:1rem}.information-page label{display:block;margin:1rem 0}.information-page input,.information-page textarea,.information-page select{display:block;width:100%;padding:.6rem;margin-top:.3rem}.recipient{display:flex!important;gap:.5rem;align-items:center}.recipient input{width:auto}.information-page button{padding:.7rem 1.2rem}.error{color:#a32121}.success{color:#236942}.status-list{margin-top:2rem;border-top:1px solid #ddd;padding-top:1rem}`]
})
export class CreateInformationComponent implements OnInit {
  title = '';
  description = '';
  audienceMode: SurveyAudienceMode = 'selected_users';
  competenceField = CompetenceField.FIELD_1;
  audienceRole = UserRole.LECTURER;
  lecturers: User[] = [];
  selectedRecipients: string[] = [];
  status: InformationRecipientStatus[] = [];
  sending = false;
  success = false;
  error = '';
  readonly competenceFields = Object.values(CompetenceField);
  readonly audienceRoles = [UserRole.LECTURER, UserRole.COMPETENCE_LEADER, UserRole.ADMIN];

  constructor(private readonly users: UserService, private readonly information: InformationService) {}

  ngOnInit(): void {
    this.users.getAllUsers().subscribe({ next: users => this.lecturers = users.filter(user => user.role === UserRole.LECTURER), error: () => this.error = 'INFORMATION.LOAD_LECTURERS_ERROR' });
  }

  userId(user: User): string { return user._id ?? user.id; }

  toggle(user: User, event: Event): void {
    const id = this.userId(user);
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedRecipients = checked ? [...new Set([...this.selectedRecipients, id])] : this.selectedRecipients.filter(item => item !== id);
  }

  send(): void {
    this.error = '';
    this.success = false;
    const targetAudience: SurveyTargetAudience = {
      mode: this.audienceMode,
      userIds: this.audienceMode === 'selected_users' ? this.selectedRecipients : [],
      competenceField: this.audienceMode === 'competence_field' ? this.competenceField : undefined,
      role: this.audienceMode === 'role' ? this.audienceRole : undefined
    };
    this.sending = true;
    this.information.create({ title: this.title.trim(), description: this.description.trim(), targetAudience }).subscribe({
      next: result => this.information.getStatus(result.groupId).subscribe({ next: status => { this.status = status; this.success = true; this.sending = false; }, error: error => { this.error = error?.error?.message || 'INFORMATION.STATUS_ERROR'; this.sending = false; } }),
      error: error => { this.error = error?.error?.message || 'INFORMATION.SEND_ERROR'; this.sending = false; }
    });
  }
}
