import type { Request, Response, RequestHandler } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";


const bookEventTickets: RequestHandler = async(req: Request, res: Response)=>{

     try{

        const payload = req.body;

        const bookingId= req.user?.id ;
      

        const result = await bookingService.bookEventTicketsInDB(payload, bookingId);


        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Tickets booked successfully",
            data: result.rows[0]
        });

     }catch(error:any){
        sendResponse(res, {
            statusCode: error.statusCode || 500,
            success: false,
            message: error?.message || "Internal server error",
            error: error
            
        });
     }
}


const getUserBookings: RequestHandler = async(req: Request, res: Response)=>{

     try{

        const userId= req.user?.id ;
      

        const result = await bookingService.getUserBookingsFromDB(userId);


        

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Bookings retrieved successfully",
            data: result.rows 
        });

     }catch(error:any){
        sendResponse(res, {
            statusCode: error.statusCode || 500,
            success: false,
            message: error?.message || "Internal server error",
            error: error
            
        });
     }
}


const cancelBooking: RequestHandler = async(req: Request, res: Response)=>{

     try{

        const {id} = req.params;

        const userId= req.user?.id ;

        const result = await bookingService.cancelBookingInDB(Number(id), userId);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Booking cancelled successfully",
            data: result.rows[0]
        });

     }catch(error:any){
        sendResponse(res, {
            statusCode: error.statusCode || 500,
            success: false,
            message: error?.message || "Internal server error",
            error: error
            
        });
     }
}

export const bookingController = {
    bookEventTickets,
    getUserBookings,
    cancelBooking
}