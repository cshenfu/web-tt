<template>
    <div class="master-data-template">
        <ul class="flex-column" v-if="props.masterData.length">
            <li v-for="(item, index) in props.masterData">
                <span v-html="item.name" style="display: flex;align-items: center"></span>
                <span
                    v-if="item.isDownLoad"
                    style="cursor: pointer; display: flex; align-items: center"
                    @click="handleDownload(item)"
                >
                    <iconpark-icon
                        name="xiazai"
                        style="color: #ffffff; margin-right: 8px"
                    ></iconpark-icon
                    >点击下载</span
                >
                <span v-else v-html="item.data"></span>
            </li>
        </ul>
    </div>
</template>
<script setup>
    import { message } from 'ant-design-vue';
    import { useProjectHandle } from '../../../windProject/useProject.js';
    import { PACKAGE_TYPE_TT} from '@/assets/js/static.js'
    import { useObsUpload } from '@/components/obsClient/obsUpload.js';
    const obsUpload = useObsUpload();
    const props = defineProps({
        masterData: {
            type: Array,
            default: () => [],
        },
    });
    // 下载报告
    const handleDownload = async(item) => {
        console.log(item.data, '下载链接');
        if (item.data) {
            let { checkPackage } = await useProjectHandle();
            // 试用用户无法使用下载功能
            checkPackage(PACKAGE_TYPE_TT['anemometer'], true).then((res) => {
                if (res.isEffective) {
                    item &&
                        obsUpload.getFileUrl(item.data).then((res) => {
                            window.open(res);
                        });
                }
            });
        } else {
            message.error('暂无生成报告');
        }
    };
</script>
<style scoped lang="scss">
    $primary-color: var(--theme);
    $primary-light-color: var(--themeLight);
    .master-data-template {
        width: 584px;
        overflow: auto;
        background: rgba(0, 0, 0, 0.4);
        // background: rgba(255,255,255,0.4);
        box-shadow: 0px 0px 14px 0px rgba(255, 255, 255, 0.16);
        border-radius: 0px 0px 4px 4px;
        border-top: 2px solid $primary-color;
        pointer-events: all;
        ul {
            overflow: auto;
            li {
                display: flex;
                align-items: stretch;
                border-bottom: 1px solid rgba(255, 255, 255, 0.2);
                span {
                    // color: $primary-color;
                    line-height: 16px;
                    font-size: 14px;
                    flex: 1;
                    padding: 16px;
                    color: rgba(255, 255, 255, 0.99);
                    font-weight: normal;
                    &:nth-child(2n + 1) {
                        flex: none;
                        width: 200px;
                        border-right: 1px solid rgba(255, 255, 255, 0.2);
                    }
                }
            }
        }
    }
</style>
