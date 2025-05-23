import { publicService } from '@/api/base';
import { DataArrival } from '@icon-park/vue-next';
// 登录系统
export async function login(data) {
    return await publicService.post('/web/user/login', data);
}
// 登出系统
export async function logout() {
    return await publicService.get('/web/user/logout');
}