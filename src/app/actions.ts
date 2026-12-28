"use server";

import { cookies } from "next/headers";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { birthProfiles, journalEntries, savedReports } from "@/db/schema";
import type { ProfileInput, Workspace } from "@/lib/types";
import { birthToUTC } from "@/lib/astrology";

const COOKIE="antar-workspace";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function workspaceId(create=false) {
  const jar=await cookies();
  const existing=jar.get(COOKIE)?.value;
  if (existing && UUID.test(existing)) return existing;
  if (!create) return null;
  const id=crypto.randomUUID();
  jar.set(COOKIE,id,{ httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:60*60*24*365 });
  return id;
}

const clean=(value:unknown,max:number) => typeof value==="string" ? value.trim().slice(0,max) : "";

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

export async function loadWorkspace():Promise<Workspace> {
  const id=await workspaceId();
  if (!id) return { profiles:[],entries:[],reports:[] };
  const [profiles,entries,reports]=await Promise.all([
    db.select().from(birthProfiles).where(eq(birthProfiles.workspaceId,id)).orderBy(birthProfiles.createdAt),
    db.select().from(journalEntries).where(eq(journalEntries.workspaceId,id)).orderBy(desc(journalEntries.createdAt)),
    db.select().from(savedReports).where(eq(savedReports.workspaceId,id)).orderBy(desc(savedReports.createdAt)),
  ]);
  return {
    profiles:profiles.map(({id,name,birthDate,birthTime,birthPlace,latitude,longitude,timezone})=>({id,name,birthDate,birthTime,birthPlace,latitude,longitude,timezone})),
    entries:entries.map(({id,profileId,title,content,mood,createdAt})=>({id,profileId,title,content,mood,createdAt:createdAt.toISOString()})),
    reports:reports.map(({id,profileId,reportKey,title,content,createdAt})=>({id,profileId,reportKey,title,content,createdAt:createdAt.toISOString()})),
  };
}

export async function saveProfile(input:ProfileInput): Promise<ActionResult<{workspace:Workspace;profileId:string}>> {
  try {
    if (!input || typeof input!=="object") return { ok:false, error:"Invalid profile." };
    const name=clean(input.name,80), birthPlace=clean(input.birthPlace,120), timezone=clean(input.timezone,80);
    if (name.length<2 || birthPlace.length<2) return { ok:false, error:"Please enter a name and birthplace (at least 2 characters each)." };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.birthTime)) return { ok:false, error:"Please check the birth date and time format." };
    const parsed=new Date(`${input.birthDate}T12:00:00Z`);
    if (!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==input.birthDate||parsed.getUTCFullYear()<1900||parsed.getUTCFullYear()>new Date().getUTCFullYear()) return { ok:false, error:"Enter a real birth date from 1900 to the present." };
    if (!Number.isFinite(input.latitude)||Math.abs(input.latitude)>=89||!Number.isFinite(input.longitude)||Math.abs(input.longitude)>180) return { ok:false, error:"Please check latitude and longitude." };
    let birth: Date;
    try {
      birth = birthToUTC(input.birthDate,input.birthTime,timezone);
    } catch (e) {
      return { ok:false, error: e instanceof Error ? e.message : "Could not convert the birth time. Please verify the time and timezone." };
    }
    if (birth.getTime()>Date.now()) return { ok:false, error:"The birth date cannot be in the future." };
    const wid=(await workspaceId(true))!;
    const values={ name,birthPlace,timezone,birthDate:input.birthDate,birthTime:input.birthTime,latitude:input.latitude,longitude:input.longitude };
    let profileId:string;
    if (input.id && UUID.test(input.id)) {
      const result=await db.update(birthProfiles).set(values).where(and(eq(birthProfiles.id,input.id),eq(birthProfiles.workspaceId,wid))).returning({id:birthProfiles.id});
      if (!result.length) return { ok:false, error:"Profile not found in this workspace." };
      profileId=result[0].id;
    } else {
      const count=await db.select({id:birthProfiles.id}).from(birthProfiles).where(eq(birthProfiles.workspaceId,wid));
      if (count.length>=30) return { ok:false, error:"This personal workspace supports up to 30 birth profiles." };
      const result=await db.insert(birthProfiles).values({...values,workspaceId:wid}).returning({id:birthProfiles.id});
      profileId=result[0].id;
    }
    return { ok:true, data:{ workspace:await loadWorkspace(),profileId } };
  } catch (e) {
    console.error("saveProfile error:", e);
    return { ok:false, error:"Your profile could not be saved. Please check your details and try again." };
  }
}

export async function removeProfile(id:string): Promise<ActionResult<Workspace>> {
  try {
    const wid=await workspaceId();
    if (!wid||!UUID.test(id)) return { ok:false, error:"Profile not found." };
    await db.delete(birthProfiles).where(and(eq(birthProfiles.id,id),eq(birthProfiles.workspaceId,wid)));
    return { ok:true, data:await loadWorkspace() };
  } catch (e) {
    console.error("removeProfile error:", e);
    return { ok:false, error:"Unable to delete the profile. Please try again." };
  }
}

export async function saveEntry(input:{id?:string;profileId?:string;title:string;content:string;mood:string}): Promise<ActionResult<Workspace>> {
  try {
    const wid=(await workspaceId(true))!;
    const title=clean(input.title,160),content=clean(input.content,16000),mood=clean(input.mood,30);
    if (!title || !content) return { ok:false, error:"Add a title and a few words to your reflection." };
    if (!["Reflective","Grateful","Hopeful","Grounded","Uncertain"].includes(mood)) return { ok:false, error:"Please choose a valid mood." };
    let profileId:string|null=null;
    if (input.profileId && UUID.test(input.profileId)) {
      const found=await db.select({id:birthProfiles.id}).from(birthProfiles).where(and(eq(birthProfiles.id,input.profileId),eq(birthProfiles.workspaceId,wid)));
      if (!found.length) return { ok:false, error:"Profile not found." };
      profileId=found[0].id;
    }
    if (input.id) {
      if (!UUID.test(input.id)) return { ok:false, error:"Invalid entry." };
      await db.update(journalEntries).set({title,content,mood}).where(and(eq(journalEntries.id,input.id),eq(journalEntries.workspaceId,wid)));
    } else {
      await db.insert(journalEntries).values({workspaceId:wid,profileId,title,content,mood});
    }
    return { ok:true, data:await loadWorkspace() };
  } catch (e) {
    console.error("saveEntry error:", e);
    return { ok:false, error:"Could not save this reflection. Please try again." };
  }
}

export async function removeEntry(id:string): Promise<ActionResult<Workspace>> {
  try {
    const wid=await workspaceId();
    if (!wid||!UUID.test(id)) return { ok:false, error:"Entry not found." };
    await db.delete(journalEntries).where(and(eq(journalEntries.id,id),eq(journalEntries.workspaceId,wid)));
    return { ok:true, data:await loadWorkspace() };
  } catch (e) {
    console.error("removeEntry error:", e);
    return { ok:false, error:"Could not delete this reflection. Please try again." };
  }
}

export async function bookmarkReport(input:{profileId:string;reportKey:string;title:string;content:string}): Promise<ActionResult<Workspace>> {
  try {
    const wid=(await workspaceId(true))!;
    if (!UUID.test(input.profileId)) return { ok:false, error:"Create your own birth profile before saving a report." };
    const found=await db.select({id:birthProfiles.id}).from(birthProfiles).where(and(eq(birthProfiles.id,input.profileId),eq(birthProfiles.workspaceId,wid)));
    if (!found.length) return { ok:false, error:"Profile not found." };
    const values={workspaceId:wid,profileId:input.profileId,reportKey:clean(input.reportKey,80),title:clean(input.title,160),content:clean(input.content,50000)};
    if (!values.reportKey||!values.title||!values.content) return { ok:false, error:"Invalid report." };
    await db.insert(savedReports).values(values).onConflictDoUpdate({target:[savedReports.workspaceId,savedReports.profileId,savedReports.reportKey],set:{title:values.title,content:values.content,createdAt:new Date()}});
    return { ok:true, data:await loadWorkspace() };
  } catch (e) {
    console.error("bookmarkReport error:", e);
    return { ok:false, error:"This report could not be saved. Please try again." };
  }
}

export async function removeReport(id:string): Promise<ActionResult<Workspace>> {
  try {
    const wid=await workspaceId();
    if (!wid||!UUID.test(id)) return { ok:false, error:"Report not found." };
    await db.delete(savedReports).where(and(eq(savedReports.id,id),eq(savedReports.workspaceId,wid)));
    return { ok:true, data:await loadWorkspace() };
  } catch (e) {
    console.error("removeReport error:", e);
    return { ok:false, error:"Could not remove this report. Please try again." };
  }
}
