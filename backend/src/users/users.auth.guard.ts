import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { SESSION_COOKIE_NAME} from "./constants/users.const.js";
import { UsersService } from './users.service.js';
import { SessionServce } from "./users.session.service.js";

@Injectable()
export class AuthGuard implements CanActivate{
    constructor(
        private readonly SessionService: SessionServce,
        private readonly users: UsersService,
    ) {}
    async canActivate(context: ExecutionContext):Promise<boolean>{
        const request = context.switchToHttp().getRequest();
        const token = request.cookies[SESSION_COOKIE_NAME]
        if(!token) 
            throw new UnauthorizedException
        else{
            const session = await this.SessionService.findUserId(token)
            if(!session) throw new UnauthorizedException
            if (request.body?.email !== undefined) {
                const owner = await this.users.findUserById(session)
                if (owner.email !== request.body.email) throw new ForbiddenException('Проверьте аккаунт')
            }
            request.userId = session
        }
        return true                    
    }
}