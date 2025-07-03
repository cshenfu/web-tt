<template>
    <!-- <div class="login-component" v-loading="[formLoading, true]"> -->
    <div class="login-component">
        <div class="logo-box">
            <!-- <img src="@/assets/img/login/login-logo-new.png" alt="" /> -->
            <img src="@/assets/img/login/login-logo.png" alt="" />
        </div>
        <div class="login-content">
            <!-- <div class="title">
                <iconpark-icon name="xitongzhuangshi"></iconpark-icon>
                <span>风范AI平台</span>
                <iconpark-icon name="xitongzhuangshi"></iconpark-icon>
            </div> -->
            <img class="login-content-image" src="../../assets/img/platformLogin/login-platform.png" alt="">
            <div>
                <h2></h2>
                <a-form ref="loginFormRef" :model="loginForm" :rules="rules">
                    <p class="login-form-title">账号</p>
                    <a-form-item label="" name="username" class="input-mobile">
                        <!-- <a-input
                        :allowClear="true"
                        autocomplete="off"
                        v-model:value="loginForm.username"
                        :maxlength="11"
                        placeholder="请输入手机号"
                        size="large"
                    /> -->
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
                            :disabled="btnDisabled"
                            class="submit-btn"
                            html-type="submit"
                            size="large"
                            style="width: 100%"
                            type="primary"
                            @click="customLogin()"
                            >登录
                        </a-button>
                    </a-form-item>
                </a-form>
            </div>
        </div>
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
    import { ossClientInfo, dogKey } from '@/assets/js/static.js';
    import softDog from '../../directive/softDog';
    import eventBus from '../../utils/eventBus';
    import useAreaDataStore from '@/pinia/modules/areaData';
    import { setThemeVariables, themes } from '@/utils/theme.js';
    const bucketname = ossClientInfo.bucketname; // 替换为你的OSS桶名
    const region = ossClientInfo.region; // 替换为你的OSS区域
    let areaDataStore = useAreaDataStore();
    const btnDisabled = ref(false);
    // let CPU = 1;

    // const checkCPU = () => {
    //     const agent = navigator.userAgent.toLowerCase();
    //     const isMac = (function () {
    //         return /macintosh|mac os x/i.test(navigator.userAgent);
    //     })();
    //     if (agent.indexOf('win32') >= 0 || agent.indexOf('wow32') >= 0) {
    //         // console("32位");
    //         CPU = 1;
    //     } else if (agent.indexOf('win64') >= 0 || agent.indexOf('wow64') >= 0) {
    //         // console("64位");
    //         CPU = 2;
    //     }
    //     if (isMac) {
    //         CPU = 3;
    //         // console("这是mac系统");
    //     }
    //     sessionStorage.setItem('userCpu', CPU);
    // };

    // checkCPU();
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
    onBeforeMount(() => {
        //console.log('2.组件挂载页面之前执行----onBeforeMount')
        areaDataStore.allDataCount = {};
        setThemeVariables(themes.dark);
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
        //console.log('3.-组件挂载到页面之后执行-------onMounted')
    });
    onBeforeUnmount(() => {
        eventBus.off('loginResult', updateLoginResult);
        window.removeEventListener('popstate', stopBackEvent);
    });
    watchEffect(() => {});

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
                            gtag('event', 'user_login', {
                                user_info_id: res.data?.userId,
                            });
                            // 获取用户OBS的临时token
                            getCertificate().then((res) => {
                                if (res && res.data) {
                                    const credentials = {
                                        // accessKeyId: response.data.access, // 
                                        // accessKeySecret: response.data.secret,
                                        // stsToken: response.data.securityToken,
                                        // expiration: response.data.expiration,
                                        accessKeyId:'LTAI5tSJAqRhUoAPCSeQWcpM' , // 
                                        accessKeySecret:'OB4XVKwsivfe9KLFpAy7w16lqZZErp' ,
                                        bucket: bucketname,
                                        region: region,
                                        refreshSTSToken: async () => {
                                            const res = await getCertificate();
                                            return {
                                                accessKeyId: res.data.access,
                                                accessKeySecret: res.data.secret,
                                                stsToken: res.data.securityToken
                                            };
                                        }
                                    };
                                    sessionStorage.setItem('ossCredentials', JSON.stringify(credentials));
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
                                    sessionStorage.setItem(
                                        'customerInfo',
                                        JSON.stringify(customerInfo),
                                    );
                                }
                            });
                            console.log('登录成功', res);
                            // 加密狗业务逻辑验证
                            softDog.beforeMount(null, {
                                value: {
                                    callback: () => {
                                        router.push({
                                            path:
                                                process.env.PACK_NAME === 'photovoltaicAI'
                                                    ? '/light'
                                                    : '/styleAI',
                                        });
                                    },
                                    isExistPackage: `${res.data?.isExistPackage}`,
                                },
                            });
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
    @import './PlatformLogin.scss';
    :deep(.ant-btn-primary:disabled) {
        opacity: 0.25;
        color: #fff !important;
    }
</style>
