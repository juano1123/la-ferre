import { Injectable, NotFoundException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import * as randomstring from 'randomstring';
import { I18nTranslations } from '../../generated/i18n.generated';
import { UserService } from '../../models/user/user.service';
import { CreateForgotPasswordDto } from './dtos/create-forgot-password.dto';
import { ForgotPasswordDto } from './dtos/forgot-password.dto';
import { ForgotPasswordRepository } from './forgot-password.repository';

@Injectable()
export class ForgotPasswordService {
  constructor(
    private readonly forgotPasswordRepository: ForgotPasswordRepository,
    private readonly userService: UserService,
    private readonly i18nService: I18nService<I18nTranslations>,
  ) {}

  public async create(
    input: CreateForgotPasswordDto,
  ): Promise<ForgotPasswordDto> {
    await this.validateUser(input);

    await this.deleteDuplicates(input.email);

    const code = randomstring.generate({
      length: 6,
      charset: 'alphanumeric',
    });
    const expirationDate = new Date();
    expirationDate.setHours(expirationDate.getHours() + 1);

    return await this.forgotPasswordRepository.create({
      ...input,
      code,
      expirationDate,
    });
  }

  public async deleteDuplicates(email: string): Promise<void> {
    const toDelete = await this.forgotPasswordRepository.getAll({
      searchFields: ['email'],
      search: email,
    });
    for (let i = 0; i < toDelete.count; i++) {
      const element = toDelete.items[i];
      await this.forgotPasswordRepository.delete(element.id);
    }
  }

  public async getForgotPassword(
    email: string,
    code: string,
  ): Promise<ForgotPasswordDto> {
    const element = await this.forgotPasswordRepository.findByEmailAndCode(
      email,
      code,
    );
    if (!element) {
      throw new NotFoundException(
        this.i18nService.translate('index.FORGOT_PASSWORD.NOT_FOUND'),
      );
    }
    return element;
  }

  private async validateUser(input: CreateForgotPasswordDto): Promise<void> {
    const user = await this.userService.getBy('email', input.email, []);
    if (!user) {
      throw new NotFoundException(
        this.i18nService.translate('index.USER.EMAIL_NOT_FOUND'),
      );
    }
  }
}
