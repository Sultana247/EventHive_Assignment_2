import { pool } from "../../config/db";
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

export const eventService ={
    createEventIntoDB,
    getAllEventsFromDB,
    getEventByIDFromDB

}