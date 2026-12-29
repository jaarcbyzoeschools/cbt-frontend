// ================================================================
//  Where each staff page sits: its title, the page one level up
//  (for the Back button and the trail in the top bar), and whether
//  the school term matters there (term badge).
// ================================================================

import type { StaffRole } from '../../src/types/auth';

export const HOME: Record<StaffRole, string> = {
  super_admin: '/dashboard/superadmin',
  admin      : '/dashboard/admin',
  teacher    : '/dashboard/teacher',
};

interface PageEntry {
  readonly match : string;                   // path prefix; ':id' matches one part
  readonly title : string;
  readonly term  : boolean;                  // show the school term badge
  /** Page one level up. Default: the user's dashboard. */
  readonly parent?: (role: StaffRole, search: URLSearchParams) => string;
}

// Most specific first.
const PAGES: PageEntry[] = [
  { match: '/dashboard/superadmin/branches',        title: 'Branch Campuses',        term: false },
  { match: '/dashboard/superadmin/admins',          title: 'Administrator Accounts', term: false },
  { match: '/dashboard/superadmin/academic-period', title: 'Academic Period',        term: true  },
  { match: '/dashboard/superadmin/overview',        title: 'Institution Overview',   term: true  },
  { match: '/dashboard/superadmin/report-design',   title: 'Report Design',          term: false },
  { match: '/dashboard/superadmin/email-settings',  title: 'Email Settings',         term: false },
  { match: '/dashboard/superadmin/centre-settings', title: 'Centre Settings',        term: false },
  { match: '/dashboard/superadmin',                 title: 'Super Admin Dashboard',  term: true  },
  { match: '/dashboard/admin/training/batches/:id', title: 'Batch',                  term: false,
    parent: () => '/dashboard/admin/training' },
  { match: '/dashboard/admin/training',             title: 'Training & JAMB Mock',   term: false },
  { match: '/dashboard/admin/teachers',             title: 'Teacher Accounts',       term: false },
  { match: '/dashboard/admin/classes',              title: 'Classes & Departments',  term: false },
  { match: '/dashboard/admin/arms',                 title: 'Class Arms',             term: false },
  { match: '/dashboard/admin/completeness',         title: 'Data Completeness',      term: false },
  { match: '/dashboard/admin/report-cards',         title: 'Report Cards',           term: true  },
  { match: '/dashboard/admin',                      title: 'Branch Admin Dashboard', term: true  },
  { match: '/dashboard/teacher/students',           title: 'Student Enrolment',      term: true  },
  { match: '/dashboard/teacher/exams',              title: 'Exams & Questions',      term: true  },
  { match: '/dashboard/teacher/results',            title: 'Exam Scoreboard',        term: true  },
  { match: '/dashboard/teacher/analytics',          title: 'Question Analytics',     term: true  },
  { match: '/dashboard/teacher/grades',             title: 'Enter Grades',           term: true  },
  // Admins come here from Report Cards, so Back returns there (same class).
  { match: '/dashboard/teacher/report-comments',    title: 'Report Comments',        term: true,
    parent: (role, q) => (role === 'teacher' ? HOME.teacher
      : `/dashboard/admin/report-cards${q.get('class_id') ? `?class_id=${q.get('class_id')}` : ''}`) },
  { match: '/dashboard/teacher',                    title: 'Teacher Dashboard',      term: true  },
  { match: '/dashboard/account',                    title: 'My Account',             term: false },
];

function matches(pattern: string, path: string): boolean {
  const p = pattern.split('/'), a = path.replace(/\/+$/, '').split('/');
  if (a.length < p.length) return false;
  return p.every((part, i) => part.startsWith(':') ? a[i] !== '' : part === a[i]);
}

export interface Crumb { readonly label: string; readonly to: string | null }

export interface PagePlace {
  readonly title : string;
  readonly term  : boolean;
  readonly back  : string | null;     // null on the user's own dashboard
  readonly trail : Crumb[];           // pages above this one (not this one)
}

const titleOf = (path: string): string => PAGES.find((e) => matches(e.match, path.split('?')[0]))?.title ?? 'Dashboard';

/** Title, Back target and trail for the current page. */
export function placeOf(pathname: string, search: string, role: StaffRole): PagePlace {
  const entry = PAGES.find((e) => matches(e.match, pathname));
  const home = HOME[role];
  if (!entry) return { title: 'Dashboard', term: true, back: null, trail: [] };
  const atHome = pathname.replace(/\/+$/, '') === home;
  if (atHome) return { title: entry.title, term: entry.term, back: null, trail: [] };

  const back = entry.parent ? entry.parent(role, new URLSearchParams(search)) : home;
  // Trail: dashboard, then the parent if it isn't the dashboard.
  const trail: Crumb[] = [{ label: titleOf(home), to: home }];
  if (back !== home) trail.push({ label: titleOf(back), to: back });
  return { title: entry.title, term: entry.term, back, trail };
}

/** The batch id when on a training batch page. */
export function batchIdOf(pathname: string): number | null {
  const m = /^\/dashboard\/admin\/training\/batches\/(\d+)/.exec(pathname);
  return m ? Number(m[1]) : null;
}
