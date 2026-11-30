const titleInput=document.getElementById("title")
const secretInput=document.getElementById("secret")
const createBtn=document.getElementById("createBtn")
const refreshBtn=document.getElementById("refreshBtn")
const logoutBtn=document.getElementById("logoutBtn")
const sessionUser=document.getElementById("sessionUser")
const statusEl=document.getElementById("status")
const countEl=document.getElementById("count")
const listEl=document.getElementById("list")

function getToken(){
return localStorage.getItem("das_token")||""
}

function getUser(){
const raw=localStorage.getItem("das_user")
if(!raw) return null

try{
return JSON.parse(raw)
}catch(err){
return null
}
}

function clearSession(){
localStorage.removeItem("das_token")
localStorage.removeItem("das_user")
window.location.href="/login.html"
}

function setStatus(message,isError=false){
statusEl.textContent=message
statusEl.style.color=isError?"#9d2a2a":"#26493f"
}

async function api(path,options={}){
const token=getToken()
const headers={...(options.headers||{})}
headers.Authorization=`Bearer ${token}`

const res=await fetch(path,{...options,headers})
const body=await res.json().catch(()=>({error:"request failed"}))

if(res.status===401){
clearSession()
throw new Error("session expired")
}

if(!res.ok){
throw new Error(body.error||"request failed")
}

return body
}

async function validateSession(){
const token=getToken()
if(!token){
clearSession()
return false
}

try{
const data=await api("/api/auth/me")
localStorage.setItem("das_user",JSON.stringify(data.user))
const name=data.user.name||data.user.email||"Signed in"
sessionUser.textContent=`Signed in: ${name}`
return true
}catch(err){
clearSession()
return false
}
}

function renderEmpty(){
const empty=document.createElement("div")
empty.className="empty"
empty.textContent="No documents yet for this user."
listEl.appendChild(empty)
}

async function create(){
const title=titleInput.value
const secret=secretInput.value

if(!title.trim()||!secret.trim()){
setStatus("Title and secret are required.",true)
return
}

createBtn.disabled=true
setStatus("Creating document...")

try{
await api("/api/create",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({title,secret})
})

titleInput.value=""
secretInput.value=""
setStatus("Document created successfully.")
await load()
}catch(err){
setStatus(err.message||"Create failed.",true)
}finally{
createBtn.disabled=false
}
}

async function removeDocument(id){
setStatus("Deleting document...")

await api(`/api/${encodeURIComponent(id)}`,{
method:"DELETE",
headers:{}
})

setStatus("Document deleted.")
}

async function load(){
listEl.textContent=""

try{
const data=await api("/api/list")
countEl.textContent=`${data.length} item${data.length===1?"":"s"}`

if(!data.length){
renderEmpty()
return
}

data.forEach(d=>{
const row=document.createElement("article")
row.className="item"

const textWrap=document.createElement("div")
const label=document.createElement("p")
label.className="item-title"
label.textContent=d.title

const meta=document.createElement("p")
meta.className="item-meta"
meta.textContent=`ID: ${d.id}`

textWrap.appendChild(label)
textWrap.appendChild(meta)

const button=document.createElement("button")
button.className="danger"
button.textContent="Delete"
button.onclick=async()=>{
button.disabled=true
try{
await removeDocument(d.id)
await load()
}catch(err){
setStatus(err.message||"Delete failed.",true)
button.disabled=false
}
}

row.appendChild(textWrap)
row.appendChild(button)
listEl.appendChild(row)
})
}catch(err){
countEl.textContent="0 items"
setStatus(err.message||"Load failed.",true)
renderEmpty()
}
}

createBtn.addEventListener("click",create)
refreshBtn.addEventListener("click",load)
logoutBtn.addEventListener("click",clearSession)

const knownUser=getUser()
if(knownUser){
sessionUser.textContent=`Signed in: ${knownUser.name||knownUser.email||"User"}`
}

validateSession().then(ok=>{
if(ok) load()
})