import type { Ibooking } from "./booking.interface";
import {pool} from "../../config/db";
import { AppError } from "../../utils/AppError";
const bookEventTicketsInDB = async(payload: Ibooking, bookingId: number)=>{

    const {event_id, tickets_booked}= payload;
    const id = bookingId;
    
    const eventCheck = await pool.query(`
        SELECT * FROM events WHERE id = $1
        `, [event_id]);

        const event = eventCheck.rows[0];
        if(eventCheck.rowCount === 0){
            throw new AppError ("Event not found", 404);
        }

        
        if(id === event.organizer_id){
            throw new AppError("Organizer cannot book their own events", 403);
        }

        const today = new Date();
        if(today > event.date){
            throw new AppError ("Bad Request: Event already passed", 400);
        }

        if(event.available_seats < tickets_booked){
            throw new AppError("Bad Request: Insufficient seats available", 400);
        }

        const total_price = event.price * tickets_booked;
        const available_seats = event.available_seats - tickets_booked;
        
        const result = await pool.query(`
            INSERT INTO bookings 
            (event_id, attendee_id, tickets_booked, total_price, status)
            VALUES ($1, $2, $3, $4, 'confirmed') RETURNING *
            `,[event_id, id, tickets_booked, total_price]
        );

       
            const updateEvent =await pool.query(`
                UPDATE events SET
                available_seats = $1,
                updated_at=NOW()
                WHERE id = $2 RETURNING *
                `,[available_seats, event_id]);

    

        

        return result;
}


const getUserBookingsFromDB = async(userId: number)=>{

    const result = await pool.query(`
        SELECT bookings.id,
        JSON_BUILD_OBJECT(
        'id', events.id,
        'title', events.title,
        'date', events.date,
        'location', events.location
        ) AS event,
        bookings.tickets_booked,
        bookings.total_price,
        bookings.status,
        bookings.created_at
        FROM bookings
        JOIN events ON bookings.event_id = events.id
        WHERE attendee_id=$1 
        ORDER BY bookings.created_at DESC
        `,[userId]);

        return result;
    
}


const cancelBookingInDB = async(id: number, userId: number)=>{

    const bookingCheck = await pool.query(`
        SELECT * FROM bookings WHERE
        id=$1
        `,[id]);

        if(bookingCheck.rowCount === 0){
            throw new AppError("Booking not found", 404);
        }

        const booking=bookingCheck.rows[0];

        if(booking.attendee_id !== userId){
            throw new AppError ("Forbidden: you don't have access", 403)
        }

        if(booking.status === "cancelled"){
            throw new AppError("Conflict: Booking already cancelled", 409);
        }

        if(booking.date < new Date()){
            throw new AppError("Bad Request: Event already passed", 400);
        }
        

        const result = await pool.query(`
            UPDATE bookings SET
            status='cancelled',
            updated_at=NOW()
            WHERE id=$1 RETURNING *
            `,[id]);


        const updateEvent = await pool.query(`
            UPDATE events SET
            available_seats=available_seats + $1,
            updated_at=NOW()
            WHERE id=$2 RETURNING available_seats
            `,[booking.tickets_booked, booking.event_id]);

            return result;

}

export const bookingService = {
    bookEventTicketsInDB,
    getUserBookingsFromDB,
    cancelBookingInDB
}
