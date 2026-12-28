import { loadWorkspace } from "./actions";
import { Dashboard } from "@/components/dashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const workspace = await loadWorkspace();
  return <Dashboard initialWorkspace={workspace} initialNow={new Date().toISOString()} />;
}
