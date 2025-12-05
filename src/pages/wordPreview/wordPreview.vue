<template>
    <!-- viewer.properties: 该文件已放置本地，使用相对路径引入，亦可放置cdn上，使用网络路径引入 -->
    <!-- <link rel="resource" type="application/l10n" href="/assets/viewer.properties" /> -->
    <!-- <link rel="resource" type="application/l10n" :href="pdfViewConfigurationPath" /> -->
    <header class="pdf-header">
        <div class="head-logo">
            <img src="@/assets/img/login/login-logo.png" alt="" />
            <img style="height: 24px; margin-left: 12px" src="@/assets/img/head/guoqi.png" alt="" />
        </div>
    </header>
    <WaterMark v-if="isShowWaterMark" style="position: fixed;" :text="'五环绿能 天同平台'" :fontSize="28" />
    <vue-office-docx
        :src="wordUrl"
        style="position: fixed;top: 50px;bottom: 0;left: 0;right: 0;"
        @error="errorHandler"
        @rendered="renderedHandler"
    ></vue-office-docx>
    <div class="loading-content" v-if="isLoading">
        <a-spin size="large" />
    </div>

    <!-- <template #viewer-prepend>
      <span @click="$emit('closePdf')" :id="'cursorHandToolId'">
          <iconpark-icon class="close-icon" name="cha"></iconpark-icon>
      </span>
    </template> -->
</template>
<script setup>
    // import { computed, ref, reactive, onBeforeMount, onMounted } from 'vue';
    // import WaterMark from '@/components/waterMark/WaterMark.vue';
    // import { useOssUpload } from '@/components/ossClient/modifytUpload.js';
    // import { guideReportPath, pdfViewConfigurationPath } from '@/assets/js/static.js';
    // import VueOfficeDocx from '@vue-office/docx';
    // //引入相关样式
    // import '@vue-office/docx/lib/index.css';
    // const isLoading = ref(false);
    // const isShowWaterMark = ref(false);
    // const wordUrl = ref('');
    // onBeforeMount(() => {
    //     if (sessionStorage.getItem('wordReportObjectKey')) {
    //         isLoading.value = true;
    //         const ossUpload = useOssUpload();
    //         // 根据短路径换成长路经
    //         // const path = decodeURIComponent('template/%E5%8D%8E%E8%83%BD%E6%96%B0%E8%83%BD%E6%BA%90%E5%B1%B1%E8%A5%BF%E5%88%86%E5%85%AC%E5%8F%B8%E5%A4%A9%E9%95%87%E6%89%A9%E5%AE%B9%E9%A3%8E%E7%94%B5%E9%A1%B9%E7%9B%AE%E5%8F%AF%E7%A0%94%E6%8A%A5%E5%91%8A%EF%BC%88%E5%A4%96%E5%AE%A1%E4%BF%AE%E6%94%B9%E7%89%88%EF%BC%89.pdf')
    //         const path = decodeURIComponent(sessionStorage.getItem('wordReportObjectKey'));
    //         ossUpload.getFileUrl(path).then((res) => {
    //             console.log('wordUrl', res);
    //             wordUrl.value = res;
    //         });
    //     } else {
    //         wordUrl.value = guideReportPath;
    //     }
    // });
    // const renderedHandler = () => {
    //     console.log('渲染完成');
    //     isLoading.value = false;
    //     isShowWaterMark.value = true;
    // };
    // const errorHandler = () => {
    //     console.log('渲染失败');
    //     isLoading.value = false;
    // };
    // onMounted(() => {});
    // // emitted only once when Pdfjs library is binded to vue component
    // // Can be used to set Pdfjs config before pdf document opening.
    // // function afterCreated (pdfApp: any) {
    // //   console.log('afterCreated pdfApp:', pdfApp)
    // // }
    // // emitted when pdf is opened but pages are not rendered
    // // function openHandler (pdfApp: any) {
    // //   console.log('open pdfApp:', pdfApp)
    // // }
    // const emit = defineEmits(['loaded']);
    // // emitted when pdf document pages are rendered. Can be used to set default pages scale
    // function pagesRendered(pdfApp) {
    //     emit('loaded', pdfApp);
    // }
    // const closePdf = () => {
    //     console.log('关闭预览');
    // };
</script>
<template>
    <!-- <link rel="resource" type="application/l10n" :href="pdfViewConfigurationPath" />
    <header class="pdf-header">
        <div class="head-logo">
            <img src="@/assets/img/login/login-logo.png" alt="" />
            <img style="height: 24px; margin-left: 12px" src="@/assets/img/head/guoqi.png" alt="" />
        </div>
    </header>
    <WaterMark v-if="isShowWaterMark" style="position: fixed;" :text="'五环绿能 天同平台'" :fontSize="28" />
    <vue-office-docx
        :src="wordUrl"
        style="position: fixed;top: 50px;bottom: 0;left: 0;right: 0;"
        @error="errorHandler"
        @rendered="renderedHandler"
    ></vue-office-docx>
    <div class="loading-content" v-if="isLoading">
        <a-spin size="large" />
    </div> -->

    <!-- <template #viewer-prepend>
      <span @click="$emit('closePdf')" :id="'cursorHandToolId'">
          <iconpark-icon class="close-icon" name="cha"></iconpark-icon>
      </span>
    </template> -->
</template>
<style lang="less" scoped>
    .loading-content {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100vh;
        background-color: rgba(255, 255, 255, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
    }
    .pdf-header {
        position: fixed;
        left: 0;
        right: 0;
        height: 50px;
        z-index: 999999;
        box-shadow: 0px 2px 8px 0px rgba(201, 201, 201, 0.5);
        background-color: #fff;
        display: flex;
        align-items: center;
        .head-logo {
            display: flex;
            align-items: center;
            margin-left: 24px;
            img {
                height: 34px;
            }
            span {
                color: #293462;
                font-size: 14px;
                font-weight: 600;
                position: relative;
                flex: none;
                max-width: 180px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                padding-left: 18px;
                &::after {
                    content: '';
                    position: absolute;
                    width: 4px;
                    height: 4px;
                    border-radius: 100%;
                    top: 0;
                    bottom: 0;
                    margin: auto;
                    left: 8px;
                    background: #293462;
                }
            }
        }
    }
    @themeColor: #f5f5f5;
    .vuePdfApp {
        -webkit-user-select: none; /* Chrome和Safari中有效 */
        -moz-user-select: none; /* Firefox中有效 */
        -ms-user-select: none; /* IE10+中有效 */
        user-select: none; /* 其他浏览器中有效 */
        position: fixed;
        left: 0;
        right: 0;
        top: 50px;
        bottom: 0;
        z-index: 99;
    }
    :deep(*) {
        box-sizing: content-box;
    }
    // 定制化主题色
    .pdf-app.dark {
        --pdf-app-background-color: rgb(83, 86, 89);
        --pdf-sidebar-content-color: rgb(51, 54, 57);
        --pdf-toolbar-sidebar-color: #24364e;
        --pdf-toolbar-color: rgb(50, 54, 57);
        --pdf-loading-bar-color: #606c88;
        --pdf-loading-bar-secondary-color: @themeColor;
        --pdf-find-results-count-color: #d9d9d9;
        --pdf-find-results-count-font-color: #525252;
        --pdf-find-message-font-color: #a6b7d0;
        --pdf-not-found-color: #f66;
        --pdf-split-toolbar-button-separator-color: #fff;
        --pdf-toolbar-font-color: #d9d9d9;
        --pdf-button-hover-font-color: @themeColor;
        --pdf-button-toggled-color: #606c88;
        --pdf-horizontal-toolbar-separator-color: #fff;
        --pdf-input-color: #606c88;
        --pdf-input-font-color: #d9d9d9;
        --pdf-find-input-placeholder-font-color: @themeColor;
        --pdf-thumbnail-selection-ring-color: hsla(0, 0%, 100%, 0.15);
        --pdf-thumbnail-selection-ring-selected-color: rgb(147, 179, 242);
        --pdf-error-wrapper-color: #f55;
        --pdf-error-more-info-color: #d9d9d9;
        --pdf-error-more-info-font-color: #000;
        --pdf-overlay-container-color: rgba(0, 0, 0, 0.2);
        --pdf-overlay-container-dialog-color: #24364e;
        --pdf-overlay-container-dialog-font-color: #d9d9d9;
        --pdf-overlay-container-dialog-separator-color: #fff;
        --pdf-dialog-button-font-color: #d9d9d9;
        --pdf-dialog-button-color: #606c88;
        :deep(.thumbnail.selected > .thumbnailSelectionRing) {
            background-color: rgb(147, 179, 242);
        }
    }
    /* for light theme */
    .pdf-app.light {
        --pdf-app-background-color: #f5f5f9;
        --pdf-sidebar-content-color: #f5f5f9;
        --pdf-toolbar-sidebar-color: rgba(0, 0, 0, 0);
        --pdf-toolbar-color: #fefefe;
        --pdf-loading-bar-color: #125bba;
        --pdf-loading-bar-secondary-color: #666;
        --pdf-find-results-count-color: #35629e;
        --pdf-find-results-count-font-color: hsla(0, 0%, 100%, 0.87);
        --pdf-find-message-font-color: #333;
        --pdf-not-found-color: brown;
        --pdf-split-toolbar-button-separator-color: #666;
        --pdf-toolbar-font-color: rgb(68, 68, 68);
        --pdf-button-hover-font-color: #333;
        --pdf-button-toggled-color: #fff;
        --pdf-horizontal-toolbar-separator-color: #000;
        --pdf-input-color: #393939;
        --pdf-input-font-color: #fff;
        --pdf-find-input-placeholder-font-color: #666;
        --pdf-thumbnail-selection-ring-color: hsla(208, 7%, 46%, 0.7);
        --pdf-thumbnail-selection-ring-selected-color: #fff;
        --pdf-error-wrapper-color: #f55;
        --pdf-error-more-info-color: #d9d9d9;
        --pdf-error-more-info-font-color: #000;
        --pdf-overlay-container-color: hsla(208, 7%, 46%, 0.7);
        --pdf-overlay-container-dialog-color: #6c757d;
        --pdf-overlay-container-dialog-font-color: #d9d9d9;
        --pdf-overlay-container-dialog-separator-color: #000;
        --pdf-dialog-button-font-color: #d9d9d9;
        --pdf-dialog-button-color: #fff;
        :deep(.thumbnail.selected > .thumbnailSelectionRing) {
            background-color: rgb(105, 105, 105);
        }
        :deep(.outlineItem) {
            margin-left: 0;
            a {
                padding: 6px 0 6px 6px;
                margin: 3px 0;
            }
            &:first-child {
                font-weight: bold;
                a {
                    padding-left: 0px;
                }
            }
        }
        :deep(#pageNumber) {
            margin-top: 5px;
        }
        :deep(.toolbarLabel) {
            margin-top: 4px;
            margin-left: 3px;
        }
        :deep(#findbarOptionsOneContainer .toolbarField) {
            margin: 12px 0;
            background-color: rgba(0, 0, 0, 0.2);
        }
        :deep(#findbarOptionsTwoContainer .toolbarField) {
            margin: 12px 0;
        }
        :deep(.page) {
            border: none;
            margin: 16px auto;
            // padding: 0 16px;
        }
    }
    #cursorHandToolId {
        position: absolute;
        left: 54px;
        top: 10px;
        z-index: 9999;
        color: #333;
        font-weight: bold;
        .close-icon {
            color: #333;
            cursor: pointer;
        }
    }
</style>
<style lang="less">
    .pdf-app .outlineItemToggler:before {
        top: 8px;
    }
    .pdf-app .outlineItem > a:hover {
        background-color: transparent !important;
    }
    .outlineItemToggler:hover {
        background-color: transparent;
    }
    .outlineItemToggler:hover,
    .outlineItemsHidden:hover {
        background-color: transparent !important;
    }
    .outlineItem:first-child a {
        padding-left: 6px !important;
        font-weight: normal !important;
    }
    .outlineItems {
        background-color: transparent !important;
    }
    .outlineItem a {
        background-color: transparent !important;
        &:hover {
            font-weight: bold !important;
        }
    }
    .pdf-app .outlineItemToggler:before {
        filter: brightness(0.5);
    }
    .pdf-app #thumbnailView {
        padding: 10px 30px 0 20px !important;
    }
    html[dir='ltr'] .pdf-app #outerContainer.sidebarOpen #sidebarContainer {
        left: 18px !important;
    }
    html[dir='ltr'] .pdf-app #toolbarViewerLeft {
        margin-left: 18px !important;
    }
</style>
