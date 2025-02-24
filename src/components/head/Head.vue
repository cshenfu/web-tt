<template>
    <div class="head-component">
        <div class="head-logo">
            <!-- <img src="@/assets/img/login/login-logo-new.png" alt="" /> -->
            <img
                style="cursor: pointer"
                src="@/assets/img/login/login-logo.png"
                alt=""
                @click="goJump(menu[0])"
            />
            <div>
                <div class="platform-template">
                    <a-popover v-model:visible="isShowPlatform" trigger="click" placement="bottomLeft">
                        <template #content>
                            <div class="platform-template-content" @click.stop="null">
                                <ul>
                                    <li>
                                        <i>天机平台</i>
                                        <span
                                            @click="goJump(item, itemIndex), isShowPlatform = !isShowPlatform"
                                            v-for="(item, itemIndex) in menu"
                                            :key="item.route"
                                            :class="
                                                item.meta?.disabled
                                                    ? ''
                                                    : activeIndex == item.meta.activeKey
                                                      ? item.meta.activeKey == 'wind' ? 'windActive' : 'lightActive'
                                                      : ''
                                            "
                                        >
                                            <template v-if="!item.meta.isShowHeadMenu">
                                                <div
                                                    class="wind-head platform-head"
                                                    v-if="item.meta.activeKey == 'wind'"
                                                >
                                                    <img src="@/assets/img/head/wind.png" alt="" />
                                                </div>
                                                <div
                                                    class="light-head platform-head"
                                                    v-if="
                                                        item.meta.activeKey == 'light' &&
                                                        isDevelopment
                                                    "
                                                >
                                                    <img src="@/assets/img/head/light.png" alt="" />
                                                </div>
                                            </template>
                                        </span>
                                    </li>
                                    <li>
                                        <i>天同平台</i>
                                        <span>
                                            <div
                                                    class="wind-head platform-head"
                                                    v-if="item.meta.activeKey == 'wind'"
                                                >
                                                    <img src="@/assets/img/head/wind.png" alt="" />
                                                </div>
                                        </span>
                                    </li>
                                </ul>
                            </div>
                        </template>
                        <img class="platform-template-image" :src="currentPlatformIcon" alt="" />
                        <iconpark-icon
                            :class="isShowPlatform ? 'platform-template-iconpark-active' : ''"
                            name="xiasanjiao"
                            :size="8"
                        ></iconpark-icon>
                    </a-popover>
                </div>

                <!-- <span
                    @click="goJump(item, itemIndex)"
                    v-for="(item, itemIndex) in menu"
                    :key="item.route"
                    :class="
                        item.meta?.disabled
                            ? ''
                            : activeIndex == item.meta.activeKey
                              ? 'active'
                              : ''
                    "
                >
                    <template v-if="!item.meta.isShowHeadMenu">
                        <div class="wind-head" v-if="item.meta.activeKey == 'wind'">
                            <img src="@/assets/img/head/wind.png" alt="" />
                        </div>
                        <div
                            class="light-head"
                            v-if="item.meta.activeKey == 'light' && isDevelopment"
                        >
                            <img src="@/assets/img/head/light.png" alt="" />
                        </div>
                    </template>
                </span> -->
            </div>
        </div>
        <!-- <div class="head-menu">
            <img style="height: 24px" src="@/assets/img/head/guoqi.png" alt="" />
        </div> -->
        <img style="height: 24px;margin-top: 4px;" src="@/assets/img/head/guoqi.png" alt="" />
        <div class="head-user">
            <a-dropdown :trigger="['click']" placement="bottomRight" @openChange="visibleChange">
                <div class="ant-dropdown-link" @click.prevent>
                    <span class="name">{{ userName }}</span>
                    <iconpark-icon
                        :name="isShow ? 'sanjiaoshouqi' : 'sanjiaoxiala'"
                    ></iconpark-icon>
                </div>
                <template #overlay>
                    <a-menu class="account-management system-wrap" @click="onClick">
                        <!-- <a-menu-item key="package">
                            <div class="item">我的服务</div>
                        </a-menu-item> -->
                        <a-menu-item key="logout">
                            <div class="item">退出系统</div>
                        </a-menu-item>
                    </a-menu>
                </template>
            </a-dropdown>
        </div>
    </div>
</template>
<style scoped lang="scss">
    @import './Head.scss';
    $primary-color: var(--theme);
    $primary-color-light: var(--themeLight);
    :deep(.ant-dropdown-menu-item:hover) {
        color: $primary-color;
        font-weight: bold;
        background-color: $primary-color-light;
    }
    
    :deep(.ant-popover-inner) {
        background: #fff !important;
        padding: 0px !important;
    }
    .platform-template-content {
        top: 40px;
        left: 30px;
        border-radius: 8px;
        width: 258px;
        padding: 0px 20px;
        ul {
            li {
                list-style: none;
                display: flex;
                align-items: center;
                margin: 16px 0;
                i {
                    flex: none;
                    font-style: normal;
                    color: #7c8294;
                    margin-right: 8px;
                }
                span {
                    cursor: pointer;
                    flex: none;
                    width: 80px;
                    height: 38px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 4px;
                    img {
                        height: 14px;
                        margin-top: -2px;
                    }
                    &.windActive{
                        background: url(../../assets/img/head/wind-bg.png) no-repeat;
                        background-size: cover;
                    }
                    &.lightActive{
                        background: url(../../assets/img/head/light-bg.png) no-repeat;
                        background-size: cover;
                    }
                }
            }
        }
    }
</style>
<script setup>
    import { reactive, ref, onBeforeMount, onMounted, onUnmounted, watch } from 'vue';
    import { message } from 'ant-design-vue';
    import { useRouter } from 'vue-router';
    import eventBus from '../../utils/eventBus';
    import { routes } from '@/router/config';
    import usePublicDataStore from '@/pinia/modules/public';
    import { logout } from '@/api/modules/login';
    import windPlatformIcon from '@/assets/img/head/wind.png';
    import lightPlatformIcon from '@/assets/img/head/light.png';
    import weatherPlatformIcon from '@/assets/img/head/weather.png'
    const publicDataStore = usePublicDataStore();
    const router = useRouter();
    const activeIndex = ref(-1);
    const isShow = ref(false);
    const isShowPlatform = ref(false);
    const menu = ref([]);
    const userName = ref('');
    const isDevelopment = ref(true);
    const currentPlatformIcon = ref(null);
    const goJump = (menu, index) => {
        // if (menu['route'] == '/project') {
        //     // 用户行为日志--项目列表查看
        //     gtag('event', 'view_project_list', {
        //         user_info_id: sessionStorage.getItem('userId'),
        //     });
        // }
        if (!menu.meta?.disabled) {
            activeIndex.value = menu.meta.activeKey;
            publicDataStore.headActiveKey = menu.meta.activeKey;
            router.push({
                path: menu.children[0].path,
            });
        }
    };
    const visibleChange = (value) => {
        isShow.value = value;
    };
    const onClick = ({ key }) => {
        activeIndex.value = -1;
        publicDataStore.headActiveKey = -1;
        if (key === 'logout') {
            gtag('event', 'user_logout', {
                user_info_id: sessionStorage.getItem('userId'),
            });
            logout().then(() => {
                // message.success('退出成功')
                sessionStorage.clear();
                // 退出操作
                router.push({
                    path: '/wh/login',
                });
            });
        }
        if (key === 'package') {
            // 用户行为日志--我的服务查看
            gtag('event', 'view_user_package', {
                user_info_id: sessionStorage.getItem('userId'),
            });
            router.push({
                path: '/myPackage',
            });
        }
        isShow.value = false;
    };
    onBeforeMount(() => {
        menu.value = routes[0]['children'].filter((item) => !item.meta.isShowHeadMenu);
    });
    onMounted(() => {
        // 判断是否是开发环境
        isDevelopment.value = process.env.NODE_ENV === 'development';
        // 获取用户信息
        userName.value = sessionStorage.getItem('userName') || '';
        // 获取当前路由
        const currentRoute = router.currentRoute.value.path;
        findParentRoute(menu.value, currentRoute, null);
    });
    // 筛选路由
    const findParentRoute = (routes, targetPath, parent = null) => {
        activeIndex.value = -1;
        publicDataStore.headActiveKey = -1;
        for (let route of routes) {
            // 检查当前路由是否是目标路径
            if (route.path === targetPath) {
                activeIndex.value = parent?.meta?.activeKey;
                publicDataStore.headActiveKey = parent?.meta?.activeKey;
                console.log(activeIndex.value, publicDataStore.headActiveKey);
                currentPlatformIcon.value =
                    publicDataStore.headActiveKey == 'wind' ? windPlatformIcon : lightPlatformIcon;
                return parent;
            }

            // 如果有子路由，递归查找
            if (route.children && route.children.length > 0) {
                const result = findParentRoute(route.children, targetPath, route);
                if (result) {
                    return result;
                }
            }
        }
        return null; // 如果未找到匹配的路径，返回null
    };
    //监听路由
    watch(
        () => router.currentRoute.value.path,
        (nl) => {
            findParentRoute(menu.value, nl, null);
        },
        { immediate: true, deep: true },
    );
    onUnmounted(() => {});
</script>
