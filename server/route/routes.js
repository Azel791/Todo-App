import express from "express";
const router = express.Router();

import { PrismaClient } from '../generated/prisma/index.js'
const prisma = new PrismaClient();

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const dateNowExample = new Date(Date.now());
// const todo = [
//     {id:1,task:"Work",date:dateNowExample}
// ];

router.route('/add')
    .all((req,res,next) => {
        console.log("/add middleware");
        next();
    })
    .post((req,res)=>{
        try {
            console.log(req.body.id);
            console.log(req.body.task);
            console.log(req.body.date);
            res.status(200).json({"message":"Added!"});
            // throw new Error("Adding task error.");
        } catch (error) {
            console.log(error);
        };
    });

router.route('/todos')
    .get(async (req,res)=>{
        const todos = await prisma.todo.findMany();
        return res.status(200).json(todos);
    })
    .post(async (req,res,next)=>{
        try {
            const dateNow = new Date(Date.now());

            if(!req.body.task || req.body.task == ""){
                throw new Error("Task is required");
            }
            
            const taskNametoArr = {...req.body.task};

            if(typeof(req.body.task) !== "string"){
                throw new Error("Task is text only.");
            }
            else if(taskNametoArr.length > 100){
                throw new Error("Task can only be less than 100 characters.");
            }

            // todo.push(
            //     {id:todo.length+1,
            //     task:req.body.task,
            //     date:dateNow,}
            // );

            const createTodo = await prisma.todo.create({
                data: {
                    title: req.body.task,
                    createdAt: dateNow
                },
            });

            
            res.status(200).json(createTodo);
            // throw new Error("There is an error occured."); 
        } catch (error) {
            // res.send({message:error.message})
            next(error);
        }
    })
    // .all((req,res,next,err)=>{
    //     console.error(err);
    //     res.status(500).json({ error: 'Server error' });
    // });

router.route('/todos/:id')
    .get(async (req,res)=>{
        try{
            // let findTodo = todo[req.params.id-1];
            // if(!findTodo){
            //     throw new Error("Todo not found");
            // }
            // let findTodoObj = {id:findTodo.id,task:findTodo.task,date:findTodo.date};
            const findTodoObj = await prisma.todo.findUnique({
                where: {
                    id: parseInt(req.params.id),
                },
            });

            if(findTodoObj === null){
                throw new Error("Todo not found");
            }

            res.status(200).json(findTodoObj);  
        }
        catch(error){
            res.status(404).json({message:error.message});
        }
    })
    .put(async (req,res)=>{
        try{
            // let findTodo = todo[req.params.id-1];
            // if(!findTodo){
            //     throw new Error("Todo not found");
            // }
            // else{
            //     findTodo.task = req.body.task;
            // }

            const updateTodo = await prisma.todo.update({
                where: {
                    id: parseInt(req.params.id),
                },
                data: {
                    title: req.body.task,
                },
            });

            // if(update){
            //     throw new Error("Todo not found");
            // }

            res.status(200).json(updateTodo);

        }
        catch(error){
            if(error.code === 'P2025'){
                res.status(404).json({message:"Todo not found"});

            }
            res.status(404).json({message:error.message});
        }

    })
    .delete(async (req,res)=>{
        try{
            // let findTodo = todo[req.params.id-1];
            // if(!findTodo){
            //     throw new Error("Todo not found");
            // }
            // else{
            //     todo.splice(req.params.id-1,1);
            // }

            await prisma.todo.delete({
                where:{
                    id: parseInt(req.params.id),
                },
            });

            res.status(200).json({message:"Delete Succesful!"});

            
        }
        catch(error){
            if(error.code === 'P2025'){
                res.status(404).json({message:"Todo not found"});

            }

            res.status(404).json({message:error.message});
        }
    });

router.route('/auth/register')
    .post(async (req,res,next)=>{
        try {
            
            const email = req.body.email;
            const pass = req.body.password;
            
            const hashPass = await bcrypt.hash(pass,10);
            const signedJwt = await jwt.sign({email:email,role:'user'},process.env.JWT_SECRET,{algorithm:'HS256',expiresIn:'15m'});
            
            await prisma.user.create({
                data: {
                  email: email,
                  passwordHash: hashPass  
                },
            });

            res.status(201).json({pass:signedJwt});
        } catch (error) {
            next(error);
        }

    });
router.route('/auth/login')
    .post(async (req,res,next)=>{
        try {
            const email = req.body.email;
            const pass = req.body.password;

            const hashedPass = await prisma.user.findUnique({
                select:{
                    passwordHash:true
                },
                where:{
                    email:email,
                },
            });

            const signedJwt = await jwt.sign({email:email,role:'user'},process.env.JWT_SECRET,{algorithm:'HS256',expiresIn:'15m'});
            

            const comparePass = await bcrypt.compare(pass,hashedPass.passwordHash)
                .then(()=>{
                    res.setHeader('Authorization', `Bearer ${signedJwt}`);
                    res.status(200).json({message:"Login successful."});
                })
                .catch(()=>{
                    res.status(401).json({message:"Invalid email or password."})
                });
            

            

            
        } catch (error) {
            next(error);
        }
    });
router.route('/logout').post((req, res) => {
    // Clears cookies, localStorage/sessionStorage, and browser cache for your site
    res.setHeader('Clear-Site-Data', '"cookies", "storage", "cache"');
    res.status(200).json({ message: 'Logged out' });
});

export default router;