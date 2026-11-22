import { IsDate, IsString, Matches } from "class-validator";

export class reqestforai{
    @IsString()
    qestion: string;
    @IsString()
    @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {message: 'invalid email'})
    email: string;
}

export class emailforsearch{
    @IsString()
    @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {message: 'invalid email'})
    email: string;
    
}