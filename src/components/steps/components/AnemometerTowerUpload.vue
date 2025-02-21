<template>
    <div class="up-list">
        <!-- @mouseover.stop="showDelteBtn(index)"
                @mouseleave.stop="hideDelteBtn()" -->
        <ul>
            <li
                class="up-load-list"
                v-for="(item, index) in filesLists"
                :key="item.name"
                :id="index"
                :ref="el =>setDynamicRef(el,index)"
            >
                <iconpark-icon
                    name="guanbi"
                    size="14"
                    class="upload-shanchu"
                    @click="deleteFileItem(index)"
                ></iconpark-icon>
                <div class="upload-name">
                    <iconpark-icon
                        :name="getFileIcon(item)"
                        size="18"
                        class="file-icon"
                    ></iconpark-icon>
                    <div class="file-progress">
                        <span class="file-name" :class="item.msg ? 'err-msg' : ''">{{
                            item.fileName || item.name
                        }}</span>
                        <div class="loader-check">
                            <template v-if="item.isCheckData && !item.processSelf">
                                <div class="loader"></div>
                                <span class="is-check-data">文件校验中…</span>
                            </template>
                            <a-progress
                                v-if="item.processSelf && item.processSelf !== '100'"
                                :showInfo="false"
                                size="small"
                                class="loading-progress"
                                :stroke-color="{
                                    '0%': '#108ee9',
                                    '100%': '#87d068',
                                }"
                                :strokeWidth="2"
                                :percent="item.processSelf"
                            />
                        </div>
                    </div>
                    <!-- <div class="loading-mark"  v-if="item.processSelf">{{  item.processSelf?Math.floor(item.processSelf):0 }}</div> -->
                </div>
                <!-- <div v-if="item.isCheckData" class="loader-check">
                    <div class="loader"></div> 
                    <span class="is-check-data">{{item.processSelf?'文件上传中…':'系统校验中…'}}</span>
                </div> -->

                <div class="upload-success" v-if="item.filePath">
                    <div class="upload-success-tip">
                        如有该测风塔照片可上传上限2个(照片格式为jpg、png)，单文件最大5M</div
                    >
                    <a-form-item-rest>
                        <div class="upload-img-content">
                            <Upload
                                ref="anemometerTowerImg"
                                name="pic"
                                class="input-margin-top"
                                :showUploadList="false"
                                :fileTypes="fileType"
                                :fileSize="fileSize"
                                :maxCount="2"
                                :fileTypeMessage="'照片格式为jpg、png（仅能选择该格式）'"
                                fileSizeMessage="照片大小不能超过5M"
                                @upFileList="(e) => upImgList(e, index)"
                            >
                            </Upload>
                            <ul class="img-list">
                                <li
                                    v-for="(item, childrenIndex) in item.children"
                                    :key="childrenIndex"
                                >
                                    <img :src="item" alt="" v-if="item" />
                                    <iconpark-icon

                                        name="guanbi"
                                        size="14"
                                        class="upload-img-shanchu"
                                        @click="deleteTowerImgItem(index, childrenIndex)"
                                    ></iconpark-icon>
                                </li>
                            </ul>
                        </div>
                    </a-form-item-rest>
                </div>
                <div class="upload-error" v-if="item.msg">
                    <iconpark-icon
                        name="jinggao"
                        size="14px"
                        class="upload-error-icon"
                    ></iconpark-icon
                    >{{ item.msg }}
                </div>
            </li>
        </ul>
    </div>
</template>

<script setup>
    import {
        ref,
        watch,
        reactive,
        toRefs,
        onBeforeMount,
        onMounted,
        watchEffect,
        computed,
    } from 'vue';

    import { fileIconList } from '@/assets/js/static.js';
    import { useShowBtn } from '../step';
    import Upload from '@/components/upload/Upload.vue';
    // import ObsClient from 'esdk-obs-browserjs';
    import { useObsUpload } from '../../obsClient/obsUpload';
    import { cloneDeep } from 'lodash-es';
    // import { obsClientInfo } from '@/assets/js/static.js';
    // let obsClient = new ObsClient({
    //     access_key_id: obsClientInfo.ak, // ak
    //     secret_access_key: obsClientInfo.sk, // sk
    //     server: obsClientInfo.endPoint, // endPoint
    // });
    let obsUpload = useObsUpload();
    const itemRefs = ref([]);
    const props = defineProps({
        filesList: {
            type: Array,
            default: () => [],
        },
    });
    const emit = defineEmits(['upImgLists', 'deleteTowerUploadFileItem', 'deleteTowerImgItem']);

    const { imgShowBtnIndex, showImgDelteBtn, hideImgDelteBtn } = useShowBtn();
    const filesLists = ref(props.filesList);
    const fileSize = 5;
    const fileType = 'jpeg,png,jpg';
    const maxCount = 2;
    const imgUrl =ref('');
    // 根据文件类型显示图标
    const getFileIcon = (val) => {
        let name = val.fileName || val.name;
        let fileIcon = name?.substring(name?.lastIndexOf('.') + 1).toLowerCase();
        return fileIconList[fileIcon] || 'txt';
    };
    watch(
        () => props.filesList,
        (val) => {
            filesLists.value = val;
            // getObsImgPath(val);
            // console.log('filesLists新的数据',filesLists);
        },
        { deep: true, immediate: true },
    );

    const showDelteBtnIndex = ref(null);
    // 显示隐藏文件删除按钮
    const showDelteBtn = (val) => {
        showDelteBtnIndex.value = val;
    };
    const hideDelteBtn = () => {
        showDelteBtnIndex.value = null;
    };
    // 删除文件
    const deleteFileItem = (index) => {
        emit('deleteTowerUploadFileItem', index);
    };
    // 删除图片
    const deleteTowerImgItem = (index, childrenIndex) => {
        emit('deleteTowerImgItem', index, childrenIndex);
    };
    // 更新图片列表
    const upImgList = (val, index) => {
        // todo 需要调上传接口，把文件路径返回来的结果进行赋值
        console.log('--sssssss--', val, index);
        
        emit('upImgLists', { index: index, result: val });
    };
    const setDynamicRef= (el, index) => {
        if (el) {
            itemRefs.value[index] = el
        }
    }
    const scrollToSpecificItem = (index)=> {
        // console.log(itemRefs.value,'滚动的位置',index);
        if (itemRefs.value[index] && itemRefs.value[index].scrollIntoView) {  
            itemRefs.value[index].scrollIntoView({  
            behavior: 'smooth',  
            block: 'nearest',  
            });  
        }  
    };
    defineExpose({
        scrollToSpecificItem
    })
</script>
<style scoped lang="scss">
    .up-list {
        ul {
            .up-load-list {
                max-width: 532px;
                padding: 14px 16px 11px 16px;
                background: #fafafa;
                border-radius: 4px;
                font-size: 12px;
                font-family:
                    PingFangSC,
                    PingFang SC;
                color: #363b4d;
                line-height: 12px;
                margin: 0 0 12px 0;
                &:hover{
                    .upload-shanchu {
                        display: block;
                    }
                }
                &:first-child {
                    margin-top: 12px;
                }
                cursor: pointer;
                position: relative;
                // display: flex;
                // align-items: center;
                .upload-name {
                    height: 20px;
                    display: flex;
                    align-items: center;
                    margin-bottom: 13px;
                    position: relative;
                    .file-icon {
                        margin-right: 8px;
                    }
                    .file-name {
                        font-size: 12px;
                        color: #363b4d;
                        line-height: 12px;
                    }
                    .err-msg {
                        color: #ff3e3e;
                    }
                    .file-progress {
                        display: flex;
                        flex-direction: column;
                        flex: 1;
                    }
                    .loader-check {
                        width: 60%;
                        display: flex;
                        align-items: center;
                        .loading-progress {
                            margin-bottom: 0;
                        }
                    }
                    .loading-mark {
                        width: 100%;
                        // width: 18px;
                        // height:18px;
                        // background-color: rgba(#000,0.2);
                        // position: absolute;
                        // text-align: center;
                        line-height: 18px;
                        color: #fff;
                    }
                }

                .upload-shanchu {
                    display: none;
                    position: absolute;
                    top: -10px;
                    right: -3px;
                    cursor: pointer;
                }
                .upload-error {
                    display: flex;
                    .upload-error-icon {
                        margin-right: 6px;
                        color: #fe830f;
                    }
                }
                .upload-success {
                    .upload-success-tip {
                        font-size: 12px;
                        font-family:
                            PingFangSC,
                            PingFang SC;
                        color: #7c8294;
                        line-height: 12px;
                        margin-bottom: 15px;
                    }
                }
                .error-font-color {
                    color: red;
                }
                .upload-img {
                    font-size: 12px;
                    span {
                        color: #036b64;
                    }
                }
            }
        }
    }
    .upload-img-content {
        display: flex;
        margin-bottom: 10px;
        .img-list {
            display: flex;
            li {
                position: relative;
                margin-right: 12px;
                .upload-img-shanchu {
                    display: none;
                    position: absolute;
                    top: -10px;
                    right: -10px;
                }
                &:hover {
                    .upload-img-shanchu {
                        display: block;
                    }
                }
            }
            img {
                width: 52px;
                height: 52px;
                border-radius: 4px;
                border: 1px solid #036b64;
            }
        }
    }
    .input-margin-top {
        margin-top: 0;
    }
</style>
