<template>
    <div class="head-component">
        <div class="head-logo">
            <img
                style="cursor: pointer"
                src="@/assets/img/login/login-logo.png"
                alt=""
                @click="goJump(menu[0])"
            />
            <div>
                <div class="platform-template">
                    <a-popover v-model:open="isShowPlatform" trigger="click" placement="bottomLeft">
                        <template #content>
                            <div class="platform-template-content" @click.stop="null">
                                <ul>
                                    <li>
                                        <span @click="goPlatFrom('wind')">
                                            <div class="wind-head platform-head">
                                                <img src="@/assets/img/head/tianji.png" alt="" />
                                            </div>
                                        </span>
                                    </li>
                                    <li>
                                        <span class="">
                                            <div class="wind-head platform-head">
                                                <img src="@/assets/img/head/tiantong.png" alt="" />
                                            </div>
                                        </span>
                                    </li>
                                    <li v-if="isTestUser">
                                        <span @click="(isShowPlatform = !isShowPlatform), goPlatFrom2('weather')">
                                            <div class="weather-head platform-head">
                                                <img src="@/assets/img/head/tflogo.png" alt="" />
                                            </div>
                                        </span>
                                    </li>
                                    <li>
                                        <span class="" @click="goTianliang()">
                                            <div class="wind-head platform-head">
                                                <img src="@/assets/img/head/tianliang.png" alt="" />
                                            </div>
                                        </span>
                                    </li>
                                </ul>
                            </div>
                        </template>
                        <img class="platform-template-image" :src="weatherPlatformIcon" alt="" />
                        <iconpark-icon
                            :class="isShowPlatform ? 'platform-template-iconpark-active' : ''"
                            name="sanjiaoxiala"
                            :size="8"
                            style="color: #999;"
                        ></iconpark-icon>
                    </a-popover>
                </div>
            </div>
        </div>
        <div class="head-user">
            <a-dropdown :trigger="['click']" placement="bottomRight" @openChange="visibleChange">
                <div class="ant-dropdown-link" @click.prevent>
                    <span class="name">{{ userName }}</span>
                    <iconpark-icon
                        :style="{ transform: 'rotateZ(' + (isShow ? 180 : 0) + 'deg)' }"
                        name="xiasanjiao"
                        size="8"
                    ></iconpark-icon>
                </div>
                <template #overlay>
                    <a-menu class="account-management system-wrap" @click="onClick">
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
        padding: 0px 8px;
        ul {
            li {
                list-style: none;
                display: flex;
                align-items: center;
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
                    &.windActive {
                        background: url(../../assets/img/head/wind-bg.png) no-repeat;
                        background-size: cover;
                    }
                    &.lightActive {
                        background: url(../../assets/img/head/light-bg.png) no-repeat;
                        background-size: cover;
                    }
                    &.weatherActive {
                        background: url(../../assets/img/head/weather-bg.png) no-repeat;
                        background-size: cover;
                    }
                }
            }
        }
    }
</style>

<script setup>
    import { reactive, ref, onBeforeMount, onMounted, onUnmounted, watch, computed } from 'vue';
    import { message } from 'ant-design-vue';
    import { useRouter } from 'vue-router';
    import eventBus from '../../utils/eventBus';
    import { routes } from '@/router/config';
    import usePublicDataStore from '@/pinia/modules/public';
    import { logout } from '@/api/modules/login';
    import windPlatformIcon from '@/assets/img/head/wind.png';
    import lightPlatformIcon from '@/assets/img/head/light.png';
    import weatherPlatformIcon from '@/assets/img/head/tiantong.png';
    import { TJPlatform, TFPlatform,TLPlatform } from '@/assets/js/static';

    const publicDataStore = usePublicDataStore();
    const router = useRouter();
    const activeIndex = ref(-1);
    const isShow = ref(false);
    const isShowPlatform = ref(false);
    const menu = ref([]);
    const userName = ref('');
    const isDevelopment = ref(true);
    const currentPlatformIcon = ref(null);

    // 用 computed，userName 变化时自动响应
    const isTestUser = computed(() => userName.value === 'WHLN-YANSHI');

    const platFormPath = {
        wind: TJPlatform['wind'][process.env.NODE_ENV] + '?origin=weather&to=wind',
        light: TJPlatform['light'][process.env.NODE_ENV] + '?origin=weather&to=light',
    };

    const platFormPath2 = {
        wind: window.location.origin + '/styleAI/home',
        light: window.location.origin + '/light/home',
        weather: TFPlatform[process.env.NODE_ENV] + '?origin=wh',
    };

    const goJump = (menu, index) => {
        if (!menu.meta?.disabled) {
            activeIndex.value = menu.meta.activeKey;
            publicDataStore.headActiveKey = menu.meta.activeKey;
            router.push({ path: '/platform/home' });
        }
    };

    // 原：const goTianliang = () => { router.push({ path: '/tianliang' }); };

// 改成：
const goTianliang = () => {
    targetWindow = window.open(
        TLPlatform[process.env.NODE_ENV] + '?origin=wh'
    );
};

    let targetWindow = null;
    const goPlatFrom = (item) => {
        targetWindow = window.open(platFormPath[item]);
    };

    const goPlatFrom2 = (item) => {
        targetWindow = window.open(platFormPath2[item]);
    };

    const visibleChange = (value) => {
        isShow.value = value;
    };

    const onClick = ({ key }) => {
        activeIndex.value = -1;
        publicDataStore.headActiveKey = -1;
        if (key === 'logout') {
            if (typeof gtag === 'function') {
                gtag('event', 'user_logout', {
                    user_info_id: sessionStorage.getItem('userId'),
                });
            }
            logout().then(() => {
                sessionStorage.clear();
                sessionStorage.setItem('manualLogout', '1');
                router.push({ path: '/wh/login' });
            });
        }
        if (key === 'package') {
            if (typeof gtag === 'function') {
                gtag('event', 'view_user_package', {
                    user_info_id: sessionStorage.getItem('userId'),
                });
            }
            router.push({ path: '/myPackage' });
        }
        isShow.value = false;
    };

    // ============ 跨平台免登录握手 ============
    const SESSION_HANDSHAKE = 'wh';

    const dumpSession = () => {
        const data = {};
        for (let i = 0; i < sessionStorage.length; i++) {
            const key = sessionStorage.key(i);
            if (key) data[key] = sessionStorage.getItem(key);
        }
        return data;
    };

    const postMessage = (source, origin) => {
        if (!source || typeof source.postMessage !== 'function') return;
        source.postMessage(JSON.stringify(dumpSession()), origin || '*');
    };

    const getMessageEvent = (e) => {
        // ① 对方请求数据
        if (e.data === SESSION_HANDSHAKE) {
            if (sessionStorage.getItem('manualLogout')) {
                console.log('[天同Head] 用户主动退出，不回传');
                return;
            }
            if (!sessionStorage.getItem('accessToken')) {
                console.log('[天同Head] 本地无登录数据，不回传');
                return;
            }
            postMessage(e.source, e.origin);
            return;
        }

        // ② 接收数据
        try {
            const data = JSON.parse(e.data);
            if (!data || typeof data !== 'object') return;

            if (
                sessionStorage.getItem('accessToken') ||
                sessionStorage.getItem('userName') ||
                sessionStorage.getItem('manualLogout')
            ) {
                console.log('[天同Head] 本地已有登录信息/主动退出，忽略握手数据');
                return;
            }

            Object.keys(data).forEach((key) => {
                if (data[key] !== null && data[key] !== undefined) {
                    sessionStorage.setItem(key, data[key]);
                }
            });
            userName.value = sessionStorage.getItem('userName') || '';
        } catch (err) {}
    };

    onBeforeMount(() => {
        menu.value = routes[0]['children'].filter((item) => !item.meta.isShowHeadMenu);
        eventBus.on('updateUserInfo', (val) => {
            userName.value = val;
        });
    });

    onMounted(() => {
        window.addEventListener('message', getMessageEvent);

        // 作为被打开方，主动请求 opener
        if (window.opener && window.opener !== window) {
            try {
                window.opener.postMessage(SESSION_HANDSHAKE, '*');
            } catch (e) {}
        }

        isDevelopment.value = process.env.NODE_ENV === 'development';
        userName.value = sessionStorage.getItem('userName') || '';
        const currentRoute = router.currentRoute.value.path;
        findParentRoute(menu.value, currentRoute, null);
    });

    const findParentRoute = (routes, targetPath, parent = null) => {
        activeIndex.value = -1;
        publicDataStore.headActiveKey = -1;
        for (let route of routes) {
            if (route.path === targetPath) {
                activeIndex.value = parent?.meta?.activeKey;
                publicDataStore.headActiveKey = parent?.meta?.activeKey;
                currentPlatformIcon.value =
                    publicDataStore.headActiveKey == 'wind'
                        ? windPlatformIcon
                        : lightPlatformIcon;
                return parent;
            }
            if (route.children && route.children.length > 0) {
                const result = findParentRoute(route.children, targetPath, route);
                if (result) return result;
            }
        }
        return null;
    };

    watch(
        () => router.currentRoute.value.path,
        (nl) => {
            findParentRoute(menu.value, nl, null);
        },
        { immediate: true, deep: true },
    );

    onUnmounted(() => {
        eventBus.off('updateUserInfo');
        window.removeEventListener('message', getMessageEvent);
    });
</script>