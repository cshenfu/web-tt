import { publicService } from '@/api/base';
export async function potentialSave(data) {
    return await publicService.post('/app-api/customer/potential/save', data);
}