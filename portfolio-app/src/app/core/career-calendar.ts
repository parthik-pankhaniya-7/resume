const DAY_MS=86_400_000;
const IST_MS=19_800_000;
export const careerStart='2023-02-01';
const start=new Date(careerStart+'T00:00:00+05:30').getTime();

export function experienceAsOf(now:Date){
  const epoch=now.getTime();
  const civil=new Date(Math.max(epoch,start)+IST_MS);
  const isoDate=civil.toISOString().slice(0,10);
  // Career start is the first day of February. Use calendar subtraction, not 30-day months.
  const monthsSinceStart=(civil.getUTCFullYear()-2023)*12+civil.getUTCMonth()-1;
  const years=Math.floor(monthsSinceStart/12);
  const months=monthsSinceStart%12;
  const days=civil.getUTCDate()-1;
  return {years,months,days,isoDate};
}

export function untilNextIndiaDate(now:Date){
  return DAY_MS-((now.getTime()+IST_MS)%DAY_MS)+30;
}
