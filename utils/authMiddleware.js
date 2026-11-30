const authService=require("../services/authService")

module.exports=function(req,res,next){
const authHeader=String(req.headers.authorization||"")
if(!authHeader.startsWith("Bearer ")){
return res.status(401).json({error:"missing bearer token"})
}

const token=authHeader.slice(7).trim()
if(!token){
return res.status(401).json({error:"missing bearer token"})
}

try{
req.user=authService.verifyToken(token)
next()
}catch(err){
res.status(err.status||401).json({error:err.message||"unauthorized"})
}
}
