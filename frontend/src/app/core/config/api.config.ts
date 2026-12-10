import { environment } from '../../../environments/environment';

export const API_CONFIG = {
  baseUrl: environment.apiUrl,
  endpoints: {
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      logout: '/auth/logout',
      resetPassword: '/auth/reset-password'
    },
    users: {
      profile: '/users/profile',
      all: '/users',
      changePassword: '/users/change-password',
      inactive: '/users/inactive',
      inactiveCount: '/users/inactive/count',
      activate: '/users/:id/activate',
      lecturers: '/users'
    },
    skills: {
      all: '/skills',
      root: '/skills/root',
      names: '/skills/names',
      levels: '/skills/levels',
      topLevel: '/skills/top-level'
    },

    futureSkills: {
      all: '/future-skills',
      create: '/future-skills',
      update: (id: string) => `/future-skills/${id}`,
      delete: (id: string) => `/future-skills/${id}`,
      sendEmail: '/future-skills/send-email',
      getTemplate: '/email/future-skill-status-email',
      addToSkills: (id: string) => `/future-skills/${id}/add-to-skills`,
    },
    dashboard: {
      skillsLevelMatrix: '/dashboard/skills-level-matrix',
      skillsByLevel: '/dashboard/skills-by-level',
      lecturersCount: '/dashboard/lecturers-count',
      skillsPopularity: '/dashboard/skills-popularity',
      lecturersSkillFields: '/dashboard/lecturers-skill-fields',
      futureSkillsGrowth: '/dashboard/future-skills-growth',
      lecturerEngagement: '/dashboard/lecturer-engagement',
      byRootSkill: (id: string) => `/dashboard/by-root-skill/${id}`,
      normalSkills: '/dashboard/normal-skills',
      normalSkillsByRootSkill: (id: string) => `/dashboard/normal-skills/by-root-skill/${id}`,
      userFutureSkillLevelMatrix: (id: string) => `dashboard/user/${id}/future-skills-level-matrix`,
      userSkillsDistribution: (id: string) => `/dashboard/user/${id}/skills/distribution`
    },
    comments: '/comments',
    notifications: {
      all: '/notifications',
      markAsRead: (id: string) => `/notifications/${id}/read`,
      createInformation: '/notifications/information',
      informationMine: '/notifications/information/mine',
      informationStatus: (groupId: string) => `/notifications/information/${groupId}`
    },
    surveys: {
      all: '/surveys',
      available: '/surveys/available',
      create: '/surveys',
      publish: (id: string) => `/surveys/${id}/publish`,
      update: (id: string) => `/surveys/${id}`,
      delete: (id: string) => `/surveys/${id}`,
      close: (id: string) => `/surveys/${id}/close`,
      responses: (id: string) => `/surveys/${id}/responses`
    }
    //  API-Endpoints
  }
};
