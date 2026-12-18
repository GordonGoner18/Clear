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
import { TwoStepService } from './users.twostep.service.js';

declare global {
    namespace Express {
        interface Request {
            userId?: number;
        }
    }
}

@Controller('users')
export class UsersController {
    constructor(private readonly UsersService: UsersService, private readonly SendEmailSerive: SendemailService, private readonly SessionServise: SessionServce, private readonly AiService: AiServise, private readonly TwoStepService: TwoStepService){}
    @Post('reg')
    async CreateUser(@Body() body: createdto){
        await this.SendEmailSerive.CheckRegCode({ email: body.email, code: body.code });
        return this.UsersService.CreateUser(body);
    }

    
    @Post('login')
    async Login(@Body() body: logindto, @Res({ passthrough: true }) res: Response){
        const user = await this.UsersService.findUser(body)
        if(user.auntication !== null){
            await this.SendEmailSerive.TwoStepsSendEmail({email: user.email})
            return {auntication: user.auntication}
        }else{
            const token = await this.SessionServise.CreateSession(user.id)
            res.cookie(SESSION_COOKIE_NAME, token, {
                httpOnly: true,
                secure: process.env.COOKIE_SECURE === 'true',
                sameSite: 'lax',
                expires: new Date(Date.now() + SESSION_LIMIT_MS)
            })
            return user
        }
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
    @UseGuards(AuthGuard)
    async checkPassword(@Body() body: checkpassword){
        await this.UsersService.CheckPassword(body)
    }

    @Patch('set-new-name')
    @UseGuards(AuthGuard)
    async SetNewName(@Body() body: setnewname){
        await this.UsersService.SetNewName(body)
    }

    @Post('aiqestion')
    @UseGuards(AuthGuard)
    async AskAi(@Body() body: reqestforai){
        const ReqestForAi = await this.AiService.ConectToAI(body)
        return ReqestForAi
    }

    @Get('gethistory')
    @UseGuards(AuthGuard)
    async GetHistory(@Req() req: Request){
        if (!req.userId) throw new UnauthorizedException()
        return this.AiService.getaihistory(req.userId)
    }

    @Post('send-reg-code')
    async SendRegCode(@Body() body: findeamildto){
        await this.SendEmailSerive.SendEmailForReg(body)
    }

    @Post('check-reg-code')
    async CheckRegCode(@Body() body: codedto){
        await this.SendEmailSerive.CheckRegCode(body)
    }

    @Post('check-password-for-auth')
    @UseGuards(AuthGuard)
    async CheckPasswordForTwo(@Body() body: checkpassword){
        return await this.TwoStepService.CheckPassword(body)
    }

    @Post('sendletterforauntefication')
    @UseGuards(AuthGuard)
    async SendLetterForTwo(@Body() body: findeamildto){
        await this.SendEmailSerive.SendEmailForTwoStep(body)
    }

    @Post("check-to-step-auntefication")
    @UseGuards(AuthGuard)
    async CheckCodeTwoStep(@Body() body: codedto){
        await this.SendEmailSerive.CheckTwoCode(body)
        return await this.TwoStepService.SwithToStepAuntefication({email: body.email})
    }

    @Post('tostepsauth')
    async SendLetterForTwoSteps(@Body() body: findeamildto){
        await this.SendEmailSerive.TwoStepsSendEmail(body)
    }

    @Post('checkcodefortosteps')
    async CheckTwoStepsCode(@Body() body: codedto, @Res({ passthrough: true }) res: Response){
        await this.SendEmailSerive.CheckTwoStepsCode(body)
        const user = await this.UsersService.findUserbyEmail({email: body.email})
        if(user){
            const token = await this.SessionServise.CreateSession(user.id)
            res.cookie(SESSION_COOKIE_NAME, token, {
                httpOnly: true,
                secure: process.env.COOKIE_SECURE === 'true',
                sameSite: 'lax',
                expires: new Date(Date.now() + SESSION_LIMIT_MS)
            })
            return user
        }
    }

}
