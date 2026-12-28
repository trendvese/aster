"use client";

import { type Chart, SIGNS, signOf, houseFrom, wrap } from "@/lib/astrology";

export function BrandMark({size=30}:{size?:number}) {
  return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 2c2.5 11 7 15.5 18 18-11 2.5-15.5 7-18 18C17.5 27 13 22.5 2 20 13 17.5 17.5 13 20 2Z" stroke="currentColor" strokeWidth="1.25"/><circle cx="20" cy="20" r="8" stroke="currentColor" strokeWidth="1.25"/><path d="M20 12v16M12 20h16" stroke="currentColor" strokeWidth=".75"/></svg>;
}
export function CelestialArt() {
  const glyphs=["♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓"].map(glyph=>`${glyph}\uFE0E`);
  const stars=[[56,75,3],[420,75,4],[385,209,3],[88,222,4],[142,36,2],[330,20,2],[22,170,2],[443,161,2]];
  return <svg className="celestial-art" viewBox="0 0 480 300" fill="none" aria-hidden="true">
    <defs><radialGradient id="orbit-glow"><stop stopColor="#c8d5ad" stopOpacity=".62"/><stop offset="1" stopColor="#e8eedc" stopOpacity="0"/></radialGradient><mask id="crescent-mask"><rect width="480" height="300" fill="white"/><circle cx="251" cy="131" r="27" fill="black"/></mask></defs>
    <circle cx="240" cy="150" r="151" fill="url(#orbit-glow)"/>
    <g stroke="#7f9368" strokeWidth=".7"><circle cx="240" cy="150" r="126" opacity=".4"/><circle cx="240" cy="150" r="113" opacity=".7"/><circle cx="240" cy="150" r="85" opacity=".55"/><circle cx="240" cy="150" r="76" opacity=".4"/>
      {Array.from({length:72},(_,i)=>{const a=i*Math.PI/36;return <line key={i} x1={240+Math.cos(a)*116} y1={150+Math.sin(a)*116} x2={240+Math.cos(a)*(i%6===0?124:120)} y2={150+Math.sin(a)*(i%6===0?124:120)} opacity=".6"/>;})}
      {Array.from({length:12},(_,i)=>{const a=(i*30-15)*Math.PI/180;return <line key={i} x1={240+Math.cos(a)*86} y1={150+Math.sin(a)*86} x2={240+Math.cos(a)*112} y2={150+Math.sin(a)*112} opacity=".4"/>;})}
      <path d="m240 66 73 126H167L240 66Zm0 168-73-126h146l-73 126Z" opacity=".35"/>
      <ellipse cx="240" cy="150" rx="179" ry="48" transform="rotate(-27 240 150)" strokeDasharray="2 5" opacity=".55"/>
    </g>
    {glyphs.map((g,i)=>{const a=(i*30-90)*Math.PI/180;return <text key={g} x={240+Math.cos(a)*98} y={155+Math.sin(a)*98} fill="#627b53" fontFamily="serif" fontSize="16" textAnchor="middle" opacity=".85">{g}</text>;})}
    <circle cx="239" cy="150" r="31" fill="#456345" mask="url(#crescent-mask)"/>
    <g stroke="#607b50" strokeWidth=".8" opacity=".75">{stars.map(([x,y,s],i)=><path key={i} d={`M${x-s*2} ${y}h${s*4}M${x} ${y-s*2}v${s*4}M${x-s} ${y-s}l${s*2} ${s*2}m0 ${-s*2}l${-s*2} ${s*2}`}/>)}<path d="m52 136 31 15 23-34 23 12M361 63l30 23 25-41" opacity=".45"/></g>
    {[[52,136],[83,151],[106,117],[129,129],[361,63],[391,86],[416,45],[166,240],[341,247]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="2" fill="#81926a"/>)}
    <path d="M17 271c44-23 65 14 112-7m234-11c43-15 60 5 94-14" stroke="#7d916a" strokeWidth=".7" opacity=".3"/>
  </svg>;
}
export function MoonPhase({angle=45,size=42}:{angle?:number;size?:number}) {
  const waxing=angle<=180;
  const illumination=(1-Math.cos(angle*Math.PI/180))/2;
  const offset=(1-illumination)*25;
  return <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id={`moon-clip-${size}`}><circle cx="24" cy="24" r="19"/></clipPath></defs><circle cx="24" cy="24" r="19" fill="#dce3cb"/><g clipPath={`url(#moon-clip-${size})`}><ellipse cx={waxing?24-offset:24+offset} cy="24" rx="19" ry="19" fill="#698061"/><circle cx="18" cy="17" r="3" fill="#496441" opacity=".15"/><circle cx="31" cy="29" r="5" fill="#496441" opacity=".15"/></g><circle cx="24" cy="24" r="19" fill="none" stroke="#708762" strokeWidth=".7"/></svg>;
}
export function BirthChart({chart,style="north",division="D1"}:{chart:Chart;style?:"north"|"south";division?:"D1"|"D9"|"Moon"}) {
  const factor=division==="D9"?9:1;
  const asc=division==="Moon"?chart.moon.sign:signOf(wrap(chart.ascendant.longitude*factor));
  const planets=chart.planets.map(p=>({...p,sign:signOf(wrap(p.longitude*factor))}));
  const abbreviations:Record<string,string>={Sun:"Su",Moon:"Mo",Mars:"Ma",Mercury:"Me",Jupiter:"Ju",Venus:"Ve",Saturn:"Sa",Rahu:"Ra",Ketu:"Ke"};
  const colors:Record<string,string>={Sun:"#b58b3e",Moon:"#6b849e",Mars:"#b06f5b",Mercury:"#637c54",Jupiter:"#9c873d",Venus:"#9a7691",Saturn:"#6d748a",Rahu:"#637b75",Ketu:"#9a886d"};
  const renderPlanets=(sign:number,x:number,y:number)=>{
    const group=planets.filter(p=>p.sign===sign);
    const names=[...(sign===asc?[{name:"Asc",retrograde:false}]:[]),...group];
    return names.map((p,i)=><text key={p.name} x={x+((i%2)-.5)*(names.length===1?0:28)} y={y+Math.floor(i/2)*17} fontSize={style==="south"?13:14} fontFamily="var(--font-sans)" fontWeight={p.name==="Asc"?600:500} textAnchor="middle" fill={colors[p.name]??"#35583e"}>{abbreviations[p.name]??p.name}{p.retrograde&&!["Rahu","Ketu"].includes(p.name)?"ᴿ":""}<title>{p.name==="Asc"?"Ascendant":`${p.name} in ${SIGNS[sign]}`}</title></text>);
  };
  if(style==="south") {
    const cells=[[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1],[0,0]];
    return <svg className="birth-chart-svg south-chart" viewBox="0 0 360 360" role="img" aria-label={`${division} South Indian birth chart. Ascendant in ${SIGNS[asc]}.`}>
      {cells.map(([col,row],sign)=><g key={sign}><rect x={20+col*80} y={20+row*80} width="80" height="80" fill={sign===asc?"#edf2e7":"#fdfdf9"} stroke="#c4cdb7" strokeWidth=".8"/><text x={60+col*80} y={37+row*80} textAnchor="middle" fontSize="9" fill="#8c957e" fontFamily="var(--font-sans)">{SIGNS[sign]}</text>{renderPlanets(sign,60+col*80,62+row*80)}</g>)}
      <text x="180" y="173" textAnchor="middle" fill="#6c7f5c" fontSize="24" fontFamily="var(--font-serif)">{division==="D9"?"Navamsa":division==="Moon"?"Chandra":"Rashi"}</text><text x="180" y="196" textAnchor="middle" fill="#9a9e8c" fontSize="11" fontFamily="var(--font-sans)">{division} · SIDEREAL</text>
    </svg>;
  }
  const positions=[[180,92],[100,43],[47,100],[92,180],[47,260],[100,317],[180,268],[260,317],[313,260],[268,180],[313,100],[260,43]];
  return <svg className="birth-chart-svg" viewBox="0 0 360 360" role="img" aria-label={`${division} North Indian birth chart. Ascendant in ${SIGNS[asc]}.`}>
    <rect x="20" y="20" width="320" height="320" rx="2" fill="#fdfdf9" stroke="#bcc8ae" strokeWidth="1"/>
    <path d="m180 20 80 80-80 80-80-80 80-80Z" fill="#edf2e7"/>
    <g stroke="#bfcab2" strokeWidth=".9" fill="none"><path d="m20 20 320 320M340 20 20 340"/><path d="m180 20 160 160-160 160L20 180 180 20Z"/></g>
    {positions.map(([x,y],i)=>{const sign=(asc+i)%12;return <g key={i}><text x={x} y={y-8} textAnchor="middle" fontFamily="var(--font-sans)" fontSize="10" fill="#8e9a80">{sign+1}</text>{renderPlanets(sign,x,y+11)}<title>{`House ${houseFrom(sign,asc)}: ${SIGNS[sign]}`}</title></g>;})}
    <circle cx="180" cy="180" r="4" fill="#c5cfb8"/>
  </svg>;
}
