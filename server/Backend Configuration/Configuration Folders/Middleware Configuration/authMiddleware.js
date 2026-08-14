const { verifyAuthToken } = require("../../../config/auth")

const verifyToken=(req,res,next)=>{
 const authHeader=req.headers.authorization;
 if(!authHeader || !authHeader.startsWith("Bearer ")){
    return res.status(401).json({
        message:"Token is missing or invalid"
    })
 }
 

//  Berer token
const token= authHeader.split(" ")[1];



try {
    const decode= verifyAuthToken(token)

    req.user= decode
    return next()
    
} catch (error) {
    return res.status(401).json({ message: "Token is invalid or expired" })
}


}
module.exports=verifyToken
