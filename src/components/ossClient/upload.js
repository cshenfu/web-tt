import OSS from 'ali-oss';
import { message } from 'ant-design-vue';
import { ref } from 'vue';
import { getCertificate} from '@/api/modules/base.js'
import {ossClientInfo} from '@/assets/js/static.js'
    // 初始化 OSS 实例方法
    const initOssClient = (data) => {
        const { accessKeyId, accessKeySecret, } = data;
        return new OSS({
            region: ossClientInfo.region,
            bucket: ossClientInfo.bucket,
            accessKeyId: accessKeyId,
            accessKeySecret: accessKeySecret,
            
        });
    }
    
    //获取临时上传凭证
    const getUploadToken = async () => {
        try {
            let res = await getCertificate()
            return res
        }catch(err){
            message.error(err);
            console.log('获取临时上传凭证失败', err);
            
        }
    }
/**
 * 简单上传
 * @param {OSS} client - OSS 客户端实例
 * @param {File} file
 * @param {Function} onProgress
 * @param {string} storePath
 * @returns {Promise<string>} URL
 */
const simpleUpload = async (client, file, onProgress,storePath)=> {
    const objectKey = `${storePath}/${file.name}`;
    try {
      const result = await client.put(objectKey, file, {
        progress: p => onProgress && onProgress(Math.floor(p * 100))
      });
      return { msg: '上传成功', obsPath: result.url };
    } catch (err) {
      console.error('simpleUpload error:', err);
      return { msg: '简单上传失败', obsPath: '' };
    }
  }
/**
 * 分片上传
 * @param {OSS} client - OSS 客户端实例
 * @param {File} file
 * @param {Function} onProgress
 * @param {number} partSize
 * @param {string} storePath
 * @returns {Promise<string>} URL
 */
const  multipartUpload  = async (client, file, onProgress, partSize,storePath)=> {
    const objectKey = `${storePath}/${file.name}`;
    try {
        const result = await client.multipartUpload(objectKey, file, {
          partSize,
          progress: p => onProgress && onProgress(Math.floor(p * 100))
        });
        return { msg: '上传成功', obsPath: result.url };
      } catch (err) {
        console.error('multipartUpload error:', err);
        return { msg: '分片上传失败', obsPath: '' };
      }
  } 
  /**
 * 根据文件大小自动选择上传方式
 * @param {File} file
 * @param {Function} onProgress
 * @param {number} [partSize]
 * @param {string} [storePath='whln/fd/pro-xxxx/od/']
 * @returns {Promise<{msg: string, obsPath: string}>}
 */
const  uploadToOss = async (
    file,
    onProgress,
    partSize = 5 * 1024 * 1024,
    storePath = 'whln/fd/pro-xxxx/od/'
  ) =>{
    try {
      const sts = await getUploadToken();
      const client = initOssClient(sts);
      if (file.size <= partSize) {
        return await simpleUpload(client, file, onProgress, storePath);
      } else {
        return await multipartUpload(client, file, onProgress, partSize, storePath);
      }
    } catch (err) {
      console.error('uploadToOss error:', err);
      return { msg: '上传失败', obsPath: '' };
    }
  }
/**
 * Vue 3 组合式函数，支持分片/简单上传并显示进度
 * @param {number} [partSize]
 * @param {string} [storePath]
 * @returns {{ upload: (file: File) => Promise<{msg: string, obsPath: string}>, progress: import('vue').Ref<number> }}
 */
export function useOssUploader(
    partSize = 5 * 1024 * 1024,
    storePath = 'whln/fd/pro-xxxx/od/'
  ) {
    const progress = ref(0);
    // 上传文件方法 
    const  upload = async(file) =>{
      progress.value = 0;
      const result = await uploadToOss(
        file,
        p => (progress.value = p),
        partSize,
        storePath
      );
      return result;
    }
    // 
    return { upload, progress };
  }

