import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ForbiddenRequestDto } from 'src/common/dtos/forbidden-request.dto';
import { UnauthorizedRequestDto } from 'src/common/dtos/unauthorized-request.dto';
import { Permission } from '../common/decorators/permission.decorator';
import { Serialize } from '../common/decorators/serialize.interceptor';
import { BadRequestDto } from '../common/dtos/bad-request.dto';
import { NotFoundRequestDto } from '../common/dtos/not-found-request.dto';
import { PermissionManager } from '../common/guards/permission.guard/permissions';
import { RefreshTokenGuard } from '../common/guards/refresh-token-auth.guard';
import { AuthService } from './auth.service';
import { DecodedTokenDto } from './dtos/decoded-token.dto';
import { LoginDto } from './dtos/login.dto';
import { ResetPasswordDto } from './dtos/reset-password.dto';
import { SuccessLoginDto } from './dtos/success-login.dto';
import { CreateForgotPasswordDto } from './forgot-password/dtos/create-forgot-password.dto';
import { ForgotPasswordDto } from './forgot-password/dtos/forgot-password.dto';
import { Public } from './strategies/constants';

@ApiBearerAuth()
@ApiTags('Auth')
@Controller('auth')
@ApiResponse({ status: 400, type: BadRequestDto })
@ApiResponse({ status: 401, type: UnauthorizedRequestDto })
@ApiResponse({ status: 403, type: ForbiddenRequestDto })
@ApiResponse({ status: 404, type: NotFoundRequestDto })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @ApiOperation({
    summary: 'User login',
    description:
      'Authenticate user with email and password. Returns access token and refresh token.',
  })
  @ApiResponse({
    status: 201,
    type: SuccessLoginDto,
    description: 'User successfully authenticated',
  })
  @ApiBody({ type: LoginDto })
  @Serialize(SuccessLoginDto)
  public async login(@Body() input: LoginDto): Promise<SuccessLoginDto> {
    return await this.authService.login(input);
  }

  @Public()
  @Get('refresh-token')
  @ApiOperation({
    summary: 'Refresh access token',
    description:
      'Generate new access token using refresh token. Requires valid refresh token in Authorization header.',
  })
  @ApiResponse({
    status: 200,
    type: SuccessLoginDto,
    description: 'New access token generated successfully',
  })
  @UseGuards(RefreshTokenGuard)
  @Serialize(SuccessLoginDto)
  public async refreshTokens(
    @Req() { user: decodedToken }: { user: DecodedTokenDto },
  ): Promise<SuccessLoginDto> {
    return this.authService.refreshToken(
      decodedToken.id,
      decodedToken.refreshToken,
    );
  }

  @Public()
  @Post('forgot-password')
  @ApiOperation({
    summary: 'Request password reset',
    description:
      'Send password reset email to user. Creates a secure token for password reset.',
  })
  @ApiResponse({
    status: 201,
    type: ForgotPasswordDto,
    description: 'Password reset email sent successfully',
  })
  @ApiBody({ type: CreateForgotPasswordDto })
  @Serialize(ForgotPasswordDto)
  public async forgotPassword(
    @Body() body: CreateForgotPasswordDto,
  ): Promise<string> {
    return await this.authService.forgotPassword(body);
  }

  @Public()
  @Post('reset-password')
  @ApiOperation({
    summary: 'Reset user password',
    description: 'Reset user password using secure token received via email.',
  })
  @ApiResponse({
    status: 201,
    description: 'Password reset successfully',
  })
  @ApiBody({ type: ResetPasswordDto })
  public async resetPassword(@Body() body: ResetPasswordDto): Promise<string> {
    return await this.authService.resetPassword(body);
  }

  @Put('logout')
  @Permission(PermissionManager.User.Update)
  @ApiOperation({
    summary: 'User logout',
    description:
      'Logout user and invalidate refresh token. Requires valid access token.',
  })
  @ApiResponse({
    status: 200,
    description: 'User logged out successfully',
  })
  public async logout(
    @Req() { user: decodedToken }: { user: DecodedTokenDto },
  ): Promise<void> {
    return this.authService.logout(decodedToken.id);
  }
}
