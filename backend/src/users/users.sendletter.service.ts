import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import nodemailer from "nodemailer";
import { InjectRepository } from "@nestjs/typeorm";
import { User, RecoveryPasswordCode, RegCode, TowStepCode, TowSteps } from "./users.entity.js";
import { Repository } from "typeorm";
import { findeamildto, codedto } from "./dto/users.find-email-for-recovery-dto.js";
import crypto from "node:crypto";
import bcrypt from 'bcrypt'
import { CODE_LIMIT_MS } from "./constants/users.const.js";


@Injectable()
export class SendemailService{
    constructor(@InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(RecoveryPasswordCode) private RecoveryRepository: Repository<RecoveryPasswordCode>, @InjectRepository(RegCode) private RegRepository: Repository<RegCode>,@InjectRepository(TowStepCode) private TowStepRepository: Repository<TowStepCode>,@InjectRepository(TowSteps) private TowStepsRepository: Repository<TowSteps>){}
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: 465,
        secure: true,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
    
    async TwoStepsSendEmail(body: findeamildto){
        const exist = await this.userRepository.findOneBy({email:body.email})
        const codetable = await this.TowStepsRepository.findOneBy({email: body.email})
        const now = () => Date.now()
        if(exist && codetable && (now() - codetable?.createTime.getTime()) <= CODE_LIMIT_MS ){
            const diffrens = now() - codetable.createTime.getTime()
            throw new ConflictException(`Повторите через ${Math.trunc((CODE_LIMIT_MS - diffrens) / 1000 / 60)}:${String(Math.trunc((CODE_LIMIT_MS - diffrens) / 1000 % 60)).padStart(2, "0")}`)
        }else if(exist && !codetable){
        const code = crypto.randomInt(0, 999999)
        const CodeHash = await bcrypt.hash(String(code), 10);
        const createTime = new Date()
        await this.TowStepsRepository.save({email: exist.email, code: CodeHash, createTime: createTime})
        await this.transporter.sendMail({
            from: process.env.SMTP_USER,
            to: body.email,
            text: `Код для входа в ${body.email} : ${code}, если это не вы то немедлено смените пароль!`,
            subject: "Вход в аккаунт"
        })
        }else if(exist && codetable && (now() - codetable?.createTime.getTime()) >= CODE_LIMIT_MS){
            await this.TowStepsRepository.delete({email: body.email})
            const code = crypto.randomInt(0, 999999)
            const CodeHash = await bcrypt.hash(String(code), 10);
            const createTime = new Date()
            await this.TowStepsRepository.save({email: exist.email, code: CodeHash, createTime: createTime})
            await this.transporter.sendMail({
                from: process.env.SMTP_USER,
                to: body.email,
                text: `Код для входа в ${body.email} : ${code}, если это не вы то немедлено смените пароль!`,
                subject: "Вход в аккаунт"
            })
        }else if(!exist) throw new ConflictException('пользователь не найден')
        }
        
        
        async CheckTwoStepsCode(body: codedto){
            const getcode = await this.TowStepsRepository.findOneBy({email: body.email})
            const user = await this.userRepository.findOneBy({email: body.email})
            const now = () => Date.now()
            if(getcode){
                const checkresult = await bcrypt.compare(body.code, getcode.code)
                if(user && (now() - getcode.createTime.getTime()) <= CODE_LIMIT_MS && await bcrypt.compare(body.code, getcode.code)) return { id: user.id, name: user.name, email: user.email, regdate: user.regdate }
                else if(user && (now() - getcode.createTime.getTime()) <= CODE_LIMIT_MS && !checkresult) throw new ConflictException('не верный код') 
                else if(user && (now() - getcode.createTime.getTime()) >= CODE_LIMIT_MS && await bcrypt.compare(body.code, getcode.code)) throw new ConflictException('код просрочен')
                else if((now() - getcode.createTime.getTime()) >= CODE_LIMIT_MS && await !bcrypt.compare(body.code, getcode.code)) throw new ConflictException('сессия истекла')
                else if(!user) throw new NotFoundException('пользователь не найден') 
            }else{
                throw new ConflictException('ошибка попробуйте позже')
            }
        }
    
    
    async SendEmailForTwoStep(body: findeamildto){
        const exist = await this.userRepository.findOneBy({email:body.email})
        const codetable = await this.TowStepRepository.findOneBy({email: body.email})
        const now = () => Date.now()
        if(exist && codetable && (now() - codetable?.createTime.getTime()) <= CODE_LIMIT_MS ){
            const diffrens = now() - codetable.createTime.getTime()
            throw new ConflictException(`повторите через ${Math.trunc((CODE_LIMIT_MS - diffrens) / 1000 / 60)}:${String(Math.trunc((CODE_LIMIT_MS - diffrens) / 1000 % 60)).padStart(2, "0")}`)
        }else if(exist && !codetable){
            const code = crypto.randomInt(0, 999999)
            const CodeHash = await bcrypt.hash(String(code), 10);
            const createTime = new Date()
            await this.transporter.sendMail({
                from: process.env.SMTP_USER,
                to: body.email,
                text: `Код для ${exist.auntication ? "выключение" : "включение"} от ${body.email} : ${code}`,
                subject: `${exist.auntication ? "Выключение двухэтапной аутентификации" : "Включение двухэтапной аутентификации"}`
            })
            await this.TowStepRepository.save({email: body.email, code: CodeHash, createTime: createTime})
        }else if(exist && codetable && (now() - codetable?.createTime.getTime()) >= CODE_LIMIT_MS){
            await this.TowStepRepository.delete({email: body.email})
            const code = crypto.randomInt(0, 999999)
            const CodeHash = await bcrypt.hash(String(code), 10);
            const createTime = new Date()
            await this.TowStepRepository.save({email: body.email, code: CodeHash, createTime: createTime})
            await this.transporter.sendMail({
                from: process.env.SMTP_USER,
                to: body.email,
                text: `Код для ${exist.auntication ? "выключение" : "включение"} от ${body.email} : ${code}`,
                subject: `${exist.auntication ? "Выключение двухэтапной аутентификации" : "Включение двухэтапной аутентификации"}`
            })
        }else if(!exist){
            throw new ConflictException('пользователь не найден')
        }
    }
    
    async CheckTwoCode(body: codedto){
        const getcode = await this.TowStepRepository.findOneBy({email: body.email})
        const now = () => Date.now()
        if(getcode){
            const checkresult = await bcrypt.compare(body.code, getcode.code)
            if((now() - getcode.createTime.getTime()) <= CODE_LIMIT_MS && await bcrypt.compare(body.code, getcode.code)) return
            else if((now() - getcode.createTime.getTime()) <= CODE_LIMIT_MS && !checkresult) throw new ConflictException('не верный код') 
            else if((now() - getcode.createTime.getTime()) >= CODE_LIMIT_MS) throw new ConflictException('код просрочен')
        }else{
            throw new ConflictException('ошибка попробуйте позже')
        }
    }

    async SendEmailForReg(body: findeamildto){
        const exist = await this.userRepository.findOneBy({email:body.email})
        const codetable = await this.RegRepository.findOneBy({email: body.email})
        const now = () => Date.now()
        if(!exist && codetable && (now() - codetable?.createTime.getTime()) <= CODE_LIMIT_MS ){
            const diffrens = now() - codetable.createTime.getTime()
            throw new ConflictException(`код уже отправлен и действителен еще ${Math.trunc((CODE_LIMIT_MS - diffrens) / 1000 / 60)}:${String(Math.trunc((CODE_LIMIT_MS - diffrens) / 1000 % 60)).padStart(2, "0")}`)
        }else if(!exist && !codetable){
            const code = crypto.randomInt(0, 999999)
            const CodeHash = await bcrypt.hash(String(code), 10);
            const createTime = new Date()
            await this.transporter.sendMail({
                from: process.env.SMTP_USER,
                to: body.email,
                text: `Код для подтверждения почты ${body.email} : ${code}`,
                subject: "Регестрация в Прозрацно"
            })
            await this.RegRepository.save({email: body.email, code: CodeHash, createTime: createTime})
        }else if(!exist && codetable && (now() - codetable?.createTime.getTime()) >= CODE_LIMIT_MS){
            await this.RegRepository.delete({email: body.email})
            const code = crypto.randomInt(0, 999999)
            const CodeHash = await bcrypt.hash(String(code), 10);
            const createTime = new Date()
            await this.RegRepository.save({email: body.email, code: CodeHash, createTime: createTime})
            await this.transporter.sendMail({
                from: process.env.SMTP_USER,
                to: body.email,
                text: `Код для подтверждения почты ${body.email} : ${code}`,
                subject: "Регестрация в Прозрацно"
            })
        }else if(exist){
            throw new ConflictException('Этот email уже используется')
        }
    }

    async CheckRegCode(body: codedto){
        const getcode = await this.RegRepository.findOneBy({email: body.email})
        const now = () => Date.now()
        if(getcode){
            const checkresult = await bcrypt.compare(body.code, getcode.code)
            if((now() - getcode.createTime.getTime()) <= CODE_LIMIT_MS && await bcrypt.compare(body.code, getcode.code)) return
            else if((now() - getcode.createTime.getTime()) <= CODE_LIMIT_MS && !checkresult) throw new ConflictException('не верный код') 
            else if((now() - getcode.createTime.getTime()) >= CODE_LIMIT_MS) throw new ConflictException('код просрочен')
        }else{
            throw new ConflictException('ошибка попробуйте позже')
        }
    }

    async SendEmail(body: findeamildto){
        const exist = await this.userRepository.findOneBy({email:body.email})
        const codetable = await this.RecoveryRepository.findOneBy({email: body.email})
        const now = () => Date.now()
        if(exist && codetable && (now() - codetable?.createTime.getTime()) <= CODE_LIMIT_MS ){
            const diffrens = now() - codetable.createTime.getTime()
            throw new ConflictException(`код уже отправлен и действителен еще ${Math.trunc((CODE_LIMIT_MS - diffrens) / 1000 / 60)}:${String(Math.trunc((CODE_LIMIT_MS - diffrens) / 1000 % 60)).padStart(2, "0")}`)
        }else if(exist && !codetable){
        const code = crypto.randomInt(0, 999999)
        const CodeHash = await bcrypt.hash(String(code), 10);
        const createTime = new Date()
        await this.RecoveryRepository.save({email: exist.email, code: CodeHash, createTime: createTime})
        await this.transporter.sendMail({
            from: process.env.SMTP_USER,
            to: body.email,
            text: `Код для востановления пароля от ${body.email} : ${code}`,
            subject: "Востановление пароля"
        })
        }else if(exist && codetable && (now() - codetable?.createTime.getTime()) >= CODE_LIMIT_MS){
            await this.RecoveryRepository.delete({email: body.email})
            const code = crypto.randomInt(0, 999999)
            const CodeHash = await bcrypt.hash(String(code), 10);
            const createTime = new Date()
            await this.RecoveryRepository.save({email: exist.email, code: CodeHash, createTime: createTime})
            await this.transporter.sendMail({
                from: process.env.SMTP_USER,
                to: body.email,
                text: `Код для востановления пароля от ${body.email} : ${code}`,
                subject: "Востановление пароля"
            })
        }
    }


    async checkcode(body: codedto){
        const getcode = await this.RecoveryRepository.findOneBy({email: body.email})
        const now = () => Date.now()
        const check = async () =>{
            if(!getcode) throw new ConflictException('ошибка попробуйте позже')
            else if(getcode && (now() - getcode.createTime.getTime()) <= CODE_LIMIT_MS) return await bcrypt.compare(body.code, getcode.code)
            else if(getcode && (now() - getcode.createTime.getTime()) >= CODE_LIMIT_MS) throw new ConflictException('код просрочен')
        }
        if(await check())
            return "success"
        else 
            return "не верный код"
        }

}

