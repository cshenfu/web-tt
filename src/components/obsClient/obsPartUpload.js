// 引入obs库
import {ref} from 'vue';
import ObsClient from 'esdk-obs-browserjs/src/obs.js';
export function useObsUpLoadFile(){
    // const bucketname = 'test-dt';
    const bucketname = 'henry-test1';
    const objectname = ref('');
    const PartSize = 5 * 1024 * 1024;
    const indexNum = ref(0);
    const UploadId = ref('');
    let lastPartSize = 0;
    const ETag = ref([]);
    const urlPath = ref('');
    let count = 0;
    let obsClient = new ObsClient({
        access_key_id: "TIMPO1DXC0N8Z0OUSVKP",
        secret_access_key:"YM69aFcpXYtp0XGXPmvRZqXxtqT9aVZ3Eq9NkSvK",
        server: 'https://obs.cn-east-3.myhuaweicloud.com' // endPoint
        // access_key_id: '5D8YNCXL8DBDMZKS0W3T', // ak
        // secret_access_key: 'qMOxr7oYR0KcczDT4qHLEbgTQlOj3pgvehKaDEF2', // sk
        // security_token: 'gQpjbi1ub3J0aC00iHh4CCj8D4gctn2zV6AJ3VNJSQ4gsRKP63Oumdzcnkr-yfXOHoTXAzdrUwtp42E06C5IWbW6SHmhj4_0nzElHIurHq4SIgonVt4vASF8GwV28-c0OQ0KX3si8vR-JoGNl3g84qmIXX9mxOPgPepMBWtas0FMiB557y4c9WMSUyKKpcrUVRNYd3iYeMqDWGZPjumcf3c7u0LIe25eGexoIL1NImq3wWExIQL-xMnkhzmozfKBuddtT1MGZcFnZ2KIe5Eavn41jDCLJcbfNem1jsnYLoc4E7NHPZ0nma9Zl-3k6E3PaZlijSKHAfY8Ynvk1yNtoTxl0MQDJfzrDHTO9kfir1Y3RNrtIgedbjM-pOWiK3tYdDu6M559sZ5pcs_AWagwW-m8tzabVncUCTD27AzxyQ82ZsiLdUJIUL52xuI381vQbrQTOMzU2xFI3mz4lw09HXCzgRU69tzdgWivbM1NVc7VVnCWBNZLIGW50TxvL3dNGO5kE-iMC5tb9gjxU6fpyu8IqBjC2xb7oYlArnnXJG5R6qzs97f4ebNvXsGr7yYKDSdxPDBQu2XKeB8YV928cpR01qabNL042HujJMDbQwf7pZpfkNl6fx0gJve3RkQhwn_0pzEY7UJNoNrjd22aBB9ZFnCznXWY5v1jV49uLyITjblYjJVok1D2rbRWrkIChxxvxVTHrrJki_m811neJH4GaRs0h4CElH6HTRzkM7dFC2BPDtCW1o9JSQl55UJ6llts8_S7xPpD5fe4uRMbucXdupc4Kom61NyoDpNmWrqw2_qSC76bQzmy9Nk0HPw8EUUr-jbExZV19diqhBz3i-SQVCRIZFhJ9b3QPco=',
        // server: 'https://obs.cn-east-3.myhuaweicloud.com', // endPoint
    })

    const uploadFile = (localFile) => {
        objectname.value= `next-step/point-file/test2222/${localFile.name}`
        lastPartSize= localFile.size % PartSize
        count = Math.ceil(localFile.size / PartSize)
        obsClient.initiateMultipartUpload({
            Bucket: bucketname,
            Key: objectname.value, // 路径+文件名
            SourceFile: localFile,
        }, function (err, result) {
            if(err){
                
            }else{
                    if(result.CommonMsg.Status < 300 && result.InterfaceResult){
                        UploadId.value = result.InterfaceResult.UploadId;
                        uploadPart(indexNum.value,count,UploadId.value,localFile)
                    }
            }
        });
    }
    // 上传第n段
    const uploadPart = (n,count,UploadId,file) => {
        obsClient.uploadPart({
            Bucket: bucketname,
            Key: objectname.value,
            // 设置分段号，范围是1~10000
            PartNumber: n +1,
            // 设置Upload ID
            UploadId,
            // 设置将要上传的大文件
            SourceFile: file,
            // 设置分段大小
            PartSize: count === n ? lastPartSize : PartSize,
            // 设置分段的起始偏移大小
            Offset: (n-1) * PartSize,
        }).then((result)=> {
            console.log('result',result);
            if(result.CommonMsg.Status < 300 && result.InterfaceResult){
                ETag.value.push(
                    {
                        PartNumber: n +1,
                        ETag: result.InterfaceResult.ETag
                    }
                )
                indexNum.value ++;
                if (indexNum.value < count) {
                    uploadPart(indexNum.value,count,UploadId,file)
                }
                if (indexNum.value == count) {
                    completeMultipartUpload(file)
                    console.log('完成');
                }
            }
        }).catch((err)=>{
            console.log('err',err);
        })
    }
    // 合并分段
    const completeMultipartUpload = ()=> {
        obsClient.completeMultipartUpload({
            Bucket:bucketname,
            Key:objectname.value,
            // 设置Upload ID
            UploadId:UploadId.value,
            Parts: ETag.value,

        }, function (err, result) {
            if(err){
                console.log('Error-->' + err);
            }else{
                console.log('Status-->' + result.CommonMsg);
                getFileUrl()
            }
        });
    }
    // 获取文件的url
    const getFileUrl = ()=>{
        obsClient.getObject({
            Bucket: bucketname,
            Key: objectname.value, // 路径+文件名
            SaveByType : 'file'
        }, function (err, result) {
            if(err){
                    console.error('Error-->' + err);
            }else{
                    console.log('Status-->' + result.CommonMsg.Status);
                    if(result.CommonMsg.Status < 300 && result.InterfaceResult){
                        // 获取下载对象的路径
                        console.log('Download Path:'); 
                        console.log(result.InterfaceResult.Content.SignedUrl); 
                        urlPath.value = result.InterfaceResult.Content.SignedUrl;
                    }else {
                        urlPath.value =''
                    }
            }
        });
    }
    return {
        uploadFile,
        indexNum,
        urlPath
    }
    
}
