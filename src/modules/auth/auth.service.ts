
import bcrypt from 'bcryptjs';
import { pool } from '../../config/db';
import type { Registrationpayload } from './auth.interface';
import sendResponse from '../../utils/sendResponse';
import jwt from "jsonwebtoken"
import config from '../../config/env';
import { AppError } from '../../utils/AppError';


const userRegistrationIntoDB = async(payload: Registrationpayload)=>{
    const {name, email, password, role}=payload;

    

    const hashPassword = await bcrypt.hash(password, 10);


    const result = await pool.query(`
        INSERT INTO users(name,email,password,role) VALUES
        ($1,$2,$3,COALESCE($4, 'attendee')) RETURNING *
        `,
    [name, email, hashPassword, role],);
    delete result.rows[0].password;
    
    return result;

}

const userLoginIntoDB = async(email: string, password: string)=>{
   
    const isUserExists = await pool.query(`
        SELECT * FROM users WHERE
        email=$1
        `,[email]);

        if(isUserExists.rowCount === 0 ){
            throw new AppError("Invalid email or password", 401)
        }

        const user = isUserExists.rows[0];
        const matchPassword = await bcrypt.compare(password, user.password);

        if(!user || !matchPassword){
            throw new AppError("Invalid email or password", 401)
        }

        

        const jwtPayload ={
            id: user.id,
            role: user.role
        }

        const token = jwt.sign(jwtPayload, config.jwt_secret as string, {
            expiresIn: "1d"
        });

        delete user.password;
        delete user.created_at;
        delete user.updated_at;
        return {token, user}

}

export const authService = {
    userRegistrationIntoDB,
    userLoginIntoDB
}