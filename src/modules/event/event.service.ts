import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { IEvent } from "./event.interface";
import Request from 'express';

const createEventIntoDB = async(payload: IEvent, organizer_id: number)=>{
    const {title, description, category, date, location, total_seats, available_seats, price}=payload;
    const result = await pool.query(`
        INSERT INTO events(title, description, category, date, location, total_seats, available_seats, price, organizer_id) VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
        `,[title, description, category, date, location, total_seats, total_seats, price, organizer_id]);

        return result;

}


const getAllEventsFromDB = async(search?: string)=>{

    
    let query = `SELECT * FROM events`;
    const searchedValues : string[] = [];

    if(search){
        query += 
        ` WHERE
        title ILIKE $1
        OR description ILIKE $1`;
        
        searchedValues.push(`%${search}%`)
    }
    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, searchedValues)


        

        return result;
}


const getEventByIDFromDB = async(id: number)=>{
    const result = await pool.query(`
        SELECT events.id,
        events.title,
        events.description,
        events.category,
        events.date,
        events.location,
        events.total_seats,
        events.available_seats,
        events.price,
        events.organizer_id,
        JSON_BUILD_OBJECT(
        'id', users.id,
        'name', users.name,
        'email', users.email
        ) AS organizer,
         events.created_at,
         events.updated_at
         FROM events
        JOIN users ON events.organizer_id = users.id
        WHERE events.id=$1
        `,[id]);

        return result;
}


const updateEventInDB = async(id: number, payload: IEvent, organizer_id: number)=>{


    const {title, description, category, date, location, total_seats, available_seats, price}= payload;

    let availableSeats :number | null = null;



    const organizerCheck = await pool.query(
        `
        SELECT organizer_id FROM events WHERE id=$1
        `
    ,[id]);
    
    if(organizerCheck.rowCount === 0){
        throw new AppError("Event not Found", 404);
    }

    if(organizerCheck.rows[0].organizer_id !== organizer_id){
        throw new AppError("Forbiden: You can not access", 403);
    }


    if(total_seats !== undefined){
        const soldSeats = await pool.query(`
        SELECT COALESCE(SUM(tickets_booked), 0) AS sold FROM bookings
        WHERE event_id=$1
        AND status='confirmed'
        `,[id]);

        const ticketSold=Number(soldSeats.rows[0]?.sold);
        
        if(total_seats < ticketSold){
            throw new AppError("Total seats below tickets sold", 400);
        }

         availableSeats = total_seats - ticketSold;

    }else{
        availableSeats = available_seats ?? null;
    }

    
        
    const result = await pool.query(`
        UPDATE events SET
        title=COALESCE($1, title),
        description=COALESCE($2, description),
        category=COALESCE($3, category),
        date=COALESCE($4, date),
        location=COALESCE($5, location),
        total_seats=COALESCE($6, total_seats),
        available_seats=COALESCE($7, available_seats),
        price=COALESCE($8, price),
        

        updated_at=NOW()
        WHERE id=$9 RETURNING *

        `,[title ?? null, description ?? null, category ?? null, date ?? null, location ?? null, total_seats ?? null, availableSeats ?? null,  price ?? null, id]);

        
        

        return result;

}


const deleteEventFromDB = async(id: number, organizer_id: number)=>{


    const organizerCheck = await pool.query(
        `
        SELECT organizer_id FROM events WHERE id=$1
        `
    ,[id]);

    if(organizerCheck.rowCount === 0){
        throw new AppError("Event not found", 404)
    }
    

    if(organizerCheck.rows[0].organizer_id !== organizer_id){
        throw new AppError("Forbidden: You don't have access", 403);
    }


    const bookingCheck = await pool.query(`
        SELECT * FROM bookings
        WHERE EXISTS (
        SELECT events.id FROM events
        WHERE bookings.event_id=$1 
        AND bookings.status='confirmed'
        )
        `,[id]);

        if(bookingCheck.rowCount !== 0){
            throw new AppError("Event has confirmed bookings", 400)
        }



    const result = await pool.query(`
        DELETE FROM events WHERE id=$1
        `,[id]);


        return result;

}

export const eventService ={
    createEventIntoDB,
    getAllEventsFromDB,
    getEventByIDFromDB,
    updateEventInDB,
    deleteEventFromDB

}