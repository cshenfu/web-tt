// 引入公共服务
import axios from 'axios';
import {publicService} from '@/api/base';
// 错误码对应列表
export const errorCode = {
    '9001': 'ukey 设备未认证',
    '9002': '系统未检测到"加密狗"设备，请确保您的电脑已插入"加密狗"设备 ，并能正常运行。',
    '9003': '参数长度有误，超出范围',    
    '9004': '验证用户 PIN 失败',    
    '9005': '输入的参数名称pbData或pbSignature"有误',
    '9008': '写入的 username 大小有误，超出范围',
    '9009': '写入 UserName 失败',
    '9010': '读取 UserName 失败',
    '9017': '参数长度有误，超出范围，或参数不能被 base64 解码',
    '9018': 'ECC 公钥验签失败',
    '9085': '初始化失败',
    '9086': '多次初始化，空间不足',
 }
 const baseUrl = 'http://127.0.0.1:1300'
// 获取随机数
export function getRandData() {
    return publicService.get('/api/GetRandData');
}
// 获取序列号
export function getSerialNumber() {
    return  publicService.get(baseUrl +'/api/GetSerialNumber');
}
// ECC私钥签名
export function getECCSignData(data) {
    return axios.post(baseUrl +'/api/GetECCSignData',data);
}
// ECC公钥验签-提交后台验证
export function getECCVerifyData(data) {
    return  publicService.post('/api/GetRandData',data);
}