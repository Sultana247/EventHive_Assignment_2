import type { Request, Response, RequestHandler } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";


const bookEventTickets: RequestHandler = async(req: Request, res: Response)=>{

     try{

        const payload = req.body;

        const id= req.user?.id ;
        const role= req.user?.role;
        const bookingInfo = {id, role}

        const result = await bookingService.bookEventTicketsInDB(payload, bookingInfo);


        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Tickets booked successfully",
            data: result.rows[0]
        });

     }catch(error){
        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: "Failed to book event tickets",
            error: error
            
        });
     }
}

export const bookingController = {
    bookEventTickets
}