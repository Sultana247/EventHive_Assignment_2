export interface Ibooking{
    id: number;
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    total_price: number;
    status: string;
    
}

export interface IbookingPerson{
    id: number;
    role: string;
}