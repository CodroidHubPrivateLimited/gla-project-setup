const express= require("express")
const http = require("http")
const { Server } = require("socket.io")
const app= express()
const server = http.createServer(app)
const connectDB= require("./Backend Configuration/Configuration Folders/DB Configuration/dbCofig")
const cors=require("cors")
const RegistrationApi= require("./Backend Configuration/Routes/Registration & Login Route/Register/register")
const getUsers= require("./Backend Configuration/Routes/Get All User Route/getUser")
const deleteUsers= require("./Backend Configuration/Routes/User Data Deleted/userDataDelete")
const updatedUser= require("./Backend Configuration/Routes/User Updation Route/userUpdateRoute")
const LoginRoute= require("./Backend Configuration/Routes/Registration & Login Route/Login/loginRoute")
const chatRoutes = require("./routes/chatRoutes")
const initializeChatSocket = require("./sockets/chatSocket")



app.use(express.json())
const clientOrigin = process.env.CLIENT_URL || "http://localhost:5173"
app.use(cors({ origin: clientOrigin }))

const io = new Server(server, {
    cors: { origin: clientOrigin, methods: ["GET", "POST"] },
})
app.set("io", io)
initializeChatSocket(io)

connectDB()



app.use("/api", RegistrationApi)
app.use("/api", getUsers)
app.use("/api", deleteUsers)
app.use("/api", updatedUser)
app.use("/api",LoginRoute)
app.use("/api", chatRoutes)




const port = process.env.PORT || 4000
server.listen(port,()=>{
    console.log(`Your Server is running at port ${port}`)
})



// HTML 
// CSS
// JS
// React 
// NodeJS
