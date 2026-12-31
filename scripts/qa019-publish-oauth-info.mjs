import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-independent',stateFile=out+'/github-site-publication.json',owner='AhmadFauzi9',repoName='notacopy-info',repoPath='/repos/'+owner+'/'+repoName,siteRoot='docs/oauth-public-draft',state=fs.existsSync(stateFile)?JSON.parse(fs.readFileSync(stateFile,'utf8')):{startedAt:new Date().toISOString(),repository:owner+'/'+repoName,authorizedScope:'public website only; no application source'}
const auth=spawnSync('git',['-c','credential.interactive=never','credential','fill'],{input:'protocol=https\nhost=github.com\npath=AhmadFauzi9/NotaCopy.git\n\n',env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'},encoding:'utf8',timeout:15000,windowsHide:true});assert.equal(auth.status,0,'GitHub login existing diperlukan')
const fields=Object.fromEntries(auth.stdout.trim().split('\n').map(l=>{const i=l.indexOf('=');return[l.slice(0,i),l.slice(i+1).trim()]}));assert.ok(fields.password)
const headers={Authorization:'Bearer '+fields.password,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'NotaCopy-OAuth-Info-Publication','Content-Type':'application/json'}
const api=async(method,endpoint,body)=>{
 assert.ok(endpoint==='/user'||endpoint==='/user/repos'||endpoint.startsWith(repoPath+'/')||endpoint===repoPath,'API dibatasi pada repo website yang disetujui')
 const response=await fetch('https://api.github.com'+endpoint,{method,headers,...(body?{body:JSON.stringify(body)}:{})}),text=await response.text();let data;try{data=text?JSON.parse(text):null}catch{data=null}
 return {status:response.status,data}
},save=()=>fs.writeFileSync(stateFile,JSON.stringify(state,null,2))
try{
 const user=await api('GET','/user');assert.equal(user.data?.login?.toLowerCase(),owner.toLowerCase())
 let remote=await api('GET',repoPath)
 if(remote.status===404){
  const created=await api('POST','/user/repos',{name:repoName,description:'Informasi publik dan kebijakan privasi NotaCopy. Tidak memuat source aplikasi.',private:false,auto_init:true});assert.equal(created.status,201,created.data?.message)
  remote=created;state.repositoryId=created.data.id;state.repositoryCreated=true;state.defaultBranch=created.data.default_branch;save()
 }else{assert.equal(remote.status,200);assert.equal(remote.data.id,state.repositoryId,'Repo existing tanpa bukti pembuatan sesi ini tidak boleh ditimpa')}
 assert.equal(remote.data.private,false)
 const branch=state.defaultBranch??remote.data.default_branch
 if(!state.commitSha){
  const ref=await api('GET',repoPath+'/git/ref/heads/'+branch);assert.equal(ref.status,200)
  const parent=await api('GET',repoPath+'/git/commits/'+ref.data.object.sha);assert.equal(parent.status,200)
  const tree=[]
  for(const name of ['index.html','privacy.html','styles.css']){
   const content=fs.readFileSync(siteRoot+'/'+name,'utf8');assert.ok(!/class="draft"|class="pending"|belum diterbitkan/i.test(content),'Halaman publik belum lengkap')
   tree.push({path:name,mode:'100644',type:'blob',content})
  }
  tree.push({path:'.nojekyll',mode:'100644',type:'blob',content:''},{path:'README.md',mode:'100644',type:'blob',content:'# NotaCopy — informasi publik\n\nHomepage, kebijakan privasi, dan berkas verifikasi Google. Repositori ini tidak memuat source aplikasi, database, kredensial, atau paket QA.\n'})
  const createdTree=await api('POST',repoPath+'/git/trees',{base_tree:parent.data.tree.sha,tree});assert.equal(createdTree.status,201,createdTree.data?.message)
  const commit=await api('POST',repoPath+'/git/commits',{message:'Publish NotaCopy information and privacy pages',tree:createdTree.data.sha,parents:[ref.data.object.sha]});assert.equal(commit.status,201)
  const updated=await api('PATCH',repoPath+'/git/refs/heads/'+branch,{sha:commit.data.sha,force:false});assert.equal(updated.status,200,updated.data?.message)
  state.commitSha=commit.data.sha;state.publishedFiles=tree.map(f=>f.path);save()
 }
 let pages=await api('GET',repoPath+'/pages')
 if(pages.status===404){pages=await api('POST',repoPath+'/pages',{build_type:'legacy',source:{branch,path:'/'}});assert.equal(pages.status,201,pages.data?.message)}else assert.equal(pages.status,200,pages.data?.message)
 state.pagesEnabled=true;state.url=pages.data.html_url;state.pagesStatus=pages.data.status;state.checkedAt=new Date().toISOString();state.status='PUBLISHING';save();console.log(JSON.stringify({repository:state.repository,url:state.url,status:state.status,commit:state.commitSha}))
}catch(e){state.status='BLOCKED';state.error=String(e);save();throw e}
