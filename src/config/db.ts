import { Pool } from 'pg';

export const pool = new Pool({
    connectionString: "postgresql://neondb_owner:npg_p5YvhD0sPrAb@ep-flat-cake-bidgouah-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
});

export const initDB = async()=>{
    try{
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(25) DEFAULT 'attendee',

            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
                        )
            `);


           await pool.query(`
            CREATE TABLE IF NOT EXISTS events(
                id SERIAL PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                category VARCHAR(25) NOT NULL,
                date DATE NOT NULL,
                location TEXT NOT NULL,
                total_seats INT NOT NULL CHECK (total_seats > 0),
                available_seats INT NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats),
                price NUMERIC(100, 2) NOT NULL ,
                organizer_id INT REFERENCES users(id),

                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()

                )
                `);

            
            await pool.query(`
                CREATE TABLE IF NOT EXISTS bookings(
                id SERIAL PRIMARY KEY,
                event_id INT NOT NULL UNIQUE REFERENCES events(id) ON DELETE CASCADE,
                attendee_id INT NOT NULL UNIQUE REFERENCES users(id),
                tickets_booked INT NOT NULL CHECK(tickets_booked > 0),
                total_price NUMERIC(100, 2) NOT NULL,
                status VARCHAR(20) NOT NULL DEFAULT 'confirmed',


                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
                )
                `);

            console.log("DATABASE CONNECTED!!!");
    }catch(error){
        console.log(error);
    }
}