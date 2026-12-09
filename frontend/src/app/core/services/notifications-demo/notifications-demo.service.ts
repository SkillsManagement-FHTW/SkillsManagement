import { Injectable } from "@angular/core";
import { BehaviorSubject, map } from "rxjs";
import { NotificationDisplay } from "../../../models/notification-display.model";

@Injectable({
  providedIn: "root",
})
export class NotificationsDemoService {
  private notificationsSubject = new BehaviorSubject<NotificationDisplay[]>([
    {
      id: "1",
      type: "survey",
      category: "action_required",
      action: "survey",
      title: "Skill-Update Wintersemester",
      description: "Bitte aktualisiere deine Skill-Selbsteinschätzung.",
      deadline: "2026-12-15",
      progress: "unread",
    },
    {
      id: "2",
      type: "info",
      category: "action_required",
      action: "thesis_supervision",
      title: "Bachelorarbeit betreuen",
      description:
        "Kannst du im nächsten Semester eine Bachelorarbeit betreuen?",
      deadline: "2026-12-20",
      progress: "unread",
    },
    {
      id: "3",
      type: "info",
      category: "just_read",
      action: "none",
      title: "Neue DSGVO-Version",
      description: "Bitte lies die aktualisierten Datenschutzinformationen.",
      progress: "unread",
    },
    {
      id: "4",
      type: "info",
      category: "just_read",
      action: "none",
      title: "Neue Skill-Struktur ist online",
      description: "Der Skill-Baum wurde aktualisiert.",
      progress: "read",
    },
    {
      id: "5",
      type: "survey",
      category: "action_required",
      action: "survey",
      title: "Interesse an Future Skills",
      description: "Vielen Dank für deine Teilnahme an der Umfrage.",
      progress: "completed",
    },
  ]);

  notifications$ = this.notificationsSubject.asObservable();

  pendingCount$ = this.notifications$.pipe(
    map(
      (notifications) =>
        notifications.filter(
          (notification) =>
            (notification.category === "action_required" &&
              notification.progress !== "completed") ||
            (notification.category === "just_read" &&
              notification.progress === "unread"),
        ).length,
    ),
  );

  updateProgress(id: string, progress: NotificationDisplay["progress"]): void {
    const updated = this.notificationsSubject.value.map((notification) =>
      notification.id === id ? { ...notification, progress } : notification,
    );

    this.notificationsSubject.next(updated);
  }

  updateNotification(updatedNotification: NotificationDisplay): void {
    const updated = this.notificationsSubject.value.map((notification) =>
      notification.id === updatedNotification.id
        ? updatedNotification
        : notification,
    );

    this.notificationsSubject.next(updated);
  }
}
