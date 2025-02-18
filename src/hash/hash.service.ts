import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';

@Injectable()
export class HashService {
  make(data: string) {
    return createHash('md5').update(data).digest('hex');
  }

  check(plain: string, hashed: string) {
    return hashed === this.make(plain);
  }
}
