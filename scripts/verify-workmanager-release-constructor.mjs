// Release-APK regression: Room uses reflection to instantiate WorkDatabase_Impl.
// JVM unit tests do not execute R8 and cannot detect removal of this constructor.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const directory=process.argv[2]
if(!directory)throw Error('Provide an extracted DEX directory.')
const descriptor='Landroidx/work/impl/WorkDatabase_Impl;'
let found=false,valid=false
for(const name of fs.readdirSync(directory).filter(n=>/^classes\d*\.dex$/.test(n))){
 const b=fs.readFileSync(path.join(directory,name));assert.equal(b.toString('ascii',0,4),'dex\n')
 const u16=p=>b.readUInt16LE(p),u32=p=>b.readUInt32LE(p)
 const leb=cursor=>{let n=0,shift=0,c;do{c=b[cursor.p++];n|=(c&127)<<shift;shift+=7;if(shift>35)throw Error('Invalid DEX uleb128')}while(c&128);return n>>>0}
 const stringOff=u32(60),typeOff=u32(68),protoOff=u32(76),methodOff=u32(92),classCount=u32(96),classOff=u32(100)
 const string=index=>{const cursor={p:u32(stringOff+index*4)};leb(cursor);const end=b.indexOf(0,cursor.p);return b.toString('utf8',cursor.p,end)}
 const type=index=>string(u32(typeOff+index*4))
 for(let c=0;c<classCount;c++){
  const entry=classOff+c*32;if(type(u32(entry))!==descriptor)continue
  found=true;const cursor={p:u32(entry+24)};if(!cursor.p)continue
  const statics=leb(cursor),instances=leb(cursor),direct=leb(cursor);leb(cursor)
  for(let f=0;f<statics+instances;f++){leb(cursor);leb(cursor)}
  let index=0
  for(let m=0;m<direct;m++){
   index+=leb(cursor);const flags=leb(cursor),code=leb(cursor),method=methodOff+index*8
   if(string(u32(method+4))!=='<init>')continue
   const proto=protoOff+u16(method+2)*12,params=u32(proto+8)
   if((!params||u32(params)===0)&&(flags&1)&&code>0)valid=true
  }
 }
}
assert.ok(found,'WorkDatabase_Impl is missing from release DEX.')
assert.ok(valid,'Release DEX is missing the public no-argument WorkDatabase_Impl constructor required by Room reflection.')
console.log('PASS release DEX: WorkDatabase_Impl has a public executable no-argument constructor.')
