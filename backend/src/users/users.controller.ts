import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Patch, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { createdto, deldto } from './dto/users.dto.js';
import { logindto } from './dto/users.logindto.js';
import { SendemailService } from './users.sendletter.service.js';
import { codedto, findeamildto } from './dto/users.find-email-for-recovery-dto.js';
import { checkpassword, setnewname, setnewpasswordto } from './dto/users.setnewpasswordto.js';
import { AuthGuard } from './users.auth.guard.js';
import { SessionServce } from './users.session.service.js';
import type { Response, Request } from 'express';
import { SESSION_COOKIE_NAME, SESSION_LIMIT_MS } from './constants/users.const.js';
import 'express'
import { reqestforai } from './dto/users.ai.dto.js';
import { AiServise } from './users.ai.service.js';

declare global {
    namespace Express {
        interface Request {
            userId?: number;
        }
    }
}

@Controller('users')
export class UsersController {
    constructor(private readonly UsersService: UsersService, private readonly SendEmailSerive: SendemailService, private readonly SessionServise: SessionServce, private readonly AiService: AiServise){}
    @Post('reg')
    CreateUser(@Body() body: createdto){
        return this.UsersService.CreateUser(body);
    }

    
    @Post('login')
    @HttpCode(200)
    async Login(@Body() body: logindto, @Res({ passthrough: true }) res: Response){
        const user = await this.UsersService.findUser(body)
        const token = await this.SessionServise.CreateSession(user.id)
        res.cookie(SESSION_COOKIE_NAME, token, {
            httpOnly: true,
            sameSite: 'lax',
            expires: new Date(Date.now() + SESSION_LIMIT_MS)
        })
        return user
    }

    @Post('Recovery-Password')
    async SendEmail(@Body() body: findeamildto){
        await this.SendEmailSerive.SendEmail(body)
        return "Код отправлен"
    }
    

    @Post('Recovery-Password-code')
    @HttpCode(200)
    async CheckCode(@Body() body: codedto){
        return await this.SendEmailSerive.checkcode(body)
    }

    @Patch('new-password')
    async SetNewPassword(@Body() body: setnewpasswordto){
        return await this.UsersService.SetNewPassword(body)
    }

    @Post('auntification')
    @UseGuards(AuthGuard)
    async GetPersonalAccount(@Req() req: Request){
        const UserId = req.userId
        if(!UserId) throw new UnauthorizedException();
        const user = await this.UsersService.findUserById(UserId)
        if(!user) throw new NotFoundException('Пользователь не найден')
        return {name: user.name, email: user.email, regdate: user.regdate}
    }

    @Post('logout')
    @UseGuards(AuthGuard)
    async RemoveSession(@Req() req: Request, @Res({ passthrough: true }) res: Response){
        await this.SessionServise.removeSession(req.cookies[SESSION_COOKIE_NAME])
        res.cookie(SESSION_COOKIE_NAME, '',{
            httpOnly: true,
            sameSite: 'lax',
            expires: new Date(0)
        })
        return true 
    }

    @Delete('delete-acount')
    @UseGuards(AuthGuard)
    async RemoveAccount(@Req() req: Request, @Res({passthrough: true}) res: Response, @Body() body: deldto){
        const userSession = await this.SessionServise.findUserId(req.cookies[SESSION_COOKIE_NAME])
        if(userSession){
            await this.UsersService.DeleteUser(body)
            await this.SessionServise.removeAllSessions(userSession)
        }
        return true
    }

    @Post('check-password')
    async checkPassword(@Body() body: checkpassword){
        await this.UsersService.CheckPassword(body)
    }

    @Patch('set-new-name')
    async SetNewName(@Body() body: setnewname){
        await this.UsersService.SetNewName(body)
    }

    @Post('aiqestion')
    async AskAi(@Body() body: reqestforai){
        const ReqestForAi = await this.AiService.ConectToAI(body)
        return ReqestForAi
    }

    @Get('gethistory')
    @UseGuards(AuthGuard)
    async GetHistory(@Req() req: Request){
        const token = req.cookies[SESSION_COOKIE_NAME]
        const usershitory = await this.AiService.getaihistory(token)
        return usershitory
    }

    @Post('send-reg-code')
    async SendRegCode(@Body() body: findeamildto){
        await this.SendEmailSerive.SendEmailForReg(body)
    }

    @Post('check-reg-code')
    async CheckRegCode(@Body() body: codedto){
        await this.SendEmailSerive.CheckRegCode(body)
    }
}
