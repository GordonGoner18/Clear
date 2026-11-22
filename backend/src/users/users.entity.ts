import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity('users')
export class User{
    @PrimaryGeneratedColumn()
    id: number;
    @Column({default: ''})
    name: string;
    @Column({default: ''})
    password: string;
    @Column({unique: true})
    email: string;
    @Column()
    accept: boolean;
    @Column({nullable: true})
    regdate: Date;
}

@Entity('RecoveryPasswordCode')
export class RecoveryPasswordCode{
    @PrimaryGeneratedColumn()
    id: number;
    @Column()
    code: string;
    @Column({unique: true})
    email: string;
    @Column({default: new Date(0)})
    createTime: Date;
}

@Entity('RegRepository')
export class RegCode{
    @PrimaryGeneratedColumn()
    id: number;
    @Column()
    code: string;
    @Column({unique: true})
    email: string;
    @Column({default: new Date(0)})
    createTime: Date;
}

@Entity('SessionCookie')
export class SessionCookie{
    @PrimaryGeneratedColumn()
    id: number;
    @Column({unique: true})
    token: string;
    @Column()
    userId: number;
    @Column()
    expiresAt: Date;
}

@Entity('Ai')
export class Ai{
    @PrimaryGeneratedColumn()
    id: number;
    @Column({default: new Date(0)})
    reqestdate: Date;
    @Column({default: ''})
    reqesttext: string;
    @Column({default: ''})
    responsetext: string;
    @Column()
    userId: number;
}