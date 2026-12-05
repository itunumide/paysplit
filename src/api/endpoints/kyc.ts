import { api } from "@/api/client";

export interface Country {
  code: string;
  name: string;
  dialCode: string;
}

const str = (v: unknown): string =>
  typeof v === "string" || typeof v === "number" ? String(v) : "";

function normalizeCountry(raw: unknown): Country | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Record<string, unknown>;
  const code = str(c.code ?? c.iso2 ?? c.isoCode ?? c.countryCode ?? c.alpha2 ?? c.name);
  const name = str(c.name ?? c.country ?? code);
  let dial = str(c.dialCode ?? c.dial_code ?? c.callingCode ?? c.phoneCode);
  if (dial && !dial.startsWith("+")) dial = `+${dial}`;
  return code ? { code, name, dialCode: dial } : null;
}

export async function getCountries(): Promise<Country[]> {
  const { data } = await api.get<unknown>("/kyc/countries");
  const list: unknown[] = Array.isArray(data)
    ? data
    : Array.isArray((data as { countries?: unknown[] } | null)?.countries)
      ? ((data as { countries: unknown[] }).countries)
      : [];
  return list.map(normalizeCountry).filter((c): c is Country => c !== null);
}

export const getKycStatus = () => api.get<unknown>("/kyc/status").then((r) => r.data);

export const saveKycProfile = (body: { countryCode: string; phoneNumber: string }) =>
  api.put("/kyc/profile", body).then((r) => r.data);

export const verifyNigeriaIdentity = (body: { method: "bvn" | "nin"; idNumber: string }) =>
  api.post("/kyc/identity/nigeria", body).then((r) => r.data);

export const verifyInternationalIdentity = (form: FormData) =>
  api
    .post("/kyc/identity/international", form, { headers: { "Content-Type": "multipart/form-data" } })
    .then((r) => r.data);

export const verifyLiveness = (form: FormData) =>
  api
    .post("/kyc/liveness", form, { headers: { "Content-Type": "multipart/form-data" } })
    .then((r) => r.data);

export function parseKycStatus(raw: unknown): { step: 0 | 1 | 2; approved: boolean } {
  const s = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const cur = s.currentStep ?? s.step;
  const text = str(cur).toLowerCase();
  const overall = str(s.status ?? s.kycStatus ?? s.overallStatus).toLowerCase();

  if (overall === "approved" || s.approved === true || /approved|complete|done/.test(text)) {
    return { step: 2, approved: true };
  }
  if (/live|selfie|bio/.test(text) || text === "3") return { step: 2, approved: false };
  if (/ident|bvn|nin|document/.test(text) || text === "2") return { step: 1, approved: false };
  return { step: 0, approved: false };
}
