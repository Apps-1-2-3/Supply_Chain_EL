export type Params = { stock:number; price:number; procurement:number; disposal:number; premiumMix:number; waiting:number; seasonal:number; decay:number };
export type Policy = "static" | "clearance" | "dynamic";
export type Hour = { hour:number; inventory:number; price:number; revenue:number; profit:number; full:number; discount:number };
export type Result = { timeline:Hour[]; revenue:number; procurement:number; disposal:number; profit:number; expired:number; full:number; discount:number; service:number; protected:number; freshness:number };
const normalCdf = (x:number) => { const t=1/(1+.2316419*Math.abs(x)); const d=.3989423*Math.exp(-x*x/2); const p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; };
const hourly = [0.50,.35,.25,.25,.4,.75,1.45,1.7,1.2,.75,.7,.75,.9,1.05,1.2,1.35,1.65,1.9,2.0,1.7,1.3,.9,.65,.5];
export function protectionLevel(p:Params) { const mean=(p.stock*p.premiumMix*.58); const sigma=Math.max(2,Math.sqrt(mean)*.9); const ratio=Math.min(.95, Math.max(.05, (p.price*.62)/p.price)); const z = ratio < .5 ? -0.67 : ratio < .7 ? -0.2 : .35; return Math.max(0,Math.floor(mean+z*sigma)); }
export function run(policy:Policy,p:Params):Result { let inv=p.stock, revenue=0,full=0,discount=0; const proc=p.stock*p.procurement, reserve=protectionLevel(p), timeline:Hour[]=[]; let cumProfit=-proc;
  for(let h=0;h<24;h++){ const freshness=Math.max(35,100-h*(100-p.decay)/24); const premiumBase=(2.2+hourly[h]*2.8)*p.seasonal*p.premiumMix; const valueBase=(2.7+hourly[h]*3.1)*p.seasonal*(1-p.premiumMix); let price=p.price;
    if(policy==="clearance"&&h>=18) price=p.price*.5;
    if(policy==="dynamic") { const remHours=24-h; const expected=premiumBase*remHours*.67+valueBase*remHours*.78; const excess=inv-reserve-expected*.42; if(excess>0) price=p.price*Math.max(.56,1-Math.min(.38,excess/Math.max(1,p.stock)*.5)-(h>17?(h-17)*.025:0)); }
    const waitFactor=policy==="clearance"&&h<18?1-p.waiting:1; const priceDemand=Math.pow(p.price/price, policy==="dynamic"?1.25:1); const prem=Math.min(inv,premiumBase*waitFactor); const val=Math.min(Math.max(0,inv-prem),valueBase*priceDemand*(policy==="clearance"&&h>=18?1.35:1)); const sold=Math.min(inv,Math.floor(prem+val)); const f=Math.min(sold,Math.floor(prem)); const d=sold-f; inv-=sold; revenue+=sold*price; full+=f*(policy==="dynamic"?price:p.price); discount+=d*price; cumProfit+=sold*price; timeline.push({hour:h+1,inventory:inv,price,revenue,profit:cumProfit,full:f,discount:d}); }
  const disposal=inv*p.disposal; const profit=revenue-proc-disposal; return {timeline,revenue,procurement:proc,disposal,profit,expired:inv,full,discount,service:Math.min(100,(full/(p.stock*Math.max(.1,p.premiumMix)))*100),protected:reserve,freshness:Math.max(35,100-23*(100-p.decay)/24)};
}
export const defaultParams:Params={stock:220,price:120,procurement:52,disposal:12,premiumMix:.48,waiting:.28,seasonal:1,decay:64};
