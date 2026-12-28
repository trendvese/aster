"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X, Sparkles, BriefcaseBusiness, Heart, Coins, Leaf, House, BookOpen, Moon, Star, ArrowUpRight, type LucideIcon, Info } from "lucide-react";

export function Modal({title,subtitle,children,onClose,wide=false}:{title:string;subtitle?:string;children:ReactNode;onClose:()=>void;wide?:boolean}) {
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const previous=document.activeElement as HTMLElement|null;
    const overflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    const root=ref.current;
    const focusable=()=>Array.from(root?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex="0"]')??[]).filter(el=>!el.hasAttribute("disabled"));
    const timer=setTimeout(()=>focusable()[0]?.focus(),30);
    const handler=(e:KeyboardEvent)=>{
      if(e.key==="Escape") onClose();
      if(e.key==="Tab") {
        const els=focusable();const first=els[0],last=els[els.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
      }
    };
    document.addEventListener("keydown",handler);
    return ()=>{clearTimeout(timer);document.body.style.overflow=overflow;document.removeEventListener("keydown",handler);previous?.focus();};
  },[onClose]);
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><div ref={ref} className={`modal ${wide?"modal-wide":""}`} role="dialog" aria-modal="true" aria-label={title}><div className="modal-heading"><div><div className="eyebrow">A SPACE FOR YOURSELF</div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19}/></button></div>{children}</div></div>;
}
export function PageHeading({eyebrow,title,description,children}:{eyebrow?:string;title:string;description:string;children?:ReactNode}) {
  return <div className="page-heading"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1><p>{description}</p></div>{children&&<div className="heading-actions">{children}</div>}</div>;
}
export function SectionHeading({title,subtitle,children}:{title:string;subtitle?:string;children?:ReactNode}) {
  return <div className="section-heading"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{children}</div>;
}
const icons:Record<string,LucideIcon>={sparkles:Sparkles,briefcase:BriefcaseBusiness,heart:Heart,coins:Coins,leaf:Leaf,home:House,book:BookOpen,moon:Moon,star:Star};
export function ReportIcon({name,size=20}:{name:string;size?:number}) { const Icon=icons[name]??Sparkles; return <Icon size={size} strokeWidth={1.6}/>; }
export function TextLink({children,onClick}:{children:ReactNode;onClick:()=>void}) {return <button className="text-link" onClick={onClick}>{children}<ArrowUpRight size={15}/></button>;}
export function Note({children}:{children:ReactNode}) {return <div className="information-note"><Info size={16}/><div>{children}</div></div>;}
export function EmptyState({icon:Icon=BookOpen,title,description,action}:{icon?:LucideIcon;title:string;description:string;action?:ReactNode}) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={29} strokeWidth={1.3}/></div><h2>{title}</h2><p>{description}</p>{action}</div>;
}
export function downloadText(filename:string,text:string) {
  const blob=new Blob([text],{type:"text/plain;charset=utf-8"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
