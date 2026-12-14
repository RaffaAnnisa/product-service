import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { UserClientService } from '../user-client/user-client.service.js';

/**
 * Jika request membawa header `x-user-id`, user divalidasi ke User Service
 * lewat HTTP call. Header tidak ada = request anonim (tidak divalidasi).
 */
@Injectable()
export class UserValidationGuard implements CanActivate {
  constructor(private readonly userClient: UserClientService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const userId = req.headers['x-user-id'];
    if (userId) {
      await this.userClient.validateUser(String(userId));
    }
    return true;
  }
}
