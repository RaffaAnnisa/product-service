import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';

/** HTTP client ke User Service (komunikasi antar microservice). */
@Injectable()
export class UserClientService {
  private readonly baseUrl =
    process.env.USER_SERVICE_URL ?? 'http://localhost:3001';

  /** Mengembalikan data user jika ada; melempar 401 jika user tidak ada. */
  async validateUser(userId: string): Promise<{ id: number; role: string }> {
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}/users/${encodeURIComponent(userId)}`, {
        signal: AbortSignal.timeout(3000),
      });
    } catch {
      throw new ServiceUnavailableException('User Service tidak dapat dihubungi');
    }

    if (res.status === 404 || res.status === 400) {
      throw new UnauthorizedException(`User dengan id ${userId} tidak valid`);
    }
    if (!res.ok) {
      throw new ServiceUnavailableException('User Service mengembalikan error');
    }
    const body = (await res.json()) as { data: { id: number; role: string } };
    return body.data;
  }
}
