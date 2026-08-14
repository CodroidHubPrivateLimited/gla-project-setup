require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

// YOUR EXISTING DATABASE
const connectDB = require("YOUR_EXISTING_DB_PATH");

// YOUR EXISTING AUTH ROUTES
const RegistrationApi = require("YOUR_EXISTING_REGISTER_PATH");
const getUsers = require("YOUR_EXISTING_GET_USERS_PATH");
const deleteUsers = require("YOUR_EXISTING_DELETE_USERS_PATH");
const updatedRoute = require("YOUR_EXISTING_UPDATE_PATH");
const LoginRoute = require("YOUR_EXISTING_LOGIN_PATH");

// CHAT
const chatRoutes = require("./routes/chatRoutes");
const chatSocket = require("./sockets/chatSocket");

const corsOptions = {
    // keep your existing CORS configuration
};

app.use(cors(corsOptions));
app.use(express.json());

// Database
connectDB();

// YOUR EXISTING ROUTES
app.use(/* existing register route */);
app.use(/* existing users route */);
app.use(/* existing delete route */);
app.use(/* existing update route */);
app.use(/* existing login route */);

// CHAT ROUTES
app.use("/api/chat", chatRoutes);

// Socket.io
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true
    }
});

chatSocket(io);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});