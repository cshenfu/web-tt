<template>
    <div class="platform-banner">
        <img src="@/assets/img/home/weather-bg.png" alt="" />
        <div class="platform-banner-content">
            <img src="@/assets/img/head/tiantong.png" alt="" />
            <p
                >天同平台利用自研AI技术能力，为新能源工程前期及设计各个业务场景提供专业的工具，具有智能、简单、便捷、专业的特点，<br />主要包括风电设计工具集、光伏设计工具集、气象精灵平台。</p
            >
        </div>
    </div>
    <div class="platform-grid">
        <a-row justify="space-between" :gutter="24">
            <a-col :span="8">
                <div class="gutter-box">
                    <div class="gutter-box-header">
                        <img src="@/assets/img/index/wind-tool-icon.png" alt="" />
                        风电设计工具集
                    </div>
                    <a-row justify="space-between" :gutter="16">
                        <a-col :span="12" v-for="item in windTool">
                            <div
                                class="gutter-box-item"
                                :class="item.disabled ? 'gutter-box-item-disabled' : ''"
                                @click="handleToolClick(item)"
                                >{{ item.name }}</div
                            >
                        </a-col>
                    </a-row>
                </div>
            </a-col>
            <a-col :span="8"
                ><div class="gutter-box">
                    <div class="gutter-box-header">
                        <img src="@/assets/img/index/light-tool-icon.png" alt="" />光伏设计工具集
                    </div>
                    <a-row justify="space-between" :gutter="16">
                        <a-col :span="12" v-for="item in lightTool">
                            <div
                                class="gutter-box-item"
                                :class="item.disabled ? 'gutter-box-item-disabled' : ''"
                                @click="handleToolClick(item)"
                                >{{ item.name }}</div
                            >
                        </a-col>
                    </a-row>
                </div>
            </a-col>
            <a-col :span="8">
                <div class="gutter-box gutter-box-flex-column">
                    <div class="gutter-box-header">
                        <img src="@/assets/img/index/weather-tool-icon.png" alt="" />气象精灵平台
                    </div>
                    <div class="gutter-box-desc">
                        气象精灵平台是一款面向风电场选址与资源评估场景打造的智能化气象数据服务工具，充分融合最新的AI模型能力与行业专业算法，为新能源项目提供精准、高效的风资源支撑。主要功能包括风资源图谱，提供气象精灵数据、ERA5中尺度数据下载服务。
                    </div>
                    <button class="gutter-box-button" @click="goJump('/weatherAI/home', null, 'weatherDownload')">
                        去使用
                    </button>
                </div>
            </a-col>
        </a-row>
    </div>
    <projectPackage
        :TipsDialogVisible="TipsDialogVisible"
        :messageType="messageType"
        @changeShowKey="TipsDialogVisible = false"
    ></projectPackage>
    <img
        style="position: fixed; bottom: 48px; left: 50%; height: 24px; margin-left: -20px"
        src="@/assets/img/head/guoqi.png"
        alt=""
    />
</template>
<script setup>
    import { ref, computed, watch, onMounted, onBeforeMount } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { PACKAGE_TYPE_TT } from '@/assets/js/static';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    import { copyPrice } from '@/api/modules/sourceData/estimateProject.js'
    import projectPackage from '@/components/projectPackage/projectPackage.vue';
    import eventBus from '@/utils/eventBus';
    import { isWithinDateRange } from '@/utils/isWithinDateRange.js';
    // antd message 提示
    import { message } from 'ant-design-vue';

    const route = useRoute();
    const router = useRouter();
    const TipsDialogVisible = ref(false);
    const messageType = ref(4);
    const isDevelopment = ref(process.env.NODE_ENV === 'development');
    const windTool = ref([
        {
            name: 'AI测风塔分析',
            path: '/platform/windProject',
            itemType: PACKAGE_TYPE_TT['anemometer'],
            fromType: 'anemometer'
        },
        {
            name: '风电场选址',
            // disabled: true,
        },
        {
            name: '技经概算',
            // disabled: true,
            path: '/costEstimate/windProject',
            itemType: PACKAGE_TYPE_TT['costEstimate'],
            fromType: 'costEstimate'
        },
        {
            name: '财务评价',
            // disabled: true,
            path: '/financeEval/windProject',
            itemType: PACKAGE_TYPE_TT['financeEval'],
            fromType: 'financeEval',
        },
        {
            name: 'AI智能选址',
            disabled: true,
        },
        {
            name: 'AI集电线路设计',
            disabled: true,
        },
        {
            name: 'AI道路设计',
            path: '/roadPlan/home',
            itemType: PACKAGE_TYPE_TT['roadPlan'],
            fromType: 'roadPlan',
            disabled: true,
        },
        {
            name: 'AI升压站选址',
            disabled: true,
        },
    ]);
    const lightTool = ref([
        {
            name: '光伏总平面布置',
            disabled: true,
        },
        {
            name: 'AI道路设计',
            disabled: true,
        },
        {
            name: 'AI集电线路设计',
            disabled: true,
        },
        {
            name: 'AI升压站选址',
            disabled: true,
        },
    ]);

    // 封装工具点击事件
    const handleToolClick = async (item) => {
        // 禁用项直接返回
        if (item.disabled) return;

        // 判断是否是技经概算
        if (item.name === '技经概算') {
            try {
                // 调用copyPrice无参接口
                const res = await copyPrice();
                // 返回非200 报错提示
                if (res.code !== 200) {
                    message.error(res.msg || '复制价格接口调用失败，请稍后重试');
                    return;
                }
                // 200成功，继续跳转逻辑
            } catch (err) {
                // 接口异常捕获
                message.error('复制价格接口请求异常，请检查网络');
                return;
            }
        }

        // 原有跳转逻辑
        goJump(item.path, item.itemType, item.fromType);
    };

    const goJump = async (path, type, fromType) => {
        // 用户行为日志--创建项目
        gtag('event', 'create_project', {
            user_info_id: sessionStorage.getItem('userId'),
        });
        if (await isWithinDateRange()) {
            return false;
        }
        if (type) {
            // 进入前验证用户服务是否失效，失效给出相应提示
            const params = {
                companyId: sessionStorage.getItem('userId'),
                itemType: type, // 字符串类型 1风电可研 2AI找风资源
            };
            const data = await checkPackageEffective(params, type);
            if (data && data.code == 200) {
                sessionStorage.setItem('isInitiate', data.data.isInitiate);
                if (data.data.isInitiate) {
                    path && router.push({ path: path, query: {fromType: fromType} });
                } else {
                    if (data.data.notInitiateType && data.data.notInitiateType != 6) {
                        messageType.value = data.data.notInitiateType;
                        TipsDialogVisible.value = true;
                    }
                }
            }
        } else {
            path && router.push({ path: path, query: {fromType: fromType} });
        }
    };
    onBeforeMount(() => {
        window.addEventListener('message', (e) => {
            console.log('收到消息：' + e.data);
            if (e.data) {
                const sessionStorageData = JSON.parse(e.data);
                for (const key in sessionStorageData) {
                    if (Object.hasOwnProperty.call(sessionStorageData, key)) {
                        const element = sessionStorageData[key];
                        sessionStorage.setItem(key, element);
                    }
                }
                eventBus.emit('updateUserInfo', sessionStorage.getItem('userName'));
            }
        });
        if (route.query.origin) {
            console.log('五环平台过来的');
            window.opener.postMessage('weather', '*');
        }
        if (route.query.info) {
            const sessionStorageData = JSON.parse(route.query.info);
            for (const key in sessionStorageData) {
                if (Object.hasOwnProperty.call(sessionStorageData, key)) {
                    const element = sessionStorageData[key];
                    sessionStorage.setItem(key, element);
                }
            }
            router.replace({
                path: router.currentRoute.value.fullPath,
                query: {},
            })
            eventBus.emit('updateUserInfo', sessionStorage.getItem('userName'));
        }
    });
</script>
<style scoped lang="scss">
    .platform-banner {
        position: relative;
        margin-left: 20px;
        margin-right: 20px;
        margin-top: 8px;
        img {
            width: 100%;
        }
        .platform-banner-content {
            position: absolute;
            left: 64px;
            right: 0;
            bottom: 0;
            top: 0;
            display: flex;
            flex-direction: column;
            justify-content: center;
            color: #ffffff;
            img {
                height: 26px;
                width: 114px;
                margin-bottom: 16px;
            }
            p {
                line-height: 26px;
                font-size: 14px;
            }
        }
    }
    .platform-grid {
        margin-left: 20px;
        margin-right: 20px;
    }
    .gutter-box {
        background: linear-gradient(180deg, #d1ecff 0%, #f0f9ff 11%, #fefeff 100%);
        box-shadow: 0px 0px 6px 6px rgba(235, 235, 235, 0.1);
        border-image: linear-gradient(180deg, rgba(203, 234, 255, 1), rgba(255, 255, 255, 1)) 1 1;
        border-radius: 4px;
        padding: 24px 28px 32px 28px;
        height: 420px;
        margin-top: 24px;
        .gutter-box-header {
            margin-bottom: 12px;
            font-size: 18px;
            font-weight: 600;
            color: #363b4d;
            display: flex;
            align-items: center;
            img {
                height: 44px;
                margin-right: 14px;
            }
        }
        .gutter-box-item {
            background: #e7f2fa;
            border-radius: 4px;
            height: 56px;
            text-align: center;
            font-size: 14px;
            line-height: 56px;
            margin-top: 22px;
            transition: all 0.1s;
            cursor: pointer;
            font-weight: 500;
            &:hover {
                background: linear-gradient(90deg, #2883ff 0%, #2bb7ff 100%);
                color: #ffffff;
            }
        }
        .gutter-box-item-disabled {
            cursor: not-allowed;
            opacity: 0.5;
            &:hover {
                background: #e7f2fa;
                color: #363b4d;
            }
        }
        .gutter-box-desc {
            color: #7c8294;
            line-height: 30px;
            text-align: justify;
            font-size: 14px;
            margin-top: 22px;
        }
        .gutter-box-button {
            width: 247px;
            height: 40px;
            background: #e7f2fa;
            border-radius: 4px;
            border: none;
            margin-top: auto;
            margin-left: auto;
            margin-right: auto;
            cursor: pointer;
            color: #363b4d;
            font-weight: 500;
            &:hover {
                background: linear-gradient(90deg, #2883ff 0%, #2bb7ff 100%);
                color: #ffffff;
            }
        }
    }
    .gutter-box-flex-column {
        display: flex;
        flex-direction: column;
    }
</style>