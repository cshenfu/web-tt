import {
    publicService
} from '@/api/base';
// 获取项目列表
export async function getProjectList(data) {
    return await publicService.post('/web/tt/project/list/page', data);
}