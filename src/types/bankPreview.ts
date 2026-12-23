// An Excel question bank as checked before saving (preview), or a
// bank already saved (view). Same shape so one screen shows both.

export interface BankOption {
  readonly key      : 'A' | 'B' | 'C' | 'D';
  readonly text     : string | null;
  readonly image?   : string | null;   // preview: picture file name
  readonly image_url?: string | null;  // view: saved picture link
}

export interface BankQuestion {
  readonly line          : number;      // Excel row (preview) or position (view)
  readonly section       : string | null;
  readonly group         : string | null;
  readonly question_text : string | null;
  readonly image?        : string | null;
  readonly image_url?    : string | null;
  readonly options       : readonly BankOption[];
  readonly correct_option: string | null;
  readonly errors        : readonly string[];   // row will NOT be saved
  readonly warnings      : readonly string[];   // saved, but worth a look
}

export interface BankPassage {
  readonly code       : string;
  readonly passage    : string | null;
  readonly instruction: string | null;
  readonly image?     : string | null;
  readonly image_url? : string | null;
  readonly section    : string | null;
}

export interface BankSection {
  readonly name       : string;
  readonly instruction: string | null;
  readonly pick_count : number | null;
}

export interface BankPreview {
  readonly summary: {
    readonly rows           : number;
    readonly will_save?     : number;
    readonly with_errors?   : number;
    readonly with_warnings? : number;
    readonly sections       : number;
    readonly passages       : number;
    readonly existing_count?: number;
  };
  readonly sections     : readonly BankSection[];
  readonly passages     : readonly BankPassage[];
  readonly questions    : readonly BankQuestion[];
  readonly sheet_errors?: readonly { readonly sheet?: string; readonly row?: number; readonly errors: readonly string[] }[];
  readonly pictures?    : { readonly sent: string[]; readonly missing: string[]; readonly unused: string[]; readonly errors: string[] };
}
