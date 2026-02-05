import { Injectable } from "@nestjs/common";
import { UserAddress } from "./user-addresses.entity";
import { InjectModel } from "@nestjs/sequelize";
import { UpdateUserAddressDto } from "./dto/user-addresses.dto";
import { Transaction } from "sequelize";
import { BaseService } from "src/Helpers/base.service";
import { IFindPayload } from "src/Types";


@Injectable()
export class UserAddressesService extends BaseService<UserAddress> {    
    constructor(
        @InjectModel(UserAddress)
        model: typeof UserAddress
    ) {
        super(model);
    }

    async findAllByUser(payload: IFindPayload, user_id: string) {
        return super.findAll(payload, {
            user_id
        })
    }

    protected mapToDto(entity: UserAddress) {
        return {
            id: entity.id,
            label: entity.label,
            receiver_name: entity.receiver_name,
            phone: entity.phone,
            address_line_1: entity.address_line_1,
            address_line_2: entity.address_line_2,
            city: entity.city,
            district: entity.district,
            postal_code: entity.postal_code,
            is_default: entity.is_default
        } as UpdateUserAddressDto;
    }
}