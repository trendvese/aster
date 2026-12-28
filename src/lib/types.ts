export type Profile = {
  id: string;
  name: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  latitude: number;
  longitude: number;
  timezone: string;
};
export type ProfileInput = Omit<Profile, "id"> & { id?: string };
export type JournalEntry = {
  id: string;
  profileId: string | null;
  title: string;
  content: string;
  mood: string;
  createdAt: string;
};
export type SavedReport = {
  id: string;
  profileId: string;
  reportKey: string;
  title: string;
  content: string;
  createdAt: string;
};
export type Workspace = { profiles: Profile[]; entries: JournalEntry[]; reports: SavedReport[] };
export type View = "overview" | "chart" | "predictions" | "dashas" | "compatibility" | "panchang" | "remedies" | "journal" | "tools" | "saved";
export const DEMO_PROFILE: Profile = {
  id: "demo", name: "Aarav Sharma", birthDate: "1995-09-18", birthTime: "08:35",
  birthPlace: "New Delhi, India", latitude: 28.6139, longitude: 77.209,
  timezone: "Asia/Kolkata",
};
export const PARTNER_DEMO: Profile = {
  id: "partner-demo", name: "Meera Kapoor", birthDate: "1997-02-12", birthTime: "14:20",
  birthPlace: "Mumbai, India", latitude: 19.076, longitude: 72.8777,
  timezone: "Asia/Kolkata",
};
