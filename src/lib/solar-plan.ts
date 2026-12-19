export const propertyTypes = ['Residential','Commercial','Housing Society'] as const;
export function estimate(bill:number,area:number,tariff:number){
 const consumption = bill/Math.max(1,tariff);
 const capacity = Math.max(0,Math.min(20,area/100,consumption/120));
 const generation = capacity*120;
 const savings = Math.min(bill,generation*tariff);
 return {capacity,generation,consumption,savings,annual:savings*12,limit:capacity>=20?'20 kW planning cap':area/100<consumption/120?'usable roof area':'estimated electricity use'};
}
