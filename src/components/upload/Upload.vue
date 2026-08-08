<template>
    <div class="upload-content">
        <div class="upload-item">
            <!-- 进度： {{ process }} -->
            <a-upload
                :accept="accept"
                :showUploadList="false"
                v-model:file-list="fileList"
                :percent="90"
                :name="name"
                :listType="listType"
                :multiple="multiple"
                :max-count="maxCount"
                :disabled="props.disabled"
                class="avatar-uploader"
                :customRequest="customRequest"
                :before-upload="beforeUpload"
                @change="handleChange"
            >
                <slot name="customBtn"></slot>
                <div class="up-load-file" v-if="!$slots.customBtn">
                    <iconpark-icon
                        name="shangchuanwenjian"
                        v-if="name === 'file'"
                        size="20"
                        class="up-load-file-icon"
                    ></iconpark-icon>
                    <iconpark-icon
                        name="shangchuantupian"
                        v-else
                        size="20"
                        class="up-load-file-icon"
                    ></iconpark-icon>
                </div>
            </a-upload>
            <div class="tip-content">
                <slot name="tip" />
            </div>
        </div>
        <div class="up-list" v-if="showUploadList">
            <ul v-if="fileList.length > 0">
                <template v-for="(item, index) in fileList" :key="item.name">
                    <li v-if="name !=='pic'" class="file-list">
                        <div class="name-icon">
                            <iconpark-icon
                            :name="fileIconList[fileType] || fileIconList[item.fileSuffix] ||fileIconList[item.suffix]  || 'txt'"
                            size="18"
                            class="file-icon"
                        ></iconpark-icon>
                            <template v-if="item.processSelf !=='100'">
                                <div class="loading-mark" v-if="item.processSelf">{{item.processSelf?Math.floor(item.processSelf):0}}</div>
                            </template>
                            <div
                                @mouseover="showDelteBtn(index)"
                                @mouseleave="hideDelteBtn()"
                                @click="downLoadFile(item)"
                                class="up-load-file-title"
                            >
                                {{ item.fileName || item.name }}
                                <iconpark-icon
                                    v-show="showDelteBtnIndex == index"
                                    name="shanchu"
                                    size="14"
                                    class="upload-shanchu"
                                    @click="deleteItem(index)"
                                ></iconpark-icon>
                            </div>
                        </div>
                    <!-- <div v-if="item.processSelf" class="loader-check"><div class="loader"></div> <span class="is-check-data">{{item.processSelf}}文件上传中…</span></div> -->
                    </li>
                    <li v-else class="img-list"  
                        @mouseover="showDelteBtn(index)"
                        @mouseleave="hideDelteBtn()">
                        <template v-if="item.filePath"> 
                            <a-image style="width: 50px;font-size: 12px;" :src="item.filePath"></a-image>
                            <iconpark-icon
                                v-show="showDelteBtnIndex == index"
                                name="guanbi"
                                size="14"
                                class="img-icon-delete"
                                @click="deleteItem(index)"
                            ></iconpark-icon>
                        </template>
                    </li>
                </template>
            </ul>
        </div>
    </div>
</template>

<script setup>
    import {
        ref,
        reactive,
        toRefs,
        onBeforeMount,
        onMounted,
        watch,
        watchEffect,
        computed,
        nextTick,
    } from 'vue';
    import { message, Upload } from 'ant-design-vue';
    import { fileIconList } from '@/assets/js/static.js';
    import {useOssUpload} from '../ossClient/index'
    const props = defineProps({
        multiple: {
            type: Boolean,
            default: false,
        },
        // 上传参数
        dataObj: {
            type: Object,
            default: () => {},
        },
        // 类型
        name: {
            type: String,
            default: 'file',
        },
        //
        listType: {
            type: String,
            default: 'text',
        },
        fileTypes: String,
        defaultFiles: {
            type: Array,
            default: () => [],
        },
        maxCount: {
            type: Number,
            default: 1,
        },
        fileSize: Number,
        fileTypeMessage: String,
        fileSizeMessage: String,
        isNeedCheckFileNames: {
            type: Boolean,
            default: false,
        },
        showUploadList: {
            type: Boolean,
            default: true,
        },
        disabled: {
            type: Boolean,
            default: false,
        },
        isImmediatelyUpload: {
            type: Boolean,
            default: true,
        },
    });
    const emit = defineEmits(['upFileList', 'update:defaultFiles']);

    // onMounted(() => {
    //     if (props.defaultFiles.length > 0) {
    //         fileList.value = props.defaultFiles;
    //     }
    // });
    const fileList = ref([]);
    const uploadedFiles = new Set(); // 已上传文件集合
    const loading = ref(false);
    // 文件名称
    const fileName = ref('');
    // 文件类型
    const fileType = ref('');
    const showDelteBtnIndex = ref(null);
    let processSelf = ref(0);

    watch(
        () => props.defaultFiles.length,
        (nl) => {            
        fileList.value = props.defaultFiles;
        },
        { deep: true, immediate: true },
    );
    const accept = computed(() => {
        let arr = props.fileTypes.split(',');
        let str = '';
        arr.forEach((item) => {
            str += `.${item},`;
        });
        str = str.slice(0, -1);
        return str;
    });
    // 文件校验
    const beforeUpload = (file, fileList) => {
        console.log(11111);
        console.log(fileList);
        const isFileUploaded = uploadedFiles.has(file.name);
        let flag = true;
        fileName.value = file.name;
        const type = file.name.substring(file.name.lastIndexOf('.') + 1).toLowerCase();
        const fileTypeResult = props.fileTypes.split(',');
        const isFileType = fileTypeResult.includes(type);
        if (isFileUploaded && props.isNeedCheckFileNames) {
            flag = false;
            message.error('文件已上传');
            return flag || Upload.LIST_IGNORE;
        }
        if (!isFileType) {
            flag = false;
            message.error(props.fileTypeMessage);
            return flag || Upload.LIST_IGNORE;
        }
        fileType.value = type;
        if (props.fileSize) {
            const isFileSize = (file.size / 1024 / 1024).toFixed(2) < props.fileSize;
            if (!isFileSize) {
                flag = false;
                message.error(props.fileSizeMessage);
            }
        }
        fileList.value = fileList;
        console.log(fileList.value);
        uploadedFiles.add(file.name);
        return flag || Upload.LIST_IGNORE;
    };
    // 上传文件
    const customRequest = async (file) => {
        console.log('file-customRequest', file);
        // const formData = new FormData();
        // formData.append('file', file.file);
        // for (const key in props.dataObj) {
        //     if (props.dataObj.hasOwnProperty(key)) {
        //         formData.append(key, props.dataObj[key]);
        //     }
        // }
        // for (var pair of formData.entries()) {
        //     console.log(pair[0] + ', ' + pair[1]);
        // }
        if (props.isImmediatelyUpload) {
            let obsUpload = useOssUpload();
            processSelf.value = obsUpload.processSize;
            fileList.value.forEach((item) => {
                console.log(item);
                if (item.uid === file.file.uid) {
                    item.processSelf =  processSelf.value
                }
            });
            console.log(fileList.value);
            let uploadResult = await obsUpload.uploadFile(file.file);
            emit('upFileList', {
                filePath: uploadResult.obsPath,
                fileName: fileName.value,
                suffix: fileType.value,
            });
        } else {
            emit('upFileList', file.file);
        }
    };
    const handleChange = (info) => {
        if (info.file.status !== 'uploading') {
        }
        if (info.file.status === 'done') {
            message.success(`${info.file.name} file uploaded successfully`);
        } else if (info.file.status === 'error') {
            message.error(`${info.file.name} file upload failed.`);
        }
    };
    // 显示隐藏文件删除按钮
    const showDelteBtn = (val) => {
        showDelteBtnIndex.value = val;
    };
    const hideDelteBtn = () => {
        showDelteBtnIndex.value = null;
    };
    // 删除文件
    const deleteItem = (index) => {
        if (index == null) {
            fileList.value = [];
        } else {
            fileList.value.splice(index, 1);
        }
        emit('update:defaultFiles', fileList.value);
    };
    // 回显文件
    const updateFileData = (data) => {
        fileList.value = [];
        console.log(data);
        data && data.length && data.map(ele => {
            fileList.value.push({
                name: ele.fileName,
            })
            fileName.value = ele.fileName;
            fileType.value = ele.fileSuffix.split('.')[1];
        })
        console.log(fileList.value);
    };
    // 默认下载，不加判断是否是华为云
    // const downLoadFile = (item) => {
    //     console.log(item);
    //     if(item.filePath && item.filePath.includes('https')) {
    //         window.open(item.filePath);
    //     } 
    // }

    // 将华为云替换成阿里云
    const downLoadFile = (item) => {
        console.log(item);
        if (item.filePath && item.filePath.includes('https')) {
            // 定义需要替换的旧域名前缀列表
            const oldDomains = [
                'https://whln-public.obs.cn-north-4.myhuaweicloud.com',
                'https://whln.obs.cn-north-4.myhuaweicloud.com:443'
            ];
            // 目标阿里云域名前缀
            const newDomain = 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com';
            
            let newFilePath = item.filePath;
            // 遍历旧域名列表，匹配到则替换前缀
            oldDomains.forEach(oldDomain => {
                if (newFilePath.startsWith(oldDomain)) {
                    newFilePath = newFilePath.replace(oldDomain, newDomain);
                }
            });
            
            // 打开替换后的新路径
            window.open(newFilePath);
        }
    }
    defineExpose({
        deleteItem,
        updateFileData,
    });
</script>
<style scoped lang="scss">
    .upload-content {
        margin-top: 20px;
        :deep(.ant-upload-disabled) {
            .up-load-file {
                cursor: not-allowed !important;
            }
        }
    }
    .upload-item {
        display: flex;
        align-items: center;
        .avatar-uploader {
            .up-load-file {
                width: 52px;
                height: 52px;
                background: #f5f6f9;
                border-radius: 4px;
                border: 1px dashed #d2d5e1;
                margin-right: 16px;
                display: flex;
                justify-content: center;
                align-items: center;
                cursor: pointer;
                transition: border-color linear 0.2s;
                &:hover {
                    border-color: #036b64;
                }
            }
        }
    }
    .up-list {
        ul {
            .file-list {
                height: 18px;
                font-size: 12px;
                color: #363b4d;
                line-height: 12px;
                margin: 10px 0 0 0;
                position: relative;
                cursor: pointer;
                // display: flex;
                // align-items: center;
                .name-icon{
                    display: flex;
                    align-items: center;
                    margin-bottom: 5px;
                }
                .upload-shanchu {
                    margin-left: 14px;
                    cursor: pointer;
                }
                .up-load-file-title {
                    display: flex;
                    line-height: 18px;
                }
                .file-icon {
                    margin-right: 8px;
                }
                .loading-mark {
                    width: 18px;
                    height:18px;
                    background-color: rgba(#000,0.2);
                    position: absolute;
                    text-align: center;
                    line-height: 18px;
                    color: #fff;
                    font-size: 10px;
                }
            }
            .img-list  {
                width: 50px;
                margin-top: 10px;
                position: relative;
                cursor: pointer;
                .img-icon-delete {
                    position: absolute;
                    top: -8px;
                    right: -12px;
                }
            }
        }
    }
</style>
