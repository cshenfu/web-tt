<template>
    <div>
        <input type="file" id="input-file" @change="onFile" />
        <!-- <img :src="'imgUrl'" alt="" /> -->
    </div>
</template>

<script setup>
    import ObsClient from 'esdk-obs-browserjs/src/obs';
    import { getToken } from '@/api/modules/huaweicloud';
    import { ref, onMounted, reactive } from 'vue';
    import axios from 'axios';
    // import {useObsUpLoadFile} from './obsUpload'

    const tokenData = reactive({
        auth: {
            identity: {
                methods: ['password'],
                password: {
                    user: {
                        domain: {
                            name: 'hid_ri_1f1n3l1494_c', //IAM用户所属帐号名
                        },
                    },
                },
                scope: {
                    project: {
                        name: 'cn-east-3', //项目名称
                    },
                },
            },
        },
    });
    const url = ref('https://iam.cn-east-3.myhuaweicloud.com/v3/auth/tokens');

    let config = {
        methods: 'post',
        url: url.value,
        headers: {
            'Access-Control-Allow-Origin': '*',
            0: '{',
            1: '}',
        },
        data: tokenData,
    };
    onMounted(() => {});

    let imgUrl = ref('');
    let fileName = '';

    const pushFile = (Uploadid) => {};

    const onFile = (event) => {
        const file = event.target.files[0] || event.dataTransfer.files[0];
        // console.log(file);

        const obsClient = new ObsClient({
            access_key_id: 'XBZBISJOUET2SPCEAU2M',
            secret_access_key: 'omiyFXdQaMTBwykLRxoPHP2bkJezIgPE0z0MCAK2',
            server: 'https://obs.cn-north-4.myhuaweicloud.com',
        });

        

        // var res = obsClient.createSignedUrlSync({
        //     Method: 'PUT',
        //     Bucket: 'whln',
        //     Key: 'fd/aaa/' + file.name,
        //     Expires: 3600,
        //     Headers: {
        //         'Content-Type': 'multipart/form-data',
        //     },
        // });
        // const reopt = {
        //     method: 'PUT',
        //     url: res.SignedUrl,
        //     withCredentials: false,
        //     headers: res.ActualSignedRequestHeaders || {},
        //     validateStatus: function (status) {
        //         return status >= 200;
        //     },
        //     maxRedirects: 0,
        //     responseType: 'file',
        //     data: file,
        // };
        // axios
        //     .request(reopt)
        //     .then((response) => {
        //         console.log(response);
        //         if (response.status == 200) {
        //             obsClient.getObject(
        //                 {
        //                     Bucket: 'whln',
        //                     Key: 'fd/aaa/' + file.name, // 路径+文件名
        //                     SaveByType: 'file',
        //                 },
        //                 function (err, result) {
        //                     if (err) {
        //                         console.error('Error-->' + err);
        //                     } else {
        //                         console.log('Status-->', result.InterfaceResult);
        //                         if (result.CommonMsg.Status < 300 && result.InterfaceResult) {
        //                             // 获取下载对象的路径
        //                             console.log(result.InterfaceResult.Content.SignedUrl);
        //                             // urlPath.value = result.InterfaceResult.Content.SignedUrl;
        //                         } else {
        //                             // urlPath.value = '';
        //                         }
        //                     }
        //                 },
        //             );
        //         }
        //     })
        //     .catch((err) => {
        //         console.log(err);
        //     });


            // 初始化分段上传
            var res = obsClient.createSignedUrlSync({
                Method: 'POST',
                Bucket: 'whln',
                Key: 'fd/aaa/' + file.name,
                Expires: 3600,
                SpecialParam: "uploads",
                ContentType: 'application/json'
            });
            var reopt = {
                method : 'POST',
                url : res.SignedUrl,
                withCredentials: false, 
                headers : res.ActualSignedRequestHeaders || {},
                validateStatus: function(status){
                        return status >= 200;
                },
                maxRedirects : 0,
                responseType : 'file',
            };
            axios.request(reopt).then(response => {
                console.log(response);
                if (response.status == 200) {
                    console.log(response.data.split(''));
                    // 0000018EEFFFB217EDE7A68CF6BA09D8
                    // partSubmit(1, '0000018EEFFFB217EDE7A68CF6BA09D8')
                }
            }).catch(error => {
                console.log(error);
            })



            const partSubmit = (partNumber, uploadId) => {
                const res1 = obsClient.createSignedUrlSync({
                    Method : 'PUT',
                    Bucket : 'whln',
                    Key : 'fd/aaa/' + file.name,
                    Expires : 3600,
                    Headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                    QueryParams: {
                        // 指定上传段的段号
                        'partNumber': partNumber,
                        // 分段上传任务的ID。任务ID可以通过初始化分段上传任务生成。
                        'uploadId': uploadId,          
                    }
                });
                const reopt1 = {
                    method : 'PUT',
                    url : res1.SignedUrl,
                    withCredentials: false, 
                    headers : res1.ActualSignedRequestHeaders || {},
                    validateStatus: function(status){
                            return status >= 200;
                    },
                    maxRedirects : 0,
                    responseType : 'file',
                    data : file,
                }
                axios.request(reopt1).then(response => {
                    console.log(response);
                }).catch(error =>{

                })
            }


        

        // const obsClientInfo = {
        //     'ak': 'XBZBISJOUET2SPCEAU2M',
        //     'sk': 'omiyFXdQaMTBwykLRxoPHP2bkJezIgPE0z0MCAK2',
        //     'bucketname': 'whln',
        //     'endPoint': 'https://obs.cn-north-4.myhuaweicloud.com', // https://obs.cn-north-4.myhuaweicloud.com 北京四
        //     'domain': 'whln.obs.cn-north-4.myhuaweicloud.com'
        // }
        // let obsClient = new ObsClient({
        //     access_key_id: 'XBZBISJOUET2SPCEAU2M', // ak
        //     secret_access_key: 'omiyFXdQaMTBwykLRxoPHP2bkJezIgPE0z0MCAK2', // sk
        //     server: 'whln.obs.cn-north-4.myhuaweicloud.com', // endPoint
        // });
        // let obsClient = new ObsClient({
        //     access_key_id: '0ZNHY0ACWZ108VGKMREF', // ak
        //     secret_access_key: 'E3EA1jRK2XGftWqG7uKB7su2Exmxo84uuTZBDNwK', // sk
        //     security_token: 'ggpjbi1ub3J0aC00TXd7ImFjY2VzcyI6IjBaTkhZMEFDV1oxMDhWR0tNUkVGIiwibWV0aG9kcyI6WyJ0b2tlbiJdLCJwb2xpY3kiOnsiVmVyc2lvbiI6IjEuMSIsIlN0YXRlbWVudCI6W3siQWN0aW9uIjpbIioiXSwiRWZmZWN0IjoiQWxsb3cifV19LCJyb2xlIjpbXSwicm9sZXRhZ2VzIjpbXSwidGltZW91dF9hdCI6MTcxMzQxMTQ3MTY1NiwidXNlciI6eyJkb21haW4iOnsiaWQiOiJmOTAyYzNlOGNmNWQ0NjhiYTZmMTFjYTgzZjMxMTExMyIsIm5hbWUiOiJoaWRfcmlfMWYxbjNsMTQ5NF9jIn0sImlkIjoiYTdlYjYzYTNhZmNkNDEwNThmZmM4NmU3ZDAxYjczOGMiLCJuYW1lIjoiaGlkX3JpXzFmMW4zbDE0OTRfYyIsInBhc3N3b3JkX2V4cGlyZXNfYXQiOiIiLCJ1c2VyX3R5cGUiOjE3fX11v7Y2oA0XhxMP3OEx9xbhjmDBJow-aBQQ29wt8t-UxPnHu4Q5eRJeTKFKyT_hVqqonYGGnpb2irpSY_sOLhMIvrjD2XBiFwaer9BS-IuvsDN-beNvzQJ0Sf4FiP-OUSkPr1wGDnk96rSJUAOhkZoeztIxT9cESbrHFNa4zOkA9W3UPfWdiZXSuw1yMk_iRYJzjLyWP3hZ_sMajS4CrvaazPN3V_c9Lmf6FJDFZYu0L8RmXfXnAgWH-Pzv7t7yQzcd96rYcvi_AK5ViAP9SGP11IR5vMZ3d_RaJGEQtiMNxBIEhEUrXOqHOGsCnFoiQnSTMQiOe4kBrs1ovhjPuzRU',
        //     server: 'https://obs.cn-east-3.myhuaweicloud.com', // endPoint
        // });

        // 上传进度
        // let callback = function (transferredAmount, totalAmount, totalSeconds) {
        //     // 获取上传平均速率（KB/S）
        //     console.log((transferredAmount * 1.0) / totalSeconds / 1024);
        //     // 获取上传进度百分比
        //     console.log((transferredAmount * 100.0) / totalAmount);
        //     // 百分比取整数
        //     console.log(Math.floor((transferredAmount * 100.0) / totalAmount));
        //     if ((transferredAmount * 100.0) / totalAmount == 100) {
        //         imgUrl.value =
        //             'https://' +
        //             'henry-test1' +
        //             '.obs.cn-east-3.myhuaweicloud.com/' +
        //             'one-step/point-file/' +
        //             fileName;
        //     }
        // };
        fileName = file.name;
        // 获取对象属性
        // obsClient.getObject(
        //     {
        //         Bucket: 'henry-test1',
        //         SaveByType: 'file',
        //         Key: 'one-step/point-file/9.jpeg',
        //     },
        //     function (err, result) {
        //         if (err) {
        //             console.error('Error-->' + err);
        //         } else {
        //             console.log('Status-->' + result.CommonMsg.Status);
        //             console.log(result);
        //             if (result.CommonMsg.Status < 300 && result.InterfaceResult) {
        //                 console.log(result.InterfaceResult.Content.SignedUrl);
        //             }
        //         }
        //     },
        // );
        // 复制对象
        // obsClient.copyObject(
        //     {
        //         Bucket: 'henry-test1',
        //         Key: 'one-step/point-file/custom2/9.jpeg',
        //         CopySource: 'henry-test1/one-step/point-file/9.jpeg',
        //     },
        //     function (err, result) {
        //         if (err) {
        //             console.log(err);
        //         } else {
        //             console.log('Status-->' + result.CommonMsg.Status);
        //         }
        //     },
        // );
        // 上传
        // obsClient.putObject({
        //     Bucket: 'henry-test1',
        //     Key: 'one-step/point-file/' + file.name, // 路径+文件名
        //     SourceFile: file,
        //     // ProgressCallback: callback
        // }, function (err, result) {
        //     if (err) {
        //         console.error('Error-->' + err)
        //     } else {
        //         console.log('结果');
        //         console.log(result)
        //     }
        // })
        // var cp;
        // var hook;
        // 断点续传
        // obsClient.uploadFile(
        //     {
        //         Bucket: 'henry-test1',
        //         Key: 'one-step/point-file/custom/' + file.name, // 路径+文件名
        //         SourceFile: file,
        //         PartSize: 9 * 1024 * 1024,
        //         ProgressCallback: function (transferredAmount, totalAmount, totalSeconds) {
        //             console.log((transferredAmount * 1.0) / totalSeconds / 1024);
        //             console.log((transferredAmount * 100.0) / totalAmount);
        //             if (hook && transferredAmount / totalAmount > 0.5) {
        //                 // 暂停断点续传任务
        //                 hook.cancel();
        //             }
        //         },
        //         EventCallback: function (eventType, eventParam, eventResult) {
        //             // 处理事件响应
        //         },
        //         ResumeCallback: function (resumeHook, uploadCheckpoint) {
        //             // 获取取消断点续传上传任务控制参数
        //             hook = resumeHook;
        //             // 记录断点
        //             cp = uploadCheckpoint;
        //         },
        //     },
        //     function (err, result) {
        //         console.log('Error---->' + err);
        //         if (err) {
        //             obsClient.uploadFile(
        //                 {
        //                     UploadCheckpoint: cp,
        //                     ProgressCallback: function (
        //                         transferredAmount,
        //                         totalAmount,
        //                         totalSeconds,
        //                     ) {
        //                         console.log((transferredAmount * 1.0) / totalSeconds / 1024);
        //                         console.log((transferredAmount * 100.0) / totalAmount);
        //                     },
        //                     EventCallback: function (eventType, eventParam, eventResult) {
        //                         // 处理事件响应
        //                     },
        //                 },
        //                 function (err, result) {
        //                     if (err) {
        //                         console.error('Error-->' + err);
        //                     } else {
        //                         if (result.CommonMsg.Status < 300) {
        //                             console.log('RequestId-->' + result.InterfaceResult.RequestId);
        //                             console.log('Bucket-->' + result.InterfaceResult.Bucket);
        //                             console.log('Key-->' + result.InterfaceResult.Key);
        //                             console.log('Location-->' + result.InterfaceResult.Location);
        //                         } else {
        //                             console.log('Code-->' + result.CommonMsg.Code);
        //                             console.log('Message-->' + result.CommonMsg.Message);
        //                         }
        //                     }
        //                 },
        //             );
        //         } else {
        //             console.log('Status-->' + result.CommonMsg.Status);
        //             if (result.CommonMsg.Status < 300 && result.InterfaceResult) {
        //                 console.log('RequestId-->' + result.InterfaceResult.RequestId);
        //             }
        //         }
        //     },
        // );
        // 分段上传
        // 初始化分段
        // const bucketname = 'henry-test1';
        // const objectname = 'one-step/point-file/custom2/' + file.name;
        // obsClient.initiateMultipartUpload(
        //     {
        //         Bucket: bucketname,
        //         Key: objectname,
        //         ContentType: 'text/plain',
        //         Metadata: { property: 'property-value' },
        //     },
        //     function (err, result) {
        //         if (err) {
        //             console.error('Error-->' + err);
        //         } else {
        //             console.log('Status-->' + result.CommonMsg.Status);
        //             if (result.CommonMsg.Status < 300 && result.InterfaceResult) {
        //                 console.log('UploadId-->' + result.InterfaceResult.UploadId);
        //                 const PartSize = 10 * 1024 * 1024;
        //                 const lastPartSize = file.size % PartSize;
        //                 const UploadId = result.InterfaceResult.UploadId;
        //                 // 段数量
        //                 const count = Math.ceil(file.size / PartSize);
        //                 // 上传第N段
        //                 // 段文件合集
        //                 const Parts = [];
        //                 const uploadPart = (n) => {
        //                     obsClient.uploadPart(
        //                         {
        //                             Bucket: bucketname,
        //                             Key: objectname,
        //                             // 设置分段号，范围是1~10000
        //                             PartNumber: n,
        //                             // 设置Upload ID
        //                             UploadId,
        //                             // 设置将要上传的大文件
        //                             SourceFile: file,
        //                             // 设置分段大小
        //                             PartSize: count === n ? lastPartSize : PartSize,
        //                             // 设置分段的起始偏移大小
        //                             Offset: (n - 1) * PartSize,
        //                         },
        //                         function (err, result) {
        //                             if (err) {
        //                                 console.log('Error-->' + err);
        //                             } else {
        //                                 console.log('Status-->' + result.CommonMsg.Status);
        //                                 if (
        //                                     result.CommonMsg.Status < 300 &&
        //                                     result.InterfaceResult
        //                                 ) {
        //                                     console.log('ETag-->' + result.InterfaceResult.ETag);
        //                                     if (n <= count) {
        //                                         Parts.push({
        //                                             PartNumber: n,
        //                                             ETag: result.InterfaceResult.ETag,
        //                                         });
        //                                         console.log(n);
        //                                         n++;
        //                                         uploadPart(n);
        //                                     } else {
        //                                         console.log(Parts);
        //                                         // 合并段
        //                                         obsClient.completeMultipartUpload(
        //                                             {
        //                                                 Bucket: bucketname,
        //                                                 Key: objectname,
        //                                                 UploadId: UploadId,
        //                                                 Parts: Parts,
        //                                             },
        //                                             function (err, result) {
        //                                                 if (err) {
        //                                                     console.log('Error-->' + err);
        //                                                 } else {
        //                                                     console.log(
        //                                                         'Status-->' +
        //                                                             result.CommonMsg.Status,
        //                                                     );
        //                                                 }
        //                                             },
        //                                         );
        //                                     }
        //                                 }
        //                             }
        //                         },
        //                     );
        //                 };
        //                 // 上传第一段
        //                 uploadPart(1);
        //             }
        //         }
        //     },
        // );

        // 临时token
        // var myHeaders = new Headers();
        // myHeaders.append("Authorization", "<Your signed string>");
        // myHeaders.append("0", "{");
        // myHeaders.append("1", "}");
        // const url = 'https://iam.cn-east-3.myhuaweicloud.com/v3/auth/tokens?0={&1=}';
        // const options = {
        //     methods: 'POST',
        //     headers: myHeaders,
        //     body: tokenData,
        //     redirect: 'follow'
        // }
        // axios.request(url, tokenData).then((res) => {
        //     console.log(res);
        // }).catch((err) => {
        //     console.log(err);
        // });
    };

    // 下载
    // obsClient.getObject({
    //     Bucket : 'bucketname',
    //     Key : 'objectname'
    // }, function (err, result) {
    //     if(err){
    //            console.error('Error-->' + err);
    //     }else{
    //            console.log('Status-->' + result.CommonMsg.Status);
    //            if(result.CommonMsg.Status < 300 && result.InterfaceResult){
    //                   console.log(result.InterfaceResult.Content);
    //            }
    //     }
    // });
</script>
