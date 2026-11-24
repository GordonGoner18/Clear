import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import bcrypt from 'bcrypt';
import { checkpassword } from "./dto/users.setnewpasswordto.js";
import { TowSteps, User } from "./users.entity.js";
import { findeamildto } from "./dto/users.find-email-for-recovery-dto.js";

@Injectable()
export class TwoStepService{
    constructor(@InjectRepository(User) private userRepository: Repository<User>, @InjectRepository(TowSteps) private TowStepsRepository: Repository<TowSteps>){}

    async CheckPassword(body: checkpassword){
        const user = await this.userRepository.findOneBy({email: body.email})
        if(user){
            if(await bcrypt.compare(body.password, user.password)){
                const data = {
                    status: user.auntication ? true : false,
                    ondate: user.auntication ? new Date(user.auntication).toLocaleDateString() : null
                }
                return data
            }else{
                throw new ConflictException('неверный пароль')
            }
        }else throw new NotFoundException('Пользователь не найден')
    }

    async SwithToStepAuntefication(body: findeamildto){
        const user = await this.userRepository.findOneBy({email: body.email})
        if(user){
            user.auntication ? await this.userRepository.update({email: body.email},{auntication: null}) : await this.userRepository.update({email: body.email},{auntication: new Date()})
        }
        const userupdated = await this.userRepository.findOneBy({email: body.email})
        if(userupdated){
            const data = {
                status: userupdated.auntication ? true : false,
                ondate: userupdated.auntication ? new Date(userupdated.auntication).toLocaleDateString() : null
            }
            return data
        }
    }

}