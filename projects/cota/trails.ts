import { elevation } from './terrain.ts';

export const altitude = (h:number) => Math.round(1220+h*1740);
export const km = (distance:number) => distance.toFixed(1).replace('.',',')+' km';
export const samples = 240;

function trail(name:string, path:number[][]) {
  const sums = [0];
  for (let i=1;i<path.length;i++) {
    const [x,z]=path[i], [u,v]=path[i-1];
    sums.push(sums[i-1]+Math.hypot(x-u,z-v)*4);
  }
  const length=sums[sums.length-1];
  // Resample by horizontal distance so the cursor and the profile agree at every bend.
  let segment=1;
  const raw=Array.from({ length:samples+1 },(_,index)=>{
    const at = length*(index/samples);
    while (segment<path.length-1 && sums[segment]<at) segment++;
    const t=(at-sums[segment-1])/(sums[segment]-sums[segment-1]);
    const [ax,az]=path[segment-1], [bx,bz]=path[segment];
    const x=ax+(bx-ax)*t, z=az+(bz-az)*t;
    return { x, z, h:elevation(x,z), at };
  });
  const points=raw.map((p,i)=>{
    const window=raw.slice(Math.max(0,i-3),i+4);
    return { ...p, h:window.reduce((n,q)=>n+q.h,0)/window.length };
  });
  let gain=0;
  for (let i=1;i<points.length;i++) {
    gain+=Math.max(0,points[i].h-points[i-1].h)*1740;
  }
  const peak=Math.max(...points.map(p=>altitude(p.h)));
  return { name, points, length, gain:Math.round(gain), peak };
}

export const trails = [
  trail('Cresta Alba',[
    [-.62,.65],[-.42,.51],[-.35,.55],[-.26,.45],[-.32,.39],[-.16,.31],[-.03,.34],
    [.09,.26],[.01,.22],[.18,.16],[.27,.09],[.19,.06],[.24,-.02],[.13,-.06],[.175,-.14],
  ]),
  trail('Paso del Viento',[
    [-.08,.72],[-.15,.61],[-.08,.51],[-.18,.39],[-.08,.29],[-.27,.21],[-.39,.22],
    [-.44,.15],[-.36,.1],[-.52,.04],[-.63,-.04],[-.55,-.09],[-.63,-.16],[-.585,-.265],
  ]),
  trail('Loma del Sol',[
    [.41,.69],[.63,.63],[.72,.51],[.56,.48],[.52,.33],[.41,.2],[.54,.12],
    [.66,.17],[.78,.09],[.67,.02],[.73,-.12],[.65,-.18],[.79,-.26],[.86,-.3],
  ]),
];
