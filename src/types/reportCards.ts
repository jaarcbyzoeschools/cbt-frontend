// Report Cards page: where each class stands this term.

export interface ClassOverview {
  readonly class_id    : number;
  readonly class_name  : string;
  readonly students    : number;
  readonly subjects    : number;
  readonly grades      : { expected: number; test: number; exam: number; other: number };
  readonly comments    : { done: number; students: number };
  readonly generated   : boolean;
  readonly generated_at: string | null;
  readonly pending     : number;     // entries waiting for an Other score
  readonly approved    : boolean;
  readonly approved_at : string | null;
  readonly approved_by : string | null;
}

export type StepState = 'done' | 'warn' | 'todo';
