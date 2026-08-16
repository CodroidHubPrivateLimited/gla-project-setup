const express=require("express");

const verifyToken=require("../Backend Configuration/Configuration Folders/Middleware Configuration/authMiddleware");

const {
    getMyProfile,
    updateProfile,
    getUserProfile
}=require("../controllers/profileController");


const router=express.Router();



router.get(
    "/profile/me",
    verifyToken,
    getMyProfile
);


router.put(
    "/profile/update",
    verifyToken,
    updateProfile
);


router.get(
    "/profile/:id",
    verifyToken,
    getUserProfile
);



module.exports=router;