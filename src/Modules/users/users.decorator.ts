import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface
} from 'class-validator';
import { InjectModel } from '@nestjs/sequelize';

import { Users } from './users.entity';

@ValidatorConstraint({ async: true })
export class UsersDecorator implements ValidatorConstraintInterface {
  constructor(
    @InjectModel(Users)
    private readonly model: typeof Users
  ) {}

  async validate(id: string) {
    const user = await this.model.findByPk(id);

    return !!user;
  }

  defaultMessage(): string {
    return "User doesn't exist!";
  }
}

export function IsUserExists(validationOptions?: ValidationOptions) {
  return function (object: NonNullable<unknown>, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: UsersDecorator
    });
  };
}
