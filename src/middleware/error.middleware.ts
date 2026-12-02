import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

const globalErrorHandler = (error: any, req: Request, res: Response, next: NextFunction)=>{

    let statusCode :number = error.statusCode || 500;
    let message : string = error.message || "Internal Server Error";
    let err=undefined;
    

    if(error instanceof AppError){
        statusCode = error.statusCode;
        message = error.message;
        err = error.error;
    }

    res.status(statusCode).send({
        success: false,
        message,
        error: err
    });
 
}

export default globalErrorHandler;