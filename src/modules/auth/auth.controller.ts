import type { Request, Response, RequestHandler, NextFunction} from "express"
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.service";
import { data } from 'react-router';
import { AppError } from "../../utils/AppError";
import type { ServerResponse } from "http";
import { USER_ROLE } from "../../types";


const userRegistration : RequestHandler =  async(req: Request, res: Response)=>{
    try{

        
        if(!req.body.name || !req.body.email || !req.body.password){
        return sendResponse(res, {
                statusCode: 400,
                success: false,
                message: "Validation failure"
                
            });
        
    }
    
    if(req.body.role !== USER_ROLE.attendee && req.body.role !== USER_ROLE.organizer && req.body.role !== undefined){
        return sendResponse(res, {
            statusCode: 400,
            success: false,
            message: "Role is not valid",


        });
    }

        const result = await authService.userRegistrationIntoDB(req.body);
        
        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "User registered successfully",
            data: result.rows[0]
        });
        
        
    }catch(error : any){
        if(error.code === "23505"){
        sendResponse(res, {
                statusCode: 409,
                success: false,
                message: "Email Already Registered",
                
            });

        
        }
        else{
            sendResponse(res, {
                statusCode: error.statusCode || 500,
                success: false,
                message: error?.message,
                error: error
                
            });
        }
        
    }
    
}


const userLogin : RequestHandler =  async(req: Request, res: Response)=>{
    try{

        const {email, password}= req.body;

        if(!email || !password){
            sendResponse(res, {
                statusCode: 400,
                success: false,
                message: "Validation failure",
                
            });
        }

        const {token, user} = await authService.userLoginIntoDB(email, password)

        
        
        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Login successful",
            data: {
                token,
                user
            }
        });
        
        
    }catch(error : any){
            sendResponse(res, {
            statusCode: error.statusCode || 500,
            success: false,
            message: error?.message,
            error: error
        });
        
    }
}




export const authController ={
    userRegistration,
    userLogin
}