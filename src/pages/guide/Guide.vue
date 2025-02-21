<template>
    <header class="pdf-header">
        <div class="head-logo">
            <img src="@/assets/img/login/login-logo.png" alt="" />
            <span>平台使用帮助</span>
        </div>
    </header>
    <div class="guide-content">
        <div class="guide-menu">
            <ul>
                <li
                    v-for="(item, itemIndex) in menus"
                    :class="item.img ? 'spective' : ''"
                    @click="item.img ? null : smollScroll(item.name)"
                >
                    <img v-if="item.img" :src="item.img" alt="" />
                    <span v-else>{{ item.name }}</span>
                </li>
            </ul>
        </div>
        <div class="guide-main">
            <template v-for="item in menus">
                <template v-if="!item.img">
                    <header :id="item.name ? item.name : ''">
                        {{ item.name }}
                    </header>
                    <div class="guide-video">
                        <div
                            class="video-item"
                            v-for="subItem in item['children']"
                            @click.stop="showVideoEvent(subItem)"
                        >
                            <img v-if="item.bg" :src="item.bg" alt="" />
                            <div>
                                <h4>{{ item.name }}</h4>
                                <h2>{{ subItem.name }}</h2>
                            </div>
                        </div>
                    </div>
                </template>
            </template>
        </div>
        <a-modal wrapClassName="guide-modal" :closable="false" v-model:open="visible" title="" :footer="null" :width="800" centered>
            <video
                style="width: 100%"
                controls
                autoplay
                loop
                muted
                :src="currentData?.video"
            ></video>
        </a-modal>
    </div>
</template>
<script setup>
    import { h, ref } from 'vue';
    import windImg from '@/assets/img/head/wind.png';
    import lightImg from '@/assets/img/head/light.png';
    import windBG1 from '@/assets/img/index/wind-bg.png';
    import windBG2 from '@/assets/img/index/wind-auto-bg.png';
    import { Modal } from 'ant-design-vue';
    const showVideo = ref(false);
    const videoRef = ref(null);
    const visible = ref(false);
    const currentData = ref(null);
    const menus = ref([
        {
            name: '登录及密码',
            children: [
                {
                    name: '平台登录',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
                {
                    name: '密码修改',
                    video: 'https://www.goldwind.com/cn/assets/videos/heading.cc0ca6b.mp4',
                },
            ],
        },
        {
            img: windImg,
        },
        {
            name: '一键风电可研',
            bg: windBG1,
            children: [
                {
                    name: '创建项目',
                    video: 'https://www.goldwind.com/cn/assets/videos/heading.f7e6410.mp4',
                },
                {
                    name: '调整项目',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
                {
                    name: '一键优化收益率',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
                {
                    name: '历史版本查看',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
                {
                    name: '删除项目',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
                {
                    name: '预览报告',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
                {
                    name: '下载报告',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
            ],
        },
        {
            name: 'AI找风资源',
            bg: windBG2,
            children: [
                {
                    name: '创建项目',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
                {
                    name: '调整项目',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
                {
                    name: '一键优化收益率',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
                {
                    name: '历史版本查看',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
            ],
        },
        {
            img: lightImg,
        },
        {
            name: '项目建议书',
            children: [
                {
                    name: '创建项目',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
                {
                    name: '调整项目',
                },
            ],
        },
        {
            name: '一键光伏可研',
            children: [
                {
                    name: '创建项目',
                    video: 'https://whln.obs.cn-north-4.myhuaweicloud.com/template/website.mp4',
                },
                {
                    name: '调整项目',
                },
            ],
        },
    ]);
    const smollScroll = (id) => {
        document.getElementById(id).scrollIntoView({
            behavior: 'smooth',
            inline: 'center',
        });
    };
    const showVideoEvent = (val) => {
        currentData.value = val;
        visible.value = true;
        // Modal.info({
        //     title: 'This is a notification message',
        //     content: videoRef.value,
        //     onOk() {
        //         console.log('ok');
        //         showVideo.value = false;
        //     },
        // });
    };
</script>
<style scoped lang="scss">
    .pdf-header {
        position: fixed;
        left: 0;
        right: 0;
        height: 50px;
        z-index: 9;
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
                font-family:
                    PingFangSC,
                    PingFang SC;
                color: #036b64;
                font-size: 14px;
                line-height: 15px;
                font-weight: 500;
                position: relative;
                padding-left: 8px;
                margin-left: 8px;
                border-left: 1px solid #d2e2e1;
            }
        }
    }
    .guide-content {
        padding-top: 50px;
        display: flex;
        align-items: stretch;
        height: 100vh;
        overflow: hidden;
        .guide-menu {
            flex: none;
            width: 150px;
            padding: 10px;
            background: #fff;
            flex: none;
            height: calc(100vh - 50px);
            li {
                height: 40px;
                display: flex;
                align-items: center;
                font-family:
                    PingFangSC,
                    PingFang SC;
                font-weight: 400;
                font-size: 14px;
                cursor: pointer;
                line-height: 14px;
                text-align: left;
                font-style: normal;
                padding-left: 14px;
                color: #363b4d;
                img {
                    height: 14px;
                }
                &.spective {
                    cursor: auto;
                }

                &:not(.spective):hover,
                &.active {
                    background: #f2f7f7;
                    font-weight: 500;
                    color: #036b64;
                    backdrop-filter: blur(10px);
                }
            }
        }
        .guide-main {
            flex: 1;
            background-color: #f5f6fa;
            padding: 0 16px;
            overflow-y: auto;
            header {
                height: 14px;
                font-family:
                    PingFangSC,
                    PingFang SC;
                font-weight: 500;
                font-size: 18px;
                color: #3d435d;
                line-height: 14px;
                text-align: left;
                font-style: normal;
                background: url(@/assets/img/vertical.png) no-repeat;
                background-position: left center;
                background-size: 4px 16px;
                margin: 9px 0 21px 0;
                padding-left: 12px;
                &:first-child {
                    margin-top: 25px;
                }
            }
            .guide-video {
                display: flex;
                flex-wrap: wrap;
                .video-item {
                    width: 238px;
                    height: 124px;
                    background: #ffffff;
                    border-radius: 4px;
                    margin: 0px 16px 16px 0;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    transition: all 0.3s;
                    background-position: left center;
                    background-repeat: no-repeat;
                    position: relative;
                    > div {
                        text-align: center;
                        transition: all 0.3s;
                        h4 {
                            height: 14px;
                            font-family:
                                PingFangSC,
                                PingFang SC;
                            font-weight: 400;
                            font-size: 14px;
                            color: #7c8294;
                            line-height: 14px;
                            font-style: normal;
                        }
                        h2 {
                            height: 22px;
                            font-family:
                                PingFangSC,
                                PingFang SC;
                            font-weight: 600;
                            font-size: 16px;
                            color: #363b4d;
                            line-height: 22px;
                            font-style: normal;
                            margin-top: 16px;
                        }
                    }
                    > img {
                        position: absolute;
                        height: 100%;
                        opacity: 0.4;
                        left: 0;
                    }
                    &:hover {
                        box-shadow: 0px 2px 8px 0px rgba(201, 201, 201, 0.5);
                        cursor: pointer;
                        background: url(@/assets/img/guide-item-bg.png) no-repeat;
                        background-size: cover;
                        background-position: center;
                        > div {
                            margin-left: 80px;
                        }
                        > img {
                            opacity: 0;
                        }
                    }
                }
            }
        }
        
    }
    .video-scroll {
        background: #363b4d;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 999999;
        overflow: hidden;
        video {
            width: 100%;
            height: 100%;
            background-color: #363b4d;
        }
    }
    .guide-modal{
        :deep(.ant-modal .ant-modal-close) {
            background: #fff !important;
        }
    }
    .ant-modal-close{
        background-color: #fff;
    }
    
</style>
