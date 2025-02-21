<template>
    <div class="style-home-content">
        <div class="home-banner">
            <div>
                <img src="../../../assets/img/home/wind-title.png" alt="">
            </div>
            <div class="home-banner-content">
                自研风范AI，风电前期项目一键生成报告，含风资源分析、布机及可行性研究，自动解析地形图、气象数据，规划道路，<br />出图快准，操作简便，小时级反馈。
            </div>
        </div>
        <a-row :gutter="[18, 18]">
            <template v-for="(item, itemIndex) in paramsList">
                <a-col :span="paramsList.length == 2 || paramsList.length == 4 ? 12 : 8">
                    <!-- <div v-if="item.params !== 4"
                        class="style-home"
                        v-softDog="{
                            callback: reporting,
                            params: item.params,
                            packageType: PACKAGE_TYPE[item.type],
                        }"
                    > -->
                    <div v-if="item.params !== 4"
                        class="style-home"
                        @click="reporting(item.params, item.mode)"
                    >
                        <div class="style-home-left">
                            <img :src="item.bg" alt="" />
                            <div
                                class="style-home-left-title"
                                :class="
                                    paramsList.length == 2 || paramsList.length == 4
                                        ? 'style-home-left-title'
                                        : 'style-home-left-title style-home-center-title'
                                "
                            >
                                <p>{{ item.title }}</p>
                                <span>{{ item.subTitle }}</span>
                                <div v-if="!(paramsList.length == 2 || paramsList.length == 4)">
                                    <img class="wind-btn" :src="item.btn" alt="" />
                                </div>
                            </div>
                        </div>
                        <div
                            v-if="paramsList.length == 2 || paramsList.length == 4"
                            class="style-home-right hove-bg"
                        >
                            <img class="wind-btn" :src="item.btn" alt="" />
                        </div>
                    </div>
                    <div v-else
                        class="style-home"
                        @click="reporting(item.params, item.mode)"
                    >
                        <div class="style-home-left">
                            <img :src="item.bg" alt="" />
                            <div
                                class="style-home-left-title"
                                :class="
                                    paramsList.length == 2 || paramsList.length == 4
                                        ? 'style-home-left-title'
                                        : 'style-home-left-title style-home-center-title'
                                "
                            >
                                <p>{{ item.title }}</p>
                                <span>{{ item.subTitle }}</span>
                                <div v-if="!(paramsList.length == 2 || paramsList.length == 4)">
                                    <img class="wind-btn" :src="item.btn" alt="" />
                                </div>
                            </div>
                        </div>
                        <div
                            v-if="paramsList.length == 2 || paramsList.length == 4"
                            class="style-home-right hove-bg"
                        >
                            <img class="wind-btn" :src="item.btn" alt="" />
                        </div>
                    </div>
                </a-col>
            </template>
        </a-row>
        <!-- <current-project></current-project> -->
    </div>
    <projectPackage
        :TipsDialogVisible="TipsDialogVisible"
        :messageType="messageType"
        @changeShowKey="TipsDialogVisible = false"
    ></projectPackage>
</template>

<script setup>
    // 生成报告
    import { useDebounceFn } from '@vueuse/core';
    import { onMounted, ref, h } from 'vue';
    import { useRouter } from 'vue-router';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    import projectPackage from '../../../components/projectPackage/projectPackage.vue';
    import CurrentProject from '@/components/currentProject/CurrentProject.vue';
    import { PACKAGE_TYPE } from '@/assets/js/static.js';
    import { Modal } from 'ant-design-vue';

    import windBg from '@/assets/img/index/wind-bg.png';
    import concentrateBg from '@/assets/img/index/concentrate-bg.png';
    import windBtnIcon from '@/assets/img/index/wind-btn.png';

    import autoBg from '@/assets/img/index/wind-auto-bg.png';
    import autoBtnIcon from '@/assets/img/index/wind-auto-btn.png';

    import proposalBg from '@/assets/img/index/proposal-bg.png';
    import proposalBtnIcon from '@/assets/img/index/proposal-btn.png';

    import exploreBg from '@/assets/img/index/explore-bg.png';
    import exploreBtnIcon from '@/assets/img/index/explore-btn.png';
    
    import usePublicDataStore from '@/pinia/modules/public';
    const publicDataStore = usePublicDataStore()
    console.log('---数据---', publicDataStore);
    const router = useRouter();
    const messageType = ref(4);
    const customInfos = ref();
    const isShowLoading = ref(false);
    const TipsDialogVisible = ref(false);
    const paramsList = ref([
        {
            params: 1,
            title: '一键风电可研（集中式）',
            subTitle: '支持220kV、110kV接入方案',
            type: 'default',
            bg: concentrateBg,
            btn: windBtnIcon,
            mode: 1
        },
        {
            params: 4,
            title: '一键风电可研（分散式）',
            subTitle: '支持35kV、10kV接入方案',
            type: 'default',
            bg: windBg,
            btn: windBtnIcon,
            mode: 2
        },
        {
            params: 2,
            title: 'AI找风资源',
            subTitle: '风机自动选址及发电量计算',
            type: 'auto',
            bg: autoBg,
            btn: autoBtnIcon,
        },
        {
            params: 3,
            title: '项目建议书',
            subTitle: '陆上风电场',
            type: 'proposal',
            bg: proposalBg,
            btn: proposalBtnIcon,
        },
        {
            params: 5,
            title: '现场踏勘服务',
            subTitle: '全国陆上风电场，1万元/人 · 次（5日以内）',
            type: 'exploration',
            bg: exploreBg,
            btn: exploreBtnIcon,
        },
    ]);
    const reporting = useDebounceFn(async (type, mode) => {
        if (type == 5) {
            // 现场踏勘服务弹出提示
            Modal.info({
                width: 400,
                title: '服务咨询',
                icon: null,
                autoFocusButton: null,
                content: h(
                    'div',
                    {
                        class: 'softdog-modal-content',
                    },
                    [
                        h('p', '现场踏勘服务咨询及购买请联系：'),
                        h(
                            'p',
                            {
                                class: 'softdog-modal-description',
                            },
                            [
                                '',
                                h('div', [
                                    '屈经理：',
                                    h(
                                        'span',
                                        {
                                            class: 'self-bar',
                                        },
                                        '155-6259-8617',
                                    ),
                                ]),
                            ],
                        ),
                    ],
                ),
            });
            return;
        }
        if (mode) {
            publicDataStore.createProjectMode = mode; // 1集中式 2分散式
        }
        // 用户行为日志--创建项目
        gtag('event', 'create_project', {
            user_info_id: sessionStorage.getItem('userId'),
        });
        isShowLoading.value = true;
        // 进入前验证用户服务是否失效，失效给出相应提示
        const params = {
            companyId: sessionStorage.getItem('userId'),
            itemType: type, // 字符串类型 1风电可研 2AI找风资源
        };
        try {
            const data = await checkPackageEffective(params, PACKAGE_TYPE.default);
            if (data && data.code == 200) {
                sessionStorage.setItem('isInitiate', data.data.isInitiate);
                if (data.data.isInitiate) {
                    // 可以去创建模板
                    // let path = type ==1?'/styleAI/create':'/styleAI/createAuto';
                    let path = '';
                    switch (type) {
                        case 1:
                            path = '/styleAI/create';
                            break;
                        case 2:
                            path = '/styleAI/createAuto';
                            break;
                        case 3:
                            path = '/styleAI/createProposal';
                            break;
                        case 4:
                            path = '/styleAI/create';
                            break;
                        default:
                            break;
                    }
                    router.push({
                        path: path,
                    });
                } else {
                    if (data.data.notInitiateType) {
                        messageType.value = data.data.notInitiateType;
                        TipsDialogVisible.value = true;
                    }
                }
                isShowLoading.value = false;
            } else {
                isShowLoading.value = false;
            }
        } catch (error) {
            isShowLoading.value = false;
        }
        // 验证服务有效情况
    }, 300);
    onMounted(() => {
        if (sessionStorage.getItem('customerInfo')) {
            customInfos.value = JSON.parse(sessionStorage.getItem('customerInfo'));
        }
    });
</script>
<style scoped lang="scss">
    @import './home.scss';
</style>
