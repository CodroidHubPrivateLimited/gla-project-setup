require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const profileRoutes = require("./routes/profileRoutes");

const app = express();
const server = http.createServer(app);

const connectDB = require("./Backend Configuration/Configuration Folders/DB Configuration/dbConfig");

const cors = require("cors");

// Existing Auth Routes
const RegistrationApi = require("./Backend Configuration/Routes/Registration & Login Route/Register/register");
const getUsers = require("./Backend Configuration/Routes/Get All User Route/getUser");
const deleteUsers = require("./Backend Configuration/Routes/User Data Deleted/userDataDelete");
const updatedUser = require("./Backend Configuration/Routes/User Updation Route/userUpdateRoute");
const LoginRoute = require("./Backend Configuration/Routes/Registration & Login Route/Login/loginRoute");

// Chat
const chatRoutes = require("./routes/chatRoutes");
const initializeChatSocket = require("./sockets/chatSocket");
app.use("/api", profileRoutes);

// =========================
// Middleware
// =========================

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Skill Exchange Server is Running 🚀");
});

const clientOrigin = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
    cors({
        origin: clientOrigin,
        credentials: true
    })
);

// =========================
// Database
// =========================

connectDB();

// =========================
// Existing Auth APIs
// =========================

app.use("/api", RegistrationApi);
app.use("/api", getUsers);
app.use("/api", deleteUsers);
app.use("/api", updatedUser);
app.use("/api", LoginRoute);

// =========================
// Chat APIs
// =========================

app.use("/api", chatRoutes);

// =========================
// Socket.io
// =========================

const io = new Server(server, {
    cors: {
        origin: clientOrigin,
        methods: ["GET", "POST"],
        credentials: true
    }
});

app.set("io", io);

// Initialize chat socket
initializeChatSocket(io);

// =========================
// Server
// =========================

const port = process.env.PORT || 4000;

server.listen(port, () => {
    console.log(`Your Server is running at port ${port}`);
});