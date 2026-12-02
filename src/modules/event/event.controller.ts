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
            statusCode: error.statusCode || 500,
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
            statusCode: error.statusCode || 500,
            success: false,
            message: error?.message,
            error: error
        })
    }
}


const getEventById : RequestHandler = async(req: Request, res: Response)=>{

    try{

        const {id} = req.params;

        if(Number(id) <= 0 || typeof(id) !== "number"){
            return sendResponse(res, {
                statusCode: 400,
                success: false,
                message: "Invalid ID"
            });
        }
        
        
        const result = await eventService.getEventByIDFromDB(Number(id));


        if(result.rowCount === 0){
            return sendResponse(res, {
                statusCode: 404,
                success: false,
                message: "Event not found"
            });
        }

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event retrieved successfully",
            data: result.rows[0]
        });

    }catch(error: any){
        sendResponse(res, {
            statusCode: error.statusCode || 500,
            success: false,
            message: error?.message,
            error: error
        })
    }
}


const updateEvent : RequestHandler = async(req: Request, res: Response)=>{

    try{

        const {id} = req.params;
        const payload = req.body;
        const organizer_id = req.user?.id;

        if(Number(id) <= 0){
            return sendResponse(res, {
                statusCode: 400,
                success: false,
                message: "Invalid ID"
            });
        }
        if(!payload || Object.keys(payload).length === 0){
            return sendResponse(res, {
                statusCode: 400,
                success: false,
                message: "Empty body is not allowed"
            });
        }
        
        
        const result = await eventService.updateEventInDB(Number(id), payload, organizer_id);


        if(result.rowCount === 0){
            return sendResponse(res, {
                statusCode: 404,
                success: false,
                message: "Event not found"
            });
        }

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event updated successfully",
            data: result.rows[0]
        });

    }catch(error: any){
        sendResponse(res, {
            statusCode: error.statusCode || 500,
            success: false,
            message: error?.message,
            error: error
        })
    }
}


const deleteEvent : RequestHandler = async(req: Request, res: Response)=>{

    try{

        const {id} = req.params;
        const organizer_id = req.user?.id;

        if(Number(id) <= 0){
            return sendResponse(res, {
                statusCode: 400,
                success: false,
                message: "Invalid ID"
            });
        }
       
        
        const result = await eventService.deleteEventFromDB(Number(id), organizer_id);


        if(result.rowCount === 0){
            return sendResponse(res, {
                statusCode: 404,
                success: false,
                message: "Event not found"
            });
        }
        

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event deleted successfully",
            data: null
        });

    }catch(error: any){
        sendResponse(res, {
            statusCode: error.statusCode || 500,
            success: false,
            message: error?.message,
            error: error
        })
    }
}

export const eventController = {
    createEvents,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent
}