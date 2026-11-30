import type { Request, Response, RequestHandler} from 'express';
import sendResponse from '../../utils/sendResponse';
import { eventService } from './event.service';

const createEvents : RequestHandler = async(req: Request, res: Response)=>{

    try{
        const organizer_id = req.user?.id;
        
        const result = await eventService.createEventIntoDB(req.body, organizer_id);

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Event created successfully",
            data: result.rows[0]
        });

    }catch(error: any){
        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: error?.message,
            error: error
        })
    }
}


const getAllEvents : RequestHandler = async(req: Request, res: Response)=>{

    try{

        const search = req.query.search as string | undefined;
        
        
        const result = await eventService.getAllEventsFromDB(search);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Events retrieved successfully",
            data: result.rows
        });

    }catch(error: any){
        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: error?.message,
            error: error
        })
    }
}


const getEventById : RequestHandler = async(req: Request, res: Response)=>{

    try{

        const {id} = req.params;
        
        
        const result = await eventService.(Number(id));

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Events retrieved successfully",
            data: result.rows
        });

    }catch(error: any){
        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: error?.message,
            error: error
        })
    }
}

export const eventController = {
    createEvents,
    getAllEvents,
    getEventById
}