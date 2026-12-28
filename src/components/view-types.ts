import type { Chart } from "@/lib/astrology";
import type { Profile, View } from "@/lib/types";
import type { ReportKey } from "@/lib/interpretations";
export type ViewProps = {
  profile:Profile;
  chart:Chart;
  now:Date;
  onNavigate:(view:View)=>void;
  onReport:(key:ReportKey)=>void;
  onJournal:(prompt?:string)=>void;
  onNewProfile:()=>void;
  onToast:(message:string)=>void;
};
