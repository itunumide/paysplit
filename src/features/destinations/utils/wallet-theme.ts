export const ACCENTS: Record<string, { card: string; tile: string; dot: string }> = {
  green: { card: "from-green-100 to-white", tile: "bg-green-600", dot: "bg-green-500" },
  orange: { card: "from-orange-100 to-white", tile: "bg-orange-500", dot: "bg-orange-500" },
  purple: { card: "from-purple-100 to-white", tile: "bg-purple-500", dot: "bg-purple-500" },
  blue: { card: "from-sky-100 to-white", tile: "bg-sky-500", dot: "bg-sky-500" },
  red: { card: "from-red-100 to-white", tile: "bg-red-500", dot: "bg-red-500" },
  yellow: { card: "from-yellow-100 to-white", tile: "bg-yellow-500", dot: "bg-yellow-500" },
  teal: { card: "from-teal-100 to-white", tile: "bg-teal-500", dot: "bg-teal-500" },
  pink: { card: "from-pink-100 to-white", tile: "bg-pink-500", dot: "bg-pink-500" },
};
export const accentOf = (name: string) => ACCENTS[name] ?? ACCENTS.blue;

export type CategoryIconName = "plane" | "activity" | "piggyBank" | "briefcase" | "building2" | "receipt" | "graduationCap" | "wallet";

const ICONS: [RegExp, CategoryIconName][] = [
  [/vacation|travel|trip/i, "plane"],
  [/emergency/i, "activity"],
  [/saving/i, "piggyBank"],
  [/invest|wealth/i, "briefcase"],
  [/rent|housing/i, "building2"],
  [/bill|utilit/i, "receipt"],
  [/educat|school/i, "graduationCap"],
];

export function categoryIconName(slugOrName: string): CategoryIconName {
  return ICONS.find(([re]) => re.test(slugOrName))?.[1] ?? "wallet";
}

export const capitalize = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export const newRulePath = (type: "wallet" | "beneficiary", id: string) =>
  `/app/split-rules/new?destinationType=${type}&${type === "wallet" ? "walletId" : "beneficiaryId"}=${id}`;
export const editRulePath = (ruleId: string) => `/app/split-rules/${ruleId}`;