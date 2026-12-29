// Part of ScoreBoardPage.tsx (moved here; code unchanged).



export const PAGE_SIZE = 25;

export function generateSessionOptions(): { value: string; label: string }[] {
  const y = new Date().getFullYear();
  return Array.from({ length: 7 }, (_, i) => {
    const s = y - 3 + i;
    return { value: `${s}/${s + 1}`, label: `${s}/${s + 1}` };
  });
}

export const SESSION_OPTIONS = generateSessionOptions();

export const TERM_OPTIONS: { value: string; label: string }[] = [
  { value: "1", label: "1st Term" },
  { value: "2", label: "2nd Term" },
  { value: "3", label: "3rd Term" },
];

export const CLASS_ORDER = ["JSS1", "JSS2", "JSS3", "SS1", "SS2", "SS3"];

export const selCls = [
  "appearance-none bg-white border border-[#D7F2E0] rounded-xl",
  "pl-3.5 pr-9 py-2.5 text-sm font-medium text-[#3D5347]",
  "focus:outline-none focus:border-[#4AE17A] cursor-pointer transition-all w-full",
].join(" ");
