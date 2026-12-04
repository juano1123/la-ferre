export class SuccessLoginDto {
  accessToken: string;

  refreshToken: string;

  permissions: string[];

  constructor(partial: Partial<SuccessLoginDto>) {
    Object.assign(this, partial);
  }
}
