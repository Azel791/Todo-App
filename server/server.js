import express from 'express';
const app = express();
import 'dotenv/config';
import cors from 'cors';

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import './route/routes.js';
import router from './route/routes.js';

app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET','POST','PUT','DELETE'],
}));
app.use(express.json());




app.get('/', (req, res) => {
    res.send('Server Connection Successful!');
});

app.use((req, res, next) => {
    if (req.path === '/auth/login') {
        return next();
    }

    const authHead = req.headers['authorization'];
    // console.log(authHead);
    const token = authHead && authHead.split(' ')[1];
    // console.log(token);

    // if (!token) {
    //     return res.status(401).json({ message: 'Access denied. No token provided.' });
    // }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            console.log(`The Error: ${err}`);
            return res.status(403).json({ message: 'Invalid token.' });
        }
        req.user = user;
        next();
    });
    
});
app.use(router);

app.use((err, req, res, next) => {
    console.error(err); 
    res.status(500).json({ error: 'Server error' }); 
});

app.listen(3000, () => {
  console.log(`Server is running on port http://localhost:${process.env.PORT}`);
});