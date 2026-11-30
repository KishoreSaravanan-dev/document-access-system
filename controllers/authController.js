const authService=require("../services/authService")

function handleError(res,err){
res.status(err.status||500).json({error:err.message||"internal server error"})
}

exports.signup=(req,res)=>{
try{
const result=authService.signup(req.body)
res.status(201).json(result)
}catch(err){
handleError(res,err)
}
}

exports.login=(req,res)=>{
try{
const result=authService.login(req.body)
res.json(result)
}catch(err){
handleError(res,err)
}
}

exports.me=(req,res)=>{
res.json({
user:req.user
})
}
