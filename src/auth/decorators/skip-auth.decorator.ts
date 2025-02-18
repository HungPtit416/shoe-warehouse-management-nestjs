import { SetMetadata } from '@nestjs/common';
export const IS_SKIP_AUTH = 'IS_SKIP_AUTH'; // Create decorator
export const SkipAuth = () => SetMetadata(IS_SKIP_AUTH, true); // định nghĩa một key không đổi để lưu metadata
