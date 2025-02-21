<template>
    <div class="style-home-content">
        <div class="home-banner">
            <div>
                <img src="../../../assets/img/home/light-title.png" alt="">
            </div>
            <div class="home-banner-content">
                自研光御AI，光伏前期项目可行性报告一键生成，自动解析地形图，规划道路线路，快速出表出图，操作简便，反馈迅速，<br />
准确性高，助力项目高效推进。
            </div>
        </div>
        <a-row :gutter="[18, 18]">
            <template v-for="(item, itemIndex) in paramsList">
                <a-col
                    :span="
                        paramsList.length == 2 || paramsList.length == 4 || paramsList.length == 1
                            ? 12
                            : 8
                    "
                >
                    <div
                        v-if="item.params !== 4"
                        class="style-home"
                        v-softDog="{
                            callback: reporting,
                            params: item.params,
                            packageType: PACKAGE_TYPE[item.type],
                        }"
                    >
                        <div class="style-home-left">
                            <img :src="item.bg" alt="" />
                            <div
                                class="style-home-left-title"
                                :class="
                                    paramsList.length == 2 ||
                                    paramsList.length == 4 ||
                                    paramsList.length == 1
                                        ? 'style-home-left-title'
                                        : 'style-home-left-title style-home-center-title'
                                "
                            >
                                <p>{{ item.title }}</p>
                                <span>{{ item.subTitle }}</span>
                                <div
                                    v-if="
                                        !(
                                            paramsList.length == 2 ||
                                            paramsList.length == 4 ||
                                            paramsList.length == 1
                                        )
                                    "
                                >
                                    <img class="wind-btn" :src="item.btn" alt="" />
                                </div>
                            </div>
                        </div>
                        <div
                            v-if="
                                paramsList.length == 2 ||
                                paramsList.length == 4 ||
                                paramsList.length == 1
                            "
                            class="style-home-right hove-bg"
                        >
                            <img class="wind-btn" :src="item.btn" alt="" />
                        </div>
                    </div>
                    <div v-else class="style-home" @click="reporting(item.params)">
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
            <a-col :span="12">
                <div class="style-home style-home-special">
                    <div class="style-home-left style-home-left-special">
                        <img src="@/assets/img/index/light-customer-special.png" alt="">
                        <div class="style-home-left-title">
                            <p>更多光御AI功能敬请期待！！</p>
                            <span class="special">小时级反馈</span>
                            <span class="special">一键生成可研</span>
                            <span class="special">无限修改报告</span>
                        </div>
                    </div>
                </div>
            </a-col>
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
    import projectPackage from '@/components/projectPackage/projectPackage.vue';
    import CurrentProject from '@/components/currentProject/CurrentProject.vue';
    import { PACKAGE_TYPE } from '@/assets/js/static.js';
    import { Modal } from 'ant-design-vue';

    import lightBg from '@/assets/img/index/light-bg.png';
    import lightBtnIcon from '@/assets/img/index/light-btn.png';

    const router = useRouter();
    const messageType = ref(4);
    const customInfos = ref();
    const isShowLoading = ref(false);
    const TipsDialogVisible = ref(false);
    const paramsList = ref([
        {
            params: 1,
            title: '一键生成光伏电场可行性研究报告',
            subTitle: '光伏电场',
            type: 'lightDefault',
            bg: lightBg,
            btn: lightBtnIcon,
        },
    ]);
    const reporting = useDebounceFn(async (paramsData) => {
        const findType = () => {
            const index = paramsList.value.findIndex((item) => item.params == paramsData);
            return paramsList.value[index].type;
        }
        if (paramsData == 4) {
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
        // 用户行为日志--创建项目
        gtag('event', 'create_project', {
            user_info_id: sessionStorage.getItem('userId'),
        });
        isShowLoading.value = true;
        // 进入前验证用户服务是否失效，失效给出相应提示
        const params = {
            companyId: sessionStorage.getItem('userId'),
            itemType: PACKAGE_TYPE[findType()], // 字符串类型 1风电可研 2AI找风资源
        };
        try {
            const data = await checkPackageEffective(params, paramsData);
            if (data && data.code == 200) {
                sessionStorage.setItem('isInitiate', data.data.isInitiate);
                if (data.data.isInitiate) {
                    // 可以去创建模板
                    let path = '';
                    switch (paramsData) {
                        case 1:
                            path = '/light/create';
                            break;
                        case 2:
                            path = '/light/createAuto';
                            break;
                        case 3:
                            path = '/light/createProposal';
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
    .style-home-right-flex {
        display: flex;
        align-items: top;
        img {
            height: 25px;
            &:last-child {
                height: 12px;
                margin-left: 8px;
                margin-top: -6px;
            }
        }
    }
</style>
