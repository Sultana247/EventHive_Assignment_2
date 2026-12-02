import type { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/sendResponse";
import jwt, { type JwtPayload } from "jsonwebtoken"
import config from "../config/env";
import { pool } from "../config/db";
import type { Role } from "../types";
const auth = (...roles: Role[])=>{
    return async(req: Request, res: Response, next: NextFunction)=>{

   try{
     const token = req.headers.authorization;

    if(!token){
        return sendResponse(res,{
            statusCode: 401,
            success: false,
            message: "Missing or Invalid token"
        });
    }

    const decode = jwt.verify(
    token as string,
    config.jwt_secret as string,
) as JwtPayload;
     

    const user = await pool.query(`
        SELECT * FROM users WHERE id=$1
        `,[decode.id]);



        if(!user){
            return sendResponse(res, {
                statusCode: 404,
                success: false,
                message: "User not found"
            });
        }



        // check user.role = "organizer"
        if(roles.length && !roles.includes(user.rows[0].role)){
            return sendResponse(res, {
                statusCode: 403,
                success: false,
                message: "Forbidden: You don't have access"
            })
        }

        req.user = decode;
        




    next();
   }catch(error: any){
        sendResponse(res, {
            statusCode: 401,
            success: false,
            message: "Token Validation Failure"
        });
   }
}
}

export default auth;