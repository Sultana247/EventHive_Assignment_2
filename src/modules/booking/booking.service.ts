import type { Ibooking } from "./booking.interface";
import {pool} from "../../config/db";
const bookEventTicketsInDB = async(payload: Ibooking, bookingId: number)=>{

    const {event_id, tickets_booked}= payload;
    const id = bookingId;
    
    const eventCheck = await pool.query(`
        SELECT * FROM events WHERE id = $1
        `, [event_id]);

        const event = eventCheck.rows[0];
        if(eventCheck.rowCount === 0){
            throw new Error ("Event not found");
        }

        
        if(id === event.organizer_id){
            throw new Error("Organizer cannot book their own events");
        }

        const today = new Date();
        if(today > event.date){
            throw new Error ("Event already passed");
        }

        if(event.available_seats < tickets_booked){
            throw new Error("Insufficient seats available");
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
                available_seats = $1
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

export const bookingService = {
    bookEventTicketsInDB,
    getUserBookingsFromDB
}
