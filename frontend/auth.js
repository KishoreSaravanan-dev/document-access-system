const statusEl=document.getElementById("status")

function setStatus(message,isError=false){
if(!statusEl) return
statusEl.textContent=message
statusEl.style.color=isError?"#9d2a2a":"#26493f"
}

function saveSession(payload){
localStorage.setItem("das_token",payload.token)
localStorage.setItem("das_user",JSON.stringify(payload.user))
}

async function callAuth(path,body){
const res=await fetch(path,{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify(body)
})

const data=await res.json().catch(()=>({error:"request failed"}))
if(!res.ok) throw new Error(data.error||"request failed")
return data
}

async function handleLogin(){
const email=document.getElementById("email").value.trim()
const password=document.getElementById("password").value

if(!email||!password){
setStatus("Email and password are required.",true)
return
}

setStatus("Logging in...")

try{
const data=await callAuth("/api/auth/login",{email,password})
saveSession(data)
window.location.href="/"
}catch(err){
setStatus(err.message||"Login failed",true)
}
}

async function handleSignup(){
const name=document.getElementById("name").value.trim()
const email=document.getElementById("email").value.trim()
const password=document.getElementById("password").value

if(!name||!email||!password){
setStatus("Name, email and password are required.",true)
return
}

setStatus("Creating account...")

try{
const data=await callAuth("/api/auth/signup",{name,email,password})
saveSession(data)
window.location.href="/"
}catch(err){
setStatus(err.message||"Sign up failed",true)
}
}

const loginBtn=document.getElementById("loginBtn")
if(loginBtn) loginBtn.addEventListener("click",handleLogin)

const signupBtn=document.getElementById("signupBtn")
if(signupBtn) signupBtn.addEventListener("click",handleSignup)
