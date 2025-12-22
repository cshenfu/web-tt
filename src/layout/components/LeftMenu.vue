<template>
    <a-layout-sider
        width="60"
        :style="siderStyle"
        collapsible
        v-model:collapsed="collapsed"
        :trigger="null"
        collapsedWidth="70"
    >
        <a-menu
            @select="onSelectMenuEvent"
            mode="inline"
            v-model:selectedKeys="selectedKeys"
            :collapsed="collapsed"
            style="margin-top: 32px"
        >
            <a-menu-item
                :key="item.path"
                v-for="item in leftMenuDataForOrigin.length
                    ? leftMenuDataForOrigin
                    : getLeftMenuData"
            >
                <template #icon>
                    <iconpark-icon
                        :size="20"
                        :name="
                            item.path === leftMenuActiveIndex
                                ? item.meta.iconActive
                                : item.meta.icon
                        "
                        class="left-icon"
                        :style="{ color: item.path === leftMenuActiveIndex ? '#0389EA' : '#666' }"
                    ></iconpark-icon>
                </template>
                <span :style="{ color: item.path === leftMenuActiveIndex ? '#0389EA' : 'rgb(102, 102, 102)', 'font-weight': 'normal' }">{{ item.meta.title }}</span>
            </a-menu-item>
        </a-menu>
        <!-- <div class="handle-collapsed" @click="collapsed = !collapsed">
            <iconpark-icon v-if="collapsed" name="caidanzhankai"></iconpark-icon>
            <iconpark-icon v-else name="caidanshouqi"></iconpark-icon>
        </div> -->
    </a-layout-sider>
    <projectPackage
        :TipsDialogVisible="TipsDialogVisible"
        :messageType="messageType"
        @changeShowKey="TipsDialogVisible = false"
    ></projectPackage>
</template>

<script setup>
        import { ref, reactive, watch, onBeforeMount, onMounted, onBeforeUnmount, computed } from 'vue';
        import { useRoute, useRouter } from 'vue-router';
        import usePublicDataStore from '@/pinia/modules/public';
        import { routes } from '@/router/config';
        import { PACKAGE_TYPE_TT_LEFTMENU, PACKAGE_TYPE_TT } from '@/assets/js/static';
        import { checkPackageEffective } from '@/api/modules/reportIndex.js';
        import projectPackage from '@/components/projectPackage/projectPackage.vue';
        import { isWithinDateRange } from '@/utils/isWithinDateRange.js';
        const TipsDialogVisible = ref(false);
        const messageType = ref(4);
        const collapsed = ref(false);
        const selectedKeys = ref([]);
        const siderStyle = {
            height: 'calc(100vh - 50px)',
            textAlign: 'left',
            color: '#363B4D',
            backgroundColor: 'transparent',
            // boxShadow: '0px 0px 6px 6px rgba(235,235,235,0.3)',
            overflow: 'auto',
        };
        const publicDataStore = usePublicDataStore();
        const route = useRoute();
        const router = useRouter();
        // 左侧菜单
        const leftMenuDataForOrigin = ref([]);
        // 选中的菜单
        const leftMenuActiveIndex = ref();
        // 计算出菜单
        const getLeftMenuData = computed(() => {
            publicDataStore.headActiveKey = route.meta?.parentActiveKey;
            let activeKeyRoutes = [];
            let leftMenuData = [];
            if (publicDataStore.headActiveKey && publicDataStore.headActiveKey !== -1) {
                // activeKeyRoutes = findActiveKeyRoutes(
                //     routes[0]['children'],
                //     publicDataStore.headActiveKey,
                // );
                // 天同平台菜单固定
                activeKeyRoutes = findActiveKeyRoutes(
                    routes[0]['children'],
                    'platform',
                );
                if (activeKeyRoutes) {
                    leftMenuData = activeKeyRoutes.filter((route) => route.meta?.leftMenu);
                }
            }
            // console.log(leftMenuData, '计算结果', publicDataStore.headActiveKey);
            return leftMenuData;
        });
        const findActiveKeyRoutes = (routes, activeKey) => {
            let matchedRoutes = [];
            routes.forEach((route) => {
                if (route.meta?.activeKey === activeKey) {
                    matchedRoutes = route.children;
                }
            });
            return matchedRoutes;
        };
        // 跳转路由
        const goPath = (item) => {
            leftMenuActiveIndex.value = item.path;
            router.push({
                path: item.path,
            });
        };
        // 点击菜单
        const onSelectMenuEvent = async(e) => {
            let routeKey = true;
            
            if (leftMenuDataForOrigin.value.length) {
                const currentItem = leftMenuDataForOrigin.value.find((item) => item.path === e.key);
                console.log(currentItem, '当前项');
                if (currentItem && currentItem.meta?.isNeedCheckValidity) {
                    if (isWithinDateRange()) {
                        routeKey = false;
                    }
                    // 进入前验证用户服务是否失效，失效给出相应提示
                    const params = {
                        companyId: sessionStorage.getItem('userId'),
                        itemType: PACKAGE_TYPE_TT[currentItem.meta.isNeedCheckValidity], // 字符串类型 1风电可研 2AI找风资源
                    };
                    const data = await checkPackageEffective(params, PACKAGE_TYPE_TT[currentItem.meta.isNeedCheckValidity]);
                    if (data && data.code == 200) {
                        sessionStorage.setItem('isInitiate', data.data.isInitiate);
                        if (data.data.isInitiate) {
                            routeKey = true;
                        } else {
                            if (data.data.notInitiateType) {
                                routeKey = false;
                                messageType.value = data.data.notInitiateType;
                                TipsDialogVisible.value = true;
                            }
                        }
                    }
                }
            }
            if (routeKey) {
                leftMenuActiveIndex.value = e.key;
                routeKey && router.push({
                    path: e.key,
                    query: route.query,
                });
            }
        };
        // 检测1280，小于缩进菜单
        const checkWindowInnerWidth = () => {
          window.innerWidth < 1280 ? collapsed.value = true : collapsed.value = false;
        }
        watch(
            () => route,
            (newVal) => {
                // console.log(newVal);
                // 动态渲染左侧菜单数据
                if (route.query.fromType) {
                    // console.log('左侧菜单数据', PACKAGE_TYPE_TT_LEFTMENU[route.query.fromType]);
                    leftMenuDataForOrigin.value = PACKAGE_TYPE_TT_LEFTMENU[route.query.fromType];
                }
                if (newVal.meta?.leftActive) {
                    publicDataStore.headActiveKey = newVal.meta?.parentActiveKey;
                    leftMenuActiveIndex.value = newVal.meta?.leftActive;
                } else {
                    leftMenuActiveIndex.value = newVal.path;
                    selectedKeys.value = [newVal.path];
                }
                // const menus = getLeftMenuData.value;
                // const index = menus.findIndex((item) => item.path === newVal.path);
                // if (index == -1) {
                //     leftMenuActiveIndex.value = null;
                //     selectedKeys.value = [];
                // }
            },
            { immediate: true, deep: true },
        );
        onBeforeMount(() => {
        //   checkWindowInnerWidth();
        });
        onMounted(() => {
        //   window.addEventListener('resize', checkWindowInnerWidth)
        });
        onBeforeUnmount(() => {
        //   window.removeEventListener('resize', checkWindowInnerWidth)
        })
</script>
<style scoped lang="scss">
    $primary-color: var(--theme);
    $primary-light-color: var(--themeLight);
    .left-menu {
        background: #ffffff;
        backdrop-filter: blur(10px);
        padding-top: 11px;

        li {
            display: flex;
            align-items: center;
            height: 40px;
            border-left: 3px solid transparent;
            font-size: 14px;
            color: #363b4d;
            line-height: 14px;
            text-align: left;
            cursor: pointer;

            &:hover {
                color: $primary-color;
                border-left: 3px solid $primary-color;
                background: $primary-light-color;
            }

            .left-icon {
                font-size: 14px;
                margin: 0 13px;
            }
        }

        .left-menu-active {
            color: $primary-color;
            border-left: 3px solid $primary-color;
            background: $primary-light-color;
            font-weight: bold;
        }
    }
    .handle-collapsed {
        cursor: pointer;
        position: fixed;
        bottom: 40px;
        left: 18px;
    }
    :deep(.ant-menu-light.ant-menu-root.ant-menu-vertical) {
        border-inline-end: none;
    }
    :deep(
            .ant-menu-light:not(.ant-menu-horizontal)
                .ant-menu-item:not(.ant-menu-item-selected):hover
        ) {
        //   background-color: $primary-light-color;
        background-color: transparent;
    }
    :deep(.ant-menu-light) {
        background-color: transparent;
    }
    :deep(.ant-menu-item) {
        margin: 0;
        width: 100%;
        border-radius: 0;
        border-left: 3px solid transparent;
        height: auto;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        margin-bottom: 12px;
        color: #7c8294;
        //   height: 44px;
        //   line-height: 44px;
    }
    :deep(.ant-menu-inline-collapsed > .ant-menu-item .ant-menu-item-icon + span) {
        opacity: 1;
        padding: 0;
        margin-inline-start: 0;
    }
    :deep(.ant-menu-title-content) {
        padding-left: 0px;
        margin-inline-start: 0px !important;
        font-size: 12px;
        line-height: 2.5;
    }
    :deep(.ant-menu-item-selected) {
        //   background-color: $primary-light-color;
        background-color: transparent;
        //   border-left-color: $primary-color;
        font-weight: bold;
        color: $primary-color;
    }
</style>
