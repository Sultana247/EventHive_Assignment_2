
export class AppError extends Error{
    constructor(message: string, public statusCode: number, public error?: any){
        super(message);
        
        this.statusCode = statusCode;
        
        this.error = error;

        

    }

}

export default AppError;
