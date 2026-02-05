import { InjectModel } from '@nestjs/sequelize';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Op, Optional, Transaction, Sequelize, Order } from 'sequelize';
import { isDefined } from 'class-validator';
import { isEmpty } from 'lodash';

import { Users } from './users.entity';
import Helpers from '../../Helpers';
import { CONFIG, DEFAULT_SORT } from '../../Config';
import { ChangePasswordDto, UserDto } from './dto/users.dto';
import { IFindPayload } from 'src/Types';
import { BaseService } from 'src/Helpers/base.service';

@Injectable()
export class UsersService extends BaseService<Users> {
  protected readonly helpers = new Helpers();

  constructor(
    @InjectModel(Users)
    private modelInstance: typeof Users,
  ) {
    super(modelInstance);
  }

  protected mapToDto(entity: Users) {
    if (!entity) return null;
    const { id, firstname, lastname, phone_number, email, birthday, status, role, member_tier_id, created_at, updated_at } = entity as any;
    return { id, firstname, lastname, phone_number, email, birthday, status, role, member_tier_id, created_at, updated_at };
  }

  // Compatibility helpers / custom queries kept for v1 controller
  async find(payload: IFindPayload) {
    const { search, status, order = DEFAULT_SORT } = payload;

    const whereQuery: any = {};
    const joinQuery = [];

    if (search && !isEmpty(search)) {
      whereQuery[Op.or] = [
        { firstname: { [Op.like]: `%${search}%` } },
        { lastname: { [Op.like]: `%${search}%` } },
        { phone_number: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    if (isDefined(status)) {
      whereQuery.status = status;
    }

    const orderQuery: Order = [['updated_at', order]];
    const attributes = [
      'id',
      'firstname',
      'lastname',
      'phone_number',
      'email',
      'birthday',
      'status',
      'role',
      'created_at',
      'updated_at'
    ];

    if (payload.page && payload.size) {
      const { limit, offset } = this.helpers.getPagination(
        payload.page,
        payload.size
      );

      const data = await this.modelInstance.findAndCountAll({
        limit,
        offset,
        distinct: true,
        order: orderQuery,
        where: whereQuery,
        attributes,
        include: joinQuery,
      });

      return this.helpers.getPagingData(
        data,
        payload.page,
        limit,
        payload.size
      );
    } else {
      const rows = await this.modelInstance.findAll({ where: whereQuery, order: orderQuery, attributes, include: joinQuery });
      return rows.map(r => this.mapToDto(r as any));
    }
  }

  async findMember(payload: IFindPayload) {
    const p = { ...payload } as any;
    p.role = '2';
    return this.find(p);
  }

  async findAdmins(payload: IFindPayload) {
    const p = { ...payload } as any;
    p.role = '1';
    return this.find(p);
  }

  async findByPk(id: string) {
    const entity = await this.modelInstance.findByPk(id, {
      attributes: ['id', 'firstname', 'lastname', 'phone_number', 'email', 'status', 'role', 'birthday', 'member_tier_id', 'created_at', 'updated_at']
    });
    return entity;
  }

  async create(payload: Optional<any, string>, transaction?: Transaction) {
    const newPayload = { ...payload } as any;
    if (newPayload.password) newPayload.password = await this.helpers.hashPassword(newPayload.password);
    return await super.create(newPayload, transaction);
  }

  async update(id: string, payload: UserDto, transaction?: Transaction) {
    const newPayload: any = { ...payload };
    if (payload.password && !isEmpty(payload.password)) {
      newPayload.password = await this.helpers.hashPassword(payload.password);
    } else {
      delete newPayload.password;
    }

    return await super.update(id, newPayload, transaction);
  }

  // BaseService exposes `delete`, keep compatibility with old `destroy` naming
  async destroy(id: string, transaction?: Transaction) {
    return this.delete(id, transaction);
  }

  async findOneByEmail(email: string) {
    return await this.modelInstance.findOne({ where: { email } });
  }

  async updatePassword(
    id: string,
    payload: ChangePasswordDto,
    transaction?: Transaction
  ) {
    const user = await this.modelInstance.findByPk(id);

    const { password, old_password } = payload;

    const isPasswordMatch = await this.helpers.comparePassword(
      old_password,
      user.password
    );

    if (!isPasswordMatch) {
      throw new BadRequestException(
        'Please ensure your old password is entered correctly.'
      );
    }

    const newPassword = await this.helpers.hashPassword(password);

    return await this.modelInstance.update(
      { password: newPassword },
      {
        where: { id },
        transaction
      }
    );
  }

  async resetPassword(id: string, transaction?: Transaction): Promise<string> {
    const user = await this.findByPk(id as string);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const plainPassword = this._generateRandomString();
    const password = await this.helpers.hashPassword(plainPassword);

    await this.modelInstance.update(
      { password },
      {
        where: { id },
        transaction
      }
    );

    return plainPassword;
  }

  _generateRandomString(length = 6): string {
    const characters =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }
  /**
   * Find all users whose birthday is today (Month and Day match)
   */
  async findUsersWithBirthdayToday() {
    const today = new Date();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    const monthDay = `${month}-${day}`;

    return await this.model.findAll({
      attributes: ['id', 'firstname', 'lastname', 'email', 'birthday'],
      where: {
        [Op.and]: [
          { status: true },
          { birthday: { [Op.ne]: null } },
          Sequelize.where(
            Sequelize.fn('DATE_FORMAT', Sequelize.col('birthday'), '%m-%d'),
            monthDay
          ),
        ],
      },
    });
  }
}
