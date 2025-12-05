import {
    publicService
} from '@/api/base';
// 获取项目列表
export async function getProjectList(data) {
    return await publicService.post('/web/tt/project/list/page', data);
}
// 获取项目详情
export async function getProjectDetail(projectId) {
    return await publicService.get('/web/tt/project/detail/' + projectId);
}