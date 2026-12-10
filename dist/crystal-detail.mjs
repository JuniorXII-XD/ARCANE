import {solids} from './geometry.mjs';
import {matrixQ} from './orientation.mjs';
// Stateless decoration: every pixel belongs to the current model/frame.
export function drawCrystalDetail(c,{x,y,r,shape,quaternion,now,formation=1,compression=0,alpha=1,quality='balanced',style='facets',reduced=false}){
 if(alpha<=0||formation<=0||style==='nodes')return;
 const m=matrixQ(quaternion),t=reduced?0:now/1000,solid=solids[shape],shrink=1-compression*.84;
 const project=(p,scale=1)=>{const X=m[0]*p[0]-m[1]*p[1]+m[2]*p[2],Y=m[3]*p[0]-m[4]*p[1]+m[5]*p[2],Z=m[6]*p[0]-m[7]*p[1]+m[8]*p[2],d=4/(4-Z*scale);return{x:x+X*r*.6*scale*d,y:y-Y*r*.6*scale*d}};
 const path=(points,scale,close=true)=>{c.beginPath();points.forEach((p,i)=>{const v=project(p,scale);i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y)});if(close)c.closePath();c.stroke()};
 c.save();c.globalCompositeOperation='lighter';c.lineWidth=quality==='low'?.65:.85;
 // Inset face inscriptions preserve each solid's silhouette.
 if(style==='facets')for(let i=0;i<solid.triangles.length;i++){
  if(quality==='low'&&i%2)continue;
  const face=solid.triangles[i].map(k=>solid.vertices[k]),center=[0,1,2].map(k=>face.reduce((s,p)=>s+p[k],0)/3);
  c.strokeStyle=i%2?'#ff67ca':'#70eaff';c.globalAlpha=alpha*formation*.32*(1-compression);
  path(face.map(p=>p.map((v,k)=>center[k]+(v-center[k])*.58)),shrink);
  if(quality==='high'){c.globalAlpha*=.6;path(face.map(p=>p.map((v,k)=>center[k]+(v-center[k])*.35)),shrink)}
 }
 // Nested core: a cube, a geodesic lattice, or a suspended inverted pyramid.
 c.globalAlpha=alpha*formation*(.28+compression*.3);c.strokeStyle='#c9eaff';
 for(const[a,b]of solid.edges){const transform=p=>shape==='pyramid'?[p[0],-p[1],p[2]]:p;path([transform(solid.vertices[a]),transform(solid.vertices[b])],(.48+.06*Math.sin(t*.8))*shrink,false)}
 // Travelling square charges follow the actual edges rather than screen orbits.
 const stride=quality==='low'?4:quality==='high'?1:2;
 for(let i=0;i<solid.edges.length;i+=stride){const[a,b]=solid.edges[i],A=solid.vertices[a],B=solid.vertices[b],u=(t*.22+i*.618)%1,p=A.map((v,k)=>v+(B[k]-v)*u),v=project(p,shrink),size=(quality==='high'?2.6:1.8)*(1+compression);
 c.globalAlpha=alpha*formation*(.4+.5*Math.sin(u*Math.PI));c.fillStyle=i%2?'#ffb6ea':'#c5faff';c.fillRect(v.x-size/2,v.y-size/2,size,size)}
 c.restore();
}
