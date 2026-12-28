"use client";
import { useState, type FormEvent } from "react";
import { ChevronDown, ChevronRight, MapPin, Loader2, ShieldCheck, Trash2, Check, Plus, UserRound } from "lucide-react";
import { Modal } from "./ui";
import { CITIES } from "@/lib/locations";
import type { Profile, ProfileInput, Workspace } from "@/lib/types";
import { saveProfile, removeProfile } from "@/app/actions";

export function ProfileModal({profile,profiles,onClose,onSaved,onDeleted}:{profile?:Profile;profiles:Profile[];onClose:()=>void;onSaved:(workspace:Workspace,id:string)=>void;onDeleted:(workspace:Workspace)=>void}) {
  const editing=profile && profile.id!=="demo";
  const [form,setForm]=useState<ProfileInput>(()=>profile?{...profile,id:editing?profile.id:undefined}:{name:"",birthDate:"",birthTime:"",birthPlace:"New Delhi, India",latitude:28.6139,longitude:77.209,timezone:"Asia/Kolkata"});
  const [advanced,setAdvanced]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const update=(key:keyof ProfileInput,value:string|number)=>setForm(p=>({...p,[key]:value}));
  const cityChange=(name:string)=>{const city=CITIES.find(c=>c.name===name);setForm(p=>({...p,birthPlace:name,...(city?{latitude:city.latitude,longitude:city.longitude,timezone:city.timezone}:{})}));};
  const submit=async(e:FormEvent)=>{e.preventDefault();setError("");setBusy(true);try{const result=await saveProfile(form);if(!result.ok){setError(result.error);return;}onSaved(result.data.workspace,result.data.profileId);}catch(err){setError(err instanceof Error?err.message:"Your profile could not be saved. Please try again.");}finally{setBusy(false);}};
  const deleteCurrent=async()=>{if(!editing||!confirm("Delete this birth profile and its saved reports? Journal reflections will be kept."))return;setBusy(true);try{const result=await removeProfile(profile.id);if(!result.ok){setError(result.error);return;}onDeleted(result.data);onClose();}catch{setError("Unable to delete the profile. Please try again.");}finally{setBusy(false);}};
  const custom=!CITIES.some(c=>c.name===form.birthPlace);
  return <Modal title={editing?"Your birth details":"Every chart begins with a story."} subtitle={editing?"A small correction in time can make a meaningful difference.":"Start with when and where yours began."} onClose={onClose}>
    {profile?.id==="demo"&&<div className="sample-notice"><SparkleIcon/>You’re viewing sample details. Replace them with your own.</div>}
    <form onSubmit={submit} className="profile-form">
      <label>Full name<input autoComplete="name" required minLength={2} maxLength={80} value={form.name} onChange={e=>update("name",e.target.value)} placeholder="The name you go by"/></label>
      <div className="form-row"><label>Date of birth<input type="date" required min="1900-01-01" max={new Date().toISOString().slice(0,10)} value={form.birthDate} onChange={e=>update("birthDate",e.target.value)}/></label><label>Time of birth <span className="label-hint">(24-hour)</span><input type="time" required value={form.birthTime} onChange={e=>update("birthTime",e.target.value)}/></label></div>
      <label>Place of birth<div className="input-icon"><MapPin size={17}/><input required list="birth-cities" value={form.birthPlace} onChange={e=>cityChange(e.target.value)} placeholder="Search a city" autoComplete="off"/></div><datalist id="birth-cities">{CITIES.map(c=><option key={c.name} value={c.name}/>)}</datalist></label>
      <div className="location-summary"><Check size={13}/>{form.timezone} <span>·</span> {Number(form.latitude).toFixed(4)}°, {Number(form.longitude).toFixed(4)}°</div>
      <button type="button" className="advanced-toggle" onClick={()=>setAdvanced(!advanced)}>{advanced?<ChevronDown size={15}/>:<ChevronRight size={15}/>}Coordinates & timezone {custom&&<span className="tiny-tag">Verify custom place</span>}</button>
      {(advanced||custom)&&<div className="advanced-fields"><p>Choose a listed city to fill these automatically, or enter verified coordinates for any other birthplace.</p><div className="form-row"><label>Latitude<input type="number" step="any" min="-88.999" max="88.999" required value={form.latitude} onChange={e=>update("latitude",Number(e.target.value))}/></label><label>Longitude<input type="number" step="any" min="-180" max="180" required value={form.longitude} onChange={e=>update("longitude",Number(e.target.value))}/></label></div><label>IANA timezone<input required value={form.timezone} list="timezones" onChange={e=>update("timezone",e.target.value)} placeholder="Asia/Kolkata"/><datalist id="timezones">{[...new Set(CITIES.map(c=>c.timezone))].map(t=><option key={t} value={t}/>)}</datalist></label><p>Historical daylight-saving rules are applied. Repeated local times resolve to the earlier instant; use a fixed-offset IANA zone if your records specify the later one.</p></div>}
      <div className="soft-note"><ShieldCheck size={17}/><span>Saved to your private browser workspace. An accurate birth time is important for the ascendant and divisional charts.</span></div>
      {error&&<div className="form-error" role="alert">{error}</div>}
      <div className="form-footer">{editing?<button type="button" className="danger-text" onClick={deleteCurrent} disabled={busy}><Trash2 size={15}/> Delete profile</button>:<span className="muted small">Sidereal · Approx. Lahiri · Whole sign</span>}<button className="button button-primary" type="submit" disabled={busy}>{busy?<Loader2 size={16} className="spin"/>:<Plus size={16}/>} {editing?"Save changes":"Create birth chart"}</button></div>
    </form>
    {!editing&&profiles.length>0&&<div className="existing-note"><UserRound size={14}/>{profiles.length} saved {profiles.length===1?"profile":"profiles"} in this workspace · Up to 30 supported</div>}
  </Modal>;
}
function SparkleIcon(){return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1c1 4 3 6 7 7-4 1-6 3-7 7-1-4-3-6-7-7 4-1 6-3 7-7Z" stroke="currentColor"/></svg>;}
