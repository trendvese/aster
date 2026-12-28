import { Body, Ecliptic, GeoVector, SunPosition, SiderealTime, Observer, SearchRiseSet, SearchSunLongitude } from "astronomy-engine";
import type { Profile } from "./types";

export const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
export const SIGN_SANSKRIT = ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena"];
export const GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"].map(glyph => `${glyph}\uFE0E`);
export const SIGN_LORDS = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
export const ELEMENTS = ["Fire", "Earth", "Air", "Water", "Fire", "Earth", "Air", "Water", "Fire", "Earth", "Air", "Water"];
export const NAKSHATRAS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
export const DASHA_LORDS = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
export const DASHA_YEARS = [7, 20, 6, 10, 7, 18, 16, 19, 17];
export const PLANET_SYMBOLS: Record<string, string> = { Sun:"☉", Moon:"☽", Mars:"♂", Mercury:"☿", Jupiter:"♃", Venus:"♀", Saturn:"♄", Rahu:"☊", Ketu:"☋" };
export const HOUSE_TOPICS = ["identity and initiative", "resources and values", "communication and courage", "home and belonging", "creativity and learning", "routines and service", "partnership and cooperation", "change and shared resources", "meaning and higher learning", "work and contribution", "community and long-term hopes", "rest and inner life"];
export const PLANET_THEMES: Record<string, string> = {
  Sun:"purpose, confidence, and the way you take responsibility", Moon:"emotional needs, familiar patterns, and your sense of safety",
  Mars:"initiative, boundaries, and how you direct your energy", Mercury:"learning, communication, and the way you make connections",
  Jupiter:"perspective, mentorship, and the beliefs that guide growth", Venus:"affection, creative expression, and what you find valuable",
  Saturn:"commitment, patience, and the structures you build over time", Rahu:"curiosity, ambition, and unfamiliar experiences", Ketu:"discernment, release, and the need for inner meaning",
};
const DAY = 86400000;
const YEAR = 365.2425 * DAY;
const D2R = Math.PI / 180;
export const wrap = (n: number) => ((n % 360) + 360) % 360;
export const signOf = (n: number) => Math.floor(wrap(n) / 30);
export const houseFrom = (sign: number, asc: number) => ((sign - asc + 12) % 12) + 1;
export function formatDegree(n: number) {
  const totalMinutes = Math.floor(wrap(n) % 30 * 60);
  return `${Math.floor(totalMinutes / 60)}° ${String(totalMinutes % 60).padStart(2,"0")}′`;
}
export function localDate(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year:"numeric", month:"2-digit", day:"2-digit" }).formatToParts(date);
  return `${parts.find(p=>p.type==="year")!.value}-${parts.find(p=>p.type==="month")!.value}-${parts.find(p=>p.type==="day")!.value}`;
}
function wallClockMs(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone:timezone, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23" }).formatToParts(date);
  const value = (type: string) => Number(parts.find(p=>p.type===type)?.value);
  return Date.UTC(value("year"), value("month")-1, value("day"), value("hour"), value("minute"), value("second"));
}
/** Historical IANA offsets; repeated DST times resolve to the earlier instant. */
export function birthToUTC(date: string, time: string, timezone: string): Date {
  const target = Date.parse(`${date}T${time}:00Z`);
  if (!Number.isFinite(target)) throw new Error("Please enter a valid birth date and time.");
  let candidate = target;
  for (let i=0; i<6; i++) {
    const difference = target - wallClockMs(new Date(candidate), timezone);
    if (difference === 0) break;
    candidate += difference;
  }
  if (wallClockMs(new Date(candidate), timezone) !== target) throw new Error("This local time does not exist due to a daylight-saving change. Please verify the time.");
  for (const shift of [7200000,3600000,1800000]) {
    if (wallClockMs(new Date(candidate-shift),timezone)===target) candidate-=shift;
  }
  return new Date(candidate);
}
/** Linear mean Lahiri approximation, rather than a Swiss Ephemeris ayanamsa. */
export function ayanamsa(date: Date) {
  const centuries = (date.getTime() / DAY + 2440587.5 - 2451545) / 36525;
  return 23.8530556 + 1.3968878 * centuries + 0.0003086 * centuries * centuries;
}
const BODIES: Record<string, Body> = { Sun:Body.Sun, Moon:Body.Moon, Mars:Body.Mars, Mercury:Body.Mercury, Jupiter:Body.Jupiter, Venus:Body.Venus, Saturn:Body.Saturn };
export function tropicalLongitude(name: string, date: Date): number {
  if (name === "Sun") return wrap(SunPosition(date).elon);
  if (name === "Rahu" || name === "Ketu") {
    const t = (date.getTime()/DAY+2440587.5-2451545)/36525;
    return wrap(125.04452 - 1934.136261*t + 0.0020708*t*t + t*t*t/450000 + (name==="Ketu" ? 180 : 0));
  }
  return wrap(Ecliptic(GeoVector(BODIES[name], date, true)).elon);
}
export function siderealLongitude(name: string, date: Date) { return wrap(tropicalLongitude(name,date)-ayanamsa(date)); }
export function ascendantAt(date: Date, latitude: number, longitude: number) {
  const t = (date.getTime()/DAY+2440587.5-2451545)/36525;
  const epsilon = (23.43929111-0.013004167*t)*D2R;
  const theta = wrap(SiderealTime(date)*15+longitude)*D2R;
  return wrap(Math.atan2(Math.cos(theta), -(Math.sin(theta)*Math.cos(epsilon)+Math.tan(latitude*D2R)*Math.sin(epsilon)))/D2R-ayanamsa(date));
}
export type Planet = { name: string; longitude: number; tropical: number; sign: number; house: number; degree: string; nakshatra: number; pada: number; retrograde: boolean; dignity: string; combust: boolean };
export type Chart = { utc: string; ayanamsa: number; ascendant: { longitude: number; sign: number; degree: string }; planets: Planet[]; sun: Planet; moon: Planet };
const EXALTED: Record<string,number> = { Sun:0, Moon:1, Mars:9, Mercury:5, Jupiter:3, Venus:11, Saturn:6 };
const OWN: Record<string,number[]> = { Sun:[4], Moon:[3], Mars:[0,7], Mercury:[2,5], Jupiter:[8,11], Venus:[1,6], Saturn:[9,10] };
export function calculateChart(profile: Profile, overrideDate?: Date): Chart {
  const date = overrideDate ?? birthToUTC(profile.birthDate,profile.birthTime,profile.timezone);
  const asc = ascendantAt(date,profile.latitude,profile.longitude);
  const sunLongitude = tropicalLongitude("Sun",date);
  const planets = ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu"].map(name => {
    const tropical = tropicalLongitude(name,date);
    const longitude = wrap(tropical-ayanamsa(date));
    const sign = signOf(longitude);
    const tomorrow = tropicalLongitude(name,new Date(date.getTime()+DAY));
    const motion = ((tomorrow-tropical+540)%360)-180;
    const sep = Math.abs(((tropical-sunLongitude+540)%360)-180);
    const limits: Record<string,number> = { Moon:12, Mars:17, Mercury:12, Jupiter:11, Venus:8, Saturn:15 };
    return { name, longitude, tropical, sign, house:houseFrom(sign,signOf(asc)), degree:formatDegree(longitude),
      nakshatra:Math.floor(longitude/(40/3)), pada:Math.floor((longitude%(40/3))/(10/3))+1,
      retrograde:motion<0, combust: name in limits && sep<limits[name],
      dignity:EXALTED[name]===sign ? "Exalted" : EXALTED[name]!==undefined && (EXALTED[name]+6)%12===sign ? "Debilitated" : OWN[name]?.includes(sign) ? "Own sign" : name==="Rahu"||name==="Ketu" ? "Lunar node" : "Neutral",
    };
  });
  return { utc:date.toISOString(), ayanamsa:ayanamsa(date), ascendant:{ longitude:asc, sign:signOf(asc), degree:formatDegree(asc) }, planets, sun:planets[0], moon:planets[1] };
}
export type DashaPeriod = { lord: string; start: string; end: string; years: number };
export function vimshottari(chart: Chart, now: Date = new Date()) {
  const birth = new Date(chart.utc).getTime();
  const index = chart.moon.nakshatra%9;
  const fraction = (chart.moon.longitude%(40/3))/(40/3);
  let start = birth-fraction*DASHA_YEARS[index]*YEAR;
  const periods: DashaPeriod[] = [];
  for (let i=0; i<27; i++) {
    const ix = (index+i)%9;
    const end = start+DASHA_YEARS[ix]*YEAR;
    periods.push({ lord:DASHA_LORDS[ix], start:new Date(start).toISOString(), end:new Date(end).toISOString(), years:DASHA_YEARS[ix] });
    start=end;
  }
  const current = periods.find(p=>new Date(p.start)<=now && new Date(p.end)>now) ?? periods[0];
  const subPeriods = antardashas(current);
  const sub = subPeriods.find(p=>new Date(p.start)<=now && new Date(p.end)>now) ?? subPeriods[0];
  return { periods, current, sub, subPeriods, birthBalance:(1-fraction)*DASHA_YEARS[index] };
}
export function antardashas(major: DashaPeriod): DashaPeriod[] {
  const index=DASHA_LORDS.indexOf(major.lord);
  let start=new Date(major.start).getTime();
  return Array.from({length:9},(_,i)=>{
    const ix=(index+i)%9;
    const years=major.years*DASHA_YEARS[ix]/120;
    const end=start+years*YEAR;
    const period={lord:DASHA_LORDS[ix],start:new Date(start).toISOString(),end:new Date(end).toISOString(),years};
    start=end;
    return period;
  });
}
export const YOGAS = ["Vishkambha","Priti","Ayushman","Saubhagya","Shobhana","Atiganda","Sukarma","Dhriti","Shula","Ganda","Vriddhi","Dhruva","Vyaghata","Harshana","Vajra","Siddhi","Vyatipata","Variyana","Parigha","Shiva","Siddha","Sadhya","Shubha","Shukla","Brahma","Indra","Vaidhriti"];
const TITHIS=["Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi","Purnima"];
export function panchang(profile: Profile, day: string) {
  const date=birthToUTC(day,"12:00",profile.timezone);
  const midnight=birthToUTC(day,"00:00",profile.timezone);
  const sun=siderealLongitude("Sun",date), moon=siderealLongitude("Moon",date);
  const angle=wrap(moon-sun);
  const tithiIndex=Math.floor(angle/12);
  const karanaIndex=Math.floor(angle/6);
  const repeating=["Bava","Balava","Kaulava","Taitila","Gara","Vanija","Vishti"];
  const karana=karanaIndex===0 ? "Kimstughna" : karanaIndex>=57 ? ["Shakuni","Chatushpada","Naga"][karanaIndex-57] : repeating[(karanaIndex-1)%7];
  const observer=new Observer(profile.latitude,profile.longitude,0);
  const rise=SearchRiseSet(Body.Sun,observer,1,midnight,1)?.date ?? null;
  const set=SearchRiseSet(Body.Sun,observer,-1,rise ?? midnight,1)?.date ?? null;
  const weekday=new Date(`${day}T12:00:00Z`).getUTCDay();
  const segment=[7,1,6,4,5,3,2][weekday];
  const segmentMs=rise && set ? (set.getTime()-rise.getTime())/8 : 0;
  const rahuStart=rise && set ? new Date(rise.getTime()+segment*segmentMs).toISOString() : null;
  const rahuEnd=rise && set ? new Date(rise.getTime()+(segment+1)*segmentMs).toISOString() : null;
  const illumination=Math.round((1-Math.cos(angle*D2R))/2*100);
  const phaseName=angle<12||angle>348 ? "New Moon" : angle<85 ? "Waxing Crescent" : angle<95 ? "First Quarter" : angle<168 ? "Waxing Gibbous" : angle<192 ? "Full Moon" : angle<265 ? "Waning Gibbous" : angle<275 ? "Last Quarter" : "Waning Crescent";
  return { day, weekday:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][weekday],
    tithi:tithiIndex===29 ? "Amavasya" : TITHIS[tithiIndex%15], tithiNumber:tithiIndex+1,
    paksha:tithiIndex<15 ? "Shukla Paksha" : "Krishna Paksha", nakshatra:NAKSHATRAS[Math.floor(moon/(40/3))],
    yoga:YOGAS[Math.floor(wrap(moon+sun)/(40/3))], karana, sunrise:rise?.toISOString() ?? null, sunset:set?.toISOString() ?? null,
    rahuStart,rahuEnd,illumination,phaseName, moonSign:signOf(moon), angle,
  };
}
export function transitPositions(chart: Chart, date: Date) {
  return ["Jupiter","Saturn","Rahu","Ketu","Mars","Venus","Mercury","Sun","Moon"].map(name=>{
    const longitude=siderealLongitude(name,date);
    const next=siderealLongitude(name,new Date(date.getTime()+DAY));
    const sign=signOf(longitude);
    const natal=chart.planets.find(p=>p.name===name)!;
    return { name, longitude, sign, house:houseFrom(sign,chart.ascendant.sign), moonHouse:houseFrom(sign,chart.moon.sign), degree:formatDegree(longitude), retrograde:((next-longitude+540)%360)-180<0, natal };
  });
}
export function sadeSati(chart: Chart, date: Date) {
  const sign=signOf(siderealLongitude("Saturn",date));
  const distance=(sign-chart.moon.sign+12)%12;
  return { active:[11,0,1].includes(distance), phase:distance===11?"Rising phase":distance===0?"Middle phase":distance===1?"Setting phase":"Not currently active", sign };
}
export function chartPatterns(chart: Chart) {
  const mars=chart.planets.find(p=>p.name==="Mars")!;
  const marsMoonHouse=houseFrom(mars.sign,chart.moon.sign);
  const mangal=[1,2,4,7,8,12].includes(mars.house);
  const rahu=chart.planets.find(p=>p.name==="Rahu")!;
  const others=chart.planets.filter(p=>!["Rahu","Ketu"].includes(p.name));
  const arc=others.map(p=>wrap(p.longitude-rahu.longitude));
  const kaalsarp=arc.every(n=>n<=180)||arc.every(n=>n>=180);
  const jupiter=chart.planets.find(p=>p.name==="Jupiter")!;
  const gaja=[1,4,7,10].includes(houseFrom(jupiter.sign,chart.moon.sign));
  const mercury=chart.planets.find(p=>p.name==="Mercury")!;
  return { mangal, marsHouse:mars.house, marsMoonHouse, kaalsarp, gaja, budha:chart.sun.sign===mercury.sign };
}
export function solarReturn(profile: Profile, year: number) {
  const natal=calculateChart(profile);
  const guess=birthToUTC(`${year}-${profile.birthDate.slice(5)==="02-29" ? "02-28" : profile.birthDate.slice(5)}`,profile.birthTime,profile.timezone);
  const start=new Date(guess.getTime()-3*DAY);
  const found=SearchSunLongitude(natal.sun.tropical,start,7);
  if (!found) return null;
  const annual=calculateChart(profile,found.date);
  const age=year-Number(profile.birthDate.slice(0,4));
  return { date:found.date.toISOString(), chart:annual, muntha:((natal.ascendant.sign+age)%12+12)%12, age };
}
export function dateLabel(value: string, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-GB",{ day:"numeric",month:"short",year:"numeric",timeZone:"UTC",...options }).format(new Date(value));
}
export function timeLabel(value: string | null, timezone: string) {
  if (!value) return "Not available";
  return new Intl.DateTimeFormat("en-IN",{ hour:"2-digit",minute:"2-digit",hour12:true,timeZone:timezone }).format(new Date(value));
}
