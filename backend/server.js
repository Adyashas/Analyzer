const express = require('express');
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');
const { runAudit } = require('./accessibilityScanner');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const SECRET_KEY = 'dev_secret_key';

// --- MOCK DATABASE (Temporary Array) ---
// DATA IS LOST ON RESTART. You must Register again every time you restart.
const users = []; 

// --- MIDDLEWARE ---
app.use(express.json());
app.use(cookieParser());
app.use(cors());

// serve files from the frontend folder
app.use(express.static(path.join(__dirname, '../frontend')));

// --- AUTH ROUTES ---

// REGISTER
app.post('/api/register', async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({ error: 'Missing email or password' });
        }

        if (users.find(u => u.email === email)) {
            return res.status(400).json({ error: 'Email already exists' });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = { 
            id: Date.now(), 
            fullName, 
            email, 
            password: hashedPassword 
        };
        users.push(newUser);
        
        console.log('✅ New User Registered:', newUser.email);
        res.status(201).json({ message: 'User created' });

    } catch (err) {
        console.error("❌ Register Error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// LOGIN
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({ error: 'Missing credentials' });
        }

        const user = users.find(u => u.email === email);
        if (!user) return res.status(400).json({ error: 'User not found' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, name: user.fullName }, SECRET_KEY, { expiresIn: '1h' });
        res.cookie('auth_token', token, { httpOnly: true, maxAge: 3600000 });
        
        console.log('🔓 User Logged In:', user.email);
        res.json({ message: 'Success', user: { email: user.email, name: user.fullName } });

    } catch (err) {
        console.error("❌ Login Error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// --- REAL-TIME SOCKET LOGIC (The Real Scanner) ---
io.on('connection', (socket) => {
    console.log('⚡ Client connected');

    socket.on('start-scan', async (url) => {
        console.log('Received Scan Request for:', url);
        
        // 1. Send "Starting" Update
        socket.emit('scan-progress', { percent: 10, status: 'Fetching Website...' });

        // 2. Run the Real Audit
        try {
            // Fake progress to show activity while we wait
            let fakeProgress = 20;
            const timer = setInterval(() => {
                if(fakeProgress < 80) {
                    fakeProgress += 10;
                    socket.emit('scan-progress', { percent: fakeProgress, status: 'Analyzing Images...' });
                }
            }, 500);

            // RUN THE REAL SCANNER
            const results = await runAudit(url);
            
            clearInterval(timer); // Stop the fake timer

            if (results.error) {
                socket.emit('scan-progress', { percent: 0, status: 'Error: Invalid URL or Scan Failed' });
            } else {
                // 3. Send Final Results
                socket.emit('scan-progress', { 
                    percent: 100, 
                    status: 'Audit Complete!',
                    resultData: results 
                });
            }

        } catch (err) {
            console.error(err);
            socket.emit('scan-progress', { percent: 0, status: 'Server Error' });
        }
    });
});

// --- FALLBACK ROUTE ---
app.get(/(.*)/, (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// --- START SERVER ---
server.listen(3000, () => console.log('🚀 Server running in DEV MODE on http://localhost:3000'));