const crypto=require("crypto")
const jwt=require("jsonwebtoken")
const {readData,writeData}=require("../utils/fileStorage")
const idGen=require("../utils/idGenerator")

const USERS_FILE="data/users.json"

function badRequest(message){
const err=new Error(message)
err.status=400
return err
}

function unauthorized(message){
const err=new Error(message)
err.status=401
return err
}

function getJwtSecret(){
const secret=process.env.JWT_SECRET
if(!secret){
const err=new Error("server is missing JWT_SECRET")
err.status=500
throw err
}
return secret
}

function hashPassword(password,saltHex){
const salt=Buffer.from(saltHex,"hex")
return crypto.pbkdf2Sync(password,salt,120000,32,"sha256").toString("hex")
}

function createPasswordRecord(password){
const salt=crypto.randomBytes(16).toString("hex")
const hash=hashPassword(password,salt)
return `${salt}:${hash}`
}

function verifyPassword(password,record){
const parts=String(record||"").split(":")
if(parts.length!==2) return false
const [salt,storedHash]=parts
const candidate=hashPassword(password,salt)
return crypto.timingSafeEqual(Buffer.from(candidate,"hex"),Buffer.from(storedHash,"hex"))
}

function sanitizeUser(user){
return {
id:user.id,
name:user.name,
email:user.email
}
}

function signToken(user){
return jwt.sign(
{sub:user.id,email:user.email,name:user.name},
getJwtSecret(),
{expiresIn:"8h"}
)
}

exports.signup=function(payload){
if(!payload||typeof payload.name!=="string"||typeof payload.email!=="string"||typeof payload.password!=="string"){
throw badRequest("name, email and password are required")
}

const name=payload.name.trim()
const email=payload.email.trim().toLowerCase()
const password=payload.password

if(!name||!email||!password){
throw badRequest("name, email and password cannot be empty")
}

if(password.length<6){
throw badRequest("password must be at least 6 characters")
}

const users=readData(USERS_FILE)
const exists=users.find(u=>u.email===email)
if(exists){
throw badRequest("email already registered")
}

const user={
id:idGen(),
name,
email,
passwordHash:createPasswordRecord(password)
}

users.push(user)
writeData(USERS_FILE,users)

const token=signToken(user)

return {
user:sanitizeUser(user),
token
}
}

exports.login=function(payload){
if(!payload||typeof payload.email!=="string"||typeof payload.password!=="string"){
throw badRequest("email and password are required")
}

const email=payload.email.trim().toLowerCase()
const password=payload.password

if(!email||!password){
throw badRequest("email and password cannot be empty")
}

const users=readData(USERS_FILE)
const user=users.find(u=>u.email===email)
if(!user||!verifyPassword(password,user.passwordHash)){
throw unauthorized("invalid email or password")
}

const token=signToken(user)

return {
user:sanitizeUser(user),
token
}
}

exports.verifyToken=function(token){
try{
const decoded=jwt.verify(token,getJwtSecret())
return {
id:String(decoded.sub),
email:String(decoded.email||""),
name:String(decoded.name||"")
}
}catch(err){
throw unauthorized("invalid or expired token")
}
}
