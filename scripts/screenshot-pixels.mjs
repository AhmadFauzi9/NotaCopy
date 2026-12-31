import {inflateSync} from 'node:zlib'
export function pngPixels(buffer){
 let offset=8,width,height,type;const blocks=[]
 while(offset<buffer.length){const size=buffer.readUInt32BE(offset),tag=buffer.toString('ascii',offset+4,offset+8),data=buffer.subarray(offset+8,offset+8+size);if(tag==='IHDR'){width=data.readUInt32BE(0);height=data.readUInt32BE(4);if(data[8]!==8)throw Error('Unsupported depth');type=data[9]}if(tag==='IDAT')blocks.push(data);offset+=12+size}
 const channels=type===2?3:type===6?4:0;if(!channels)throw Error('Unsupported PNG type '+type)
 const raw=inflateSync(Buffer.concat(blocks)),stride=width*channels,pixels=Buffer.alloc(stride*height);let cursor=0
 for(let y=0;y<height;y++){const filter=raw[cursor++];for(let x=0;x<stride;x++){const a=x>=channels?pixels[y*stride+x-channels]:0,b=y?pixels[(y-1)*stride+x]:0,c=y&&x>=channels?pixels[(y-1)*stride+x-channels]:0;let prediction=0;if(filter===1)prediction=a;if(filter===2)prediction=b;if(filter===3)prediction=Math.floor((a+b)/2);if(filter===4){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);prediction=pa<=pb&&pa<=pc?a:pb<=pc?b:c}pixels[y*stride+x]=(raw[cursor++]+prediction)&255}}
 return{width,height,channels,pixels}
}
export function screenshotDifference(before,after){
 const a=pngPixels(before),b=pngPixels(after);if(a.width!==b.width||a.height!==b.height||a.channels!==b.channels)return{same:false,dimensions:[a.width,a.height,b.width,b.height]}
 let changed=0,maxDelta=0,left=a.width,top=a.height,right=0,bottom=0;const rows={}
 for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){const at=(y*a.width+x)*a.channels;if(a.pixels.subarray(at,at+a.channels).equals(b.pixels.subarray(at,at+a.channels)))continue;for(let c=0;c<a.channels;c++)maxDelta=Math.max(maxDelta,Math.abs(a.pixels[at+c]-b.pixels[at+c]));changed++;left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);rows[Math.floor(y/100)*100]=(rows[Math.floor(y/100)*100]??0)+1}
 return{same:changed===0,changed,maxDelta,bounds:changed?[left,top,right,bottom]:null,rows}
}
