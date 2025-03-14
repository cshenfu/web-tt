<template>
    <div class="login-component" v-loading="[formLoading, true]">
        <div class="logo-box">
            <img src="@/assets/img/login/login-logo.png" alt="" />
        </div>
        <div class="login-content" v-if="isLogin">
            <img
                class="login-content-image"
                src="../../assets/img/platformLogin/login-platform.png"
                alt=""
            />
            <div>
                <h2></h2>
                <a-form ref="loginFormRef" :model="loginForm" :rules="rules">
                    <p class="login-form-title">账号</p>
                    <a-form-item label="" name="username" class="input-mobile">
                        <a-input
                            :allowClear="true"
                            autocomplete="off"
                            v-model:value.trim="loginForm.username"
                            placeholder="请输入账号"
                            size="large"
                        />
                    </a-form-item>
                    <p class="login-form-title">密码</p>
                    <a-form-item label="" name="password">
                        <a-input
                            autocomplete="off"
                            :type="isPassword ? 'password' : 'text'"
                            size="large"
                            v-model:value.trim="loginForm.password"
                            placeholder="请输入密码"
                        >
                            <template #suffix>
                                <iconpark-icon
                                    style="cursor: pointer"
                                    @click="isPassword = !isPassword"
                                    :name="isPassword ? 'yincang' : 'xianshi'"
                                ></iconpark-icon>
                            </template>
                        </a-input>
                    </a-form-item>
                    <a-form-item>
                        <a-button
                            :disabled="!(loginForm.password && loginForm.username)"
                            class="submit-btn"
                            html-type="submit"
                            size="large"
                            style="width: 100%"
                            type="primary"
                            @click="customLogin()"
                            >登录
                        </a-button>
                        <!-- <p class="login-other">
                            <span @click="isLogin = false">新用户注册</span>
                            <span>忘记密码</span>
                        </p> -->
                    </a-form-item>
                </a-form>
            </div>
        </div>
        <Register @toLogin="isLogin = true" class="register-component" v-else></Register>
    </div>
    <CopyRight></CopyRight>
</template>

<script setup>
    import { useDebounceFn } from '@vueuse/core';
    import {
        ref,
        reactive,
        toRefs,
        onBeforeMount,
        onMounted,
        onBeforeUnmount,
        watchEffect,
        computed,
    } from 'vue';
    import { login } from '@/api/modules/login';
    import { getObsToken } from '@/api/modules/base';

    import { useRoute, useRouter } from 'vue-router';
    import { verifyPhone, verifyPwd } from '@/utils/verify';
    import CopyRight from '../../components/copyRight/CopyRight.vue';
    import { message } from 'ant-design-vue';
    import { getCertificate, getCustomer } from '@/api/modules/base.js';
    import { obsClientInfo, dogKey } from '@/assets/js/static.js';
    import softDog from '../../directive/softDog';
    import eventBus from '../../utils/eventBus';
    import useAreaDataStore from '@/pinia/modules/areaData';
    import { setThemeVariables, themes } from '@/utils/theme.js';
    import Register from './Register.vue';
    let areaDataStore = useAreaDataStore();
    const btnDisabled = ref(true);
    const isLogin = ref(true);
    const formLoading = ref(false);
    /**
     * 登录信息
     */
    const loginFormRef = ref(null);
    const loginForm = reactive({
        username: '',
        password: '',
    });
    /**
     * 验证规则
     */
    const rules = reactive({
        username: [
            { required: true, message: '账号不能为空', trigger: 'change' },
            // { required: true, message: '手机号不能为空', trigger: 'change' },
            // { pattern: verifyPhone(), message: '手机号格式错误', trigger: 'change' },
        ],
        password: [{ required: true, message: '密码不能为空', trigger: 'change' }],
    });
    const isPassword = ref(true);
    /**
     * 路由对象
     */
    const route = useRoute();
    /**
     * 路由实例
     */
    const router = useRouter();
    //console.log('1-开始创建组件-setup')
    /**
     * 数据部分
     */
    const data = reactive({});
    // 获取同域名跨标签数据（获取登录信息）
    onBeforeMount(() => {
        //console.log('2.组件挂载页面之前执行----onBeforeMount')
        areaDataStore.allDataCount = {};
        setThemeVariables(themes.dark);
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
                formLoading.value = false;
                loginSuccessEvent({
                    data: {
                        userId: sessionStorage.userId,
                        isExistPackage: false,
                    },
                });
            }
        });
    });

    const loginBgLeft = ref(0);
    const handleResize = () => {
        if (window.innerWidth < 1400) {
            loginBgLeft.value = window.innerWidth - 1400;
        }
    };
    // 如果加密狗验证失败，需要重新开启登录按钮
    const updateLoginResult = (result) => {
        btnDisabled.value = false;
    };
    // 禁用浏览器后退功能，防止加密狗拦截用户回退操作卡位情况
    const stopBackEvent = () => {
        history.pushState(null, document.title, location.href);
    };
    onMounted(async () => {
        sessionStorage.setItem('dogKey', dogKey);
        window.addEventListener('resize', handleResize);
        eventBus.on('loginResult', updateLoginResult);
        history.pushState(null, document.title, location.href);
        window.addEventListener('popstate', stopBackEvent);
        if (route.query.origin) {
            formLoading.value = true;
            console.log('五环平台过来的');
            window.opener.postMessage('weather', '*');
        }
        //console.log('3.-组件挂载到页面之后执行-------onMounted')
    });
    onBeforeUnmount(() => {
        eventBus.off('loginResult', updateLoginResult);
        window.removeEventListener('popstate', stopBackEvent);
    });
    watchEffect(() => {});
    const loginSuccessEvent = (rew) => {
        gtag('event', 'user_login', {
            user_info_id: rew.data?.userId,
        });
        // 获取用户OBS的临时token
        getCertificate().then((res) => {
            if (res && res.data) {
                const infos = {
                    ak: res.data.access,
                    sk: res.data.secret,
                    securityToken: res.data.securityToken,
                    endPoint: obsClientInfo.endPoint,
                    expiresAt: res.data.expiresAt,
                };
                sessionStorage.setItem('obsInfo', JSON.stringify(infos));
            }
        });
        // 获取用户专属客服
        getCustomer().then((res) => {
            if (res && res.code == 200) {
                const customerInfo = {
                    name: res.data.customerManagerName,
                    phone: res.data.customerManagerPhone,
                    companyProfile: res.data.companyProfile,
                };
                sessionStorage.setItem('customerInfo', JSON.stringify(customerInfo));
            }
        });
        console.log('登录成功', rew);
        // 加密狗业务逻辑验证
        softDog.beforeMount(null, {
            value: {
                callback: () => {
                    router.push({
                        path:
                            process.env.PACK_NAME === 'photovoltaicAI'
                                ? '/light'
                                : '/weatherAI/home',
                    });
                },
                isExistPackage: `${rew.data?.isExistPackage}`,
            },
        });
    };
    const customLogin = useDebounceFn(() => {
        let data = {
            isUserSide: true,
            password: loginForm.password,
            username: loginForm.username,
        };
        loginFormRef.value
            .validateFields()
            .then(() => {
                formLoading.value = true;
                btnDisabled.value = true;
                login(data)
                    .then((res) => {
                        sessionStorage.setItem('accessToken', res.data?.accessToken);
                        sessionStorage.setItem('refreshToken', res.data?.refreshToken);
                        sessionStorage.setItem('userId', res.data?.userId);
                        sessionStorage.setItem('userName', loginForm.username);
                        formLoading.value = false;
                        if (res.code === 200) {
                            loginSuccessEvent(res);
                            // gtag('event', 'user_login', {
                            //     user_info_id: res.data?.userId,
                            // });
                            // // 获取用户OBS的临时token
                            // getCertificate().then((res) => {
                            //     if (res && res.data) {
                            //         const infos = {
                            //             ak: res.data.access,
                            //             sk: res.data.secret,
                            //             securityToken: res.data.securityToken,
                            //             endPoint: obsClientInfo.endPoint,
                            //             expiresAt: res.data.expiresAt,
                            //         };
                            //         sessionStorage.setItem('obsInfo', JSON.stringify(infos));
                            //     }
                            // });
                            // // 获取用户专属客服
                            // getCustomer().then((res) => {
                            //     if (res && res.code == 200) {
                            //         const customerInfo = {
                            //             name: res.data.customerManagerName,
                            //             phone: res.data.customerManagerPhone,
                            //             companyProfile: res.data.companyProfile,
                            //         };
                            //         sessionStorage.setItem(
                            //             'customerInfo',
                            //             JSON.stringify(customerInfo),
                            //         );
                            //     }
                            // });
                            // console.log('登录成功', res);
                            // // 加密狗业务逻辑验证
                            // softDog.beforeMount(null, {
                            //     value: {
                            //         callback: () => {
                            //             router.push({
                            //                 path:
                            //                     process.env.PACK_NAME === 'photovoltaicAI'
                            //                         ? '/light'
                            //                         : '/weatherAI',
                            //             });
                            //         },
                            //         isExistPackage: `${res.data?.isExistPackage}`,
                            //     },
                            // });
                        } else {
                            formLoading.value = false;
                            btnDisabled.value = false;
                        }
                    })
                    .catch((err) => {
                        formLoading.value = false;
                        btnDisabled.value = false;
                    });
            })
            .catch((error) => {
                formLoading.value = false;
                btnDisabled.value = false;
                // message.error('用户名或密码错误，请重新输入');
            });
    });
</script>
<style scoped lang="scss">
    @import './Login.scss';
    :deep(.ant-btn-primary:disabled) {
        opacity: 0.25;
        color: #fff !important;
    }
</style>
