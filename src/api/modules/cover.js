import { publicService } from '@/api/base';
// 获取报告封面列表
export async function getCoverList(data) {
    return await publicService.get(`/web/cover/list`, data);
}
// 获取项目的默认封面
export async function getDefaultCover(data) {
    return await publicService.get(`/web/cover/getByProjectId`, data);
}
// 保存封面
export async function saveCover(data) {
    return await publicService.post(`/web/project/saveCover`, data);
}