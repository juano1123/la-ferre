export class ForgotPasswordDto {
  email: string;

  code: string;

  expirationDate?: Date;
}
