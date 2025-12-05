import { publicService } from '@/api/base';
export async function getToken(data, headers) {
    return await publicService.post('/v3/auth/tokens', data, headers);
}