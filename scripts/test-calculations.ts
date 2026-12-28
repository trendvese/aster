import assert from "node:assert/strict";
import { birthToUTC, calculateChart, ascendantAt, ayanamsa, vimshottari, antardashas, panchang, solarReturn, tropicalLongitude, wrap, dateLabel } from "../src/lib/astrology";
import { DEMO_PROFILE, PARTNER_DEMO } from "../src/lib/types";
import { buildReading, compareCharts, REPORT_CATEGORIES } from "../src/lib/interpretations";

assert.equal(birthToUTC("1995-09-18","08:35","Asia/Kolkata").toISOString(),"1995-09-18T03:05:00.000Z");
assert.equal(birthToUTC("2024-07-01","09:00","America/New_York").toISOString(),"2024-07-01T13:00:00.000Z");
assert.equal(birthToUTC("2024-11-03","01:30","America/New_York").toISOString(),"2024-11-03T05:30:00.000Z");
assert.equal(birthToUTC("2024-01-01","12:00","Asia/Kathmandu").toISOString(),"2024-01-01T06:15:00.000Z");
assert.throws(()=>birthToUTC("2024-03-10","02:30","America/New_York"),/does not exist/);
const j2000=new Date("2000-01-01T12:00:00Z");
const tropicalAsc=wrap(ascendantAt(j2000,0,0)+ayanamsa(j2000));
assert.ok(Math.abs(tropicalAsc-11.38)<.1,`J2000 tropical ascendant was ${tropicalAsc}`);
const chart=calculateChart(DEMO_PROFILE);
assert.equal(chart.planets.length,9);
for(const p of chart.planets){assert.ok(p.longitude>=0&&p.longitude<360);assert.ok(p.house>=1&&p.house<=12);assert.ok(p.pada>=1&&p.pada<=4);assert.ok(p.nakshatra>=0&&p.nakshatra<27);}
const rahu=chart.planets.find(p=>p.name==="Rahu")!,ketu=chart.planets.find(p=>p.name==="Ketu")!;
assert.ok(Math.abs(wrap(ketu.longitude-rahu.longitude)-180)<1e-8);
const now=new Date("2026-06-10T12:00:00Z");
const dasha=vimshottari(chart,now);
assert.ok(new Date(dasha.current.start)<=now&&new Date(dasha.current.end)>now);
const subs=antardashas(dasha.current);
assert.equal(subs[0].lord,dasha.current.lord);
assert.ok(Math.abs(new Date(subs.at(-1)!.end).getTime()-new Date(dasha.current.end).getTime())<15);
for(let i=1;i<dasha.periods.length;i++)assert.ok(Math.abs(new Date(dasha.periods[i-1].end).getTime()-new Date(dasha.periods[i].start).getTime())<2);
const eclipseDay=panchang(DEMO_PROFILE,"2024-04-08");
assert.equal(eclipseDay.tithi,"Amavasya");
assert.ok(eclipseDay.illumination<2);
assert.ok(eclipseDay.sunrise&&eclipseDay.sunset&&new Date(eclipseDay.sunrise)<new Date(eclipseDay.sunset));
const sr=solarReturn(DEMO_PROFILE,2026)!;
assert.ok(sr);
assert.ok(Math.abs(((tropicalLongitude("Sun",new Date(sr.date))-chart.sun.tropical+540)%360)-180)<.0001);
for(const c of REPORT_CATEGORIES){const r=buildReading(c.key,chart,DEMO_PROFILE,now);assert.equal(r.sections.length,5);assert.ok(r.sections.every(s=>s.text.length>150));assert.ok(r.summary.length>60);}
assert.equal(compareCharts(chart,calculateChart(PARTNER_DEMO)).length,6);
console.log(JSON.stringify({status:"passed",utc:chart.utc,ascendant:chart.ascendant,moon:chart.moon,currentDasha:dasha.current.lord,currentSub:dasha.sub.lord,j2000TropicalAscendant:tropicalAsc,eclipseTithi:eclipseDay.tithi,solarReturn:sr.date,reports:REPORT_CATEGORIES.length},null,2));
