const User = require("../Backend Configuration/Models/UserSchema/user");


const getMyProfile = async (req,res)=>{
    try {

        const user = await User.findById(req.user.id)
        .select("-password -refreshToken");


        if(!user){
            return res.status(404).json({
                message:"User not found"
            });
        }


        res.json({
            profile:user
        });


    } catch(error){

        res.status(500).json({
            message:"Unable to fetch profile",
            error:error.message
        });

    }
};



const updateProfile = async(req,res)=>{

    try{

        const allowedFields=[
            "bio",
            "skillsToTeach",
            "skillsToLearn",
            "availability",
            "hourlyRate",
            "avatarUrl"
        ];


        const updates={};


        allowedFields.forEach(field=>{

            if(req.body[field] !== undefined){
                updates[field]=req.body[field];
            }

        });


        const user = await User.findByIdAndUpdate(
            req.user.id,
            updates,
            {
                new:true
            }
        )
        .select("-password -refreshToken");


        res.json({
            message:"Profile updated successfully",
            profile:user
        });


    }catch(error){

        res.status(500).json({
            message:"Profile update failed",
            error:error.message
        });

    }

};



const getUserProfile = async(req,res)=>{

    try{

        const user = await User.findById(req.params.id)
        .select("-password -refreshToken");


        if(!user){
            return res.status(404).json({
                message:"User not found"
            });
        }


        res.json({
            profile:user
        });


    }catch(error){

        res.status(500).json({
            message:"Unable to fetch profile"
        });

    }

};



module.exports={
    getMyProfile,
    updateProfile,
    getUserProfile
};