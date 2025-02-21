import { publicService } from '@/api/base';
// 项目风机主要数据
export async function getDeviceData(projectId) {
    return await publicService.get('/web/project/device/' + projectId);
}
// 选定机型发电量表
export async function getPowerList(projectId) {
    return await publicService.get('/web/project/device/powerList/' + projectId);
}
// 项目设备点位
export async function getDevicePoint(projectId) {
    return await publicService.get('/web/project/device/devicePoint/' + projectId);
}