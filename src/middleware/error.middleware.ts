import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

const globalErrorHandler = (error: any, req: Request, res: Response, next: NextFunction)=>{

    let statusCode = error.statusCode;
    let message = error.message || "Internal Server Error";
    let err= error;
    

    if(error instanceof AppError){
        statusCode = error.statusCode;
        message = error.message;
        err = err.error;
    }

    res.status(statusCode).send({
        success: false,
        message,
        error: err
    });
 
}

export default globalErrorHandler;