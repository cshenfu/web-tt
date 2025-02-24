<template>
    <div class="weather-home-content">
        <div class="weather-map-template">
            
            <cesiumMap></cesiumMap>
        </div>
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

    import cesiumMap from '@/components/polyMap/cesiumMap.vue';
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
                    // let path = type ==1?'/weatherAI/create':'/weatherAI/createAuto';
                    let path = '';
                    switch (type) {
                        case 1:
                            path = '/weatherAI/create';
                            break;
                        case 2:
                            path = '/weatherAI/createAuto';
                            break;
                        case 3:
                            path = '/weatherAI/createProposal';
                            break;
                        case 4:
                            path = '/weatherAI/create';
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
