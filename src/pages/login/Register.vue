<template>
    <div class="register-template">
        <header>
            <h2 :class="activeIndex == 0 ? 'active' : ''" @click.stop="activeIndex = 0">
                <span>个人用户注册</span>
            </h2>
            <h2 :class="activeIndex == 1 ? 'active' : ''" @click.stop="activeIndex = 1">
                <span>企业用户注册</span>
            </h2>
        </header>
        <div>
            <a-form
                ref="formRef"
                name="advanced_search"
                :model="formState"
                autocomplete="off"
                :rules="rules"
                :label-col="{
                    style: {
                        width: '100px',
                    },
                }"
                @finish="onFinish"
            >
            <template v-if="activeIndex == 1">
                <a-form-item
                    :name="`enterpriseNature`"
                    label="企业类型"
                    labelAlign="left"
                    :rules="[{ required: true, trigger: 'change', message: '请选择企业性质' }]"
                >
                    <a-radio-group
                        v-model:value="formState['enterpriseNature']"
                        :options="customerTypeOptions"
                    />
                </a-form-item>
                <a-form-item
                    :name="`companyName`"
                    label=""
                    :rules="[{ required: true, trigger: 'blur', message: '请输入企业名称' }]"
                >
                    <a-input
                        v-model:value="formState['companyName']"
                        placeholder="企业名称"
                        size="large"
                    ></a-input>
                </a-form-item>
                <a-form-item
                    :name="`companyName`"
                    label=""
                    :rules="[
                        { required: true, trigger: 'blur', message: '请输入企业统一社会信用代码' },
                    ]"
                >
                    <a-input
                        v-model:value="formState['companyName']"
                        placeholder="企业统一社会信用代码"
                        size="large"
                    ></a-input>
                </a-form-item>
                <p class="custom-item-title">请上传营业执照照片或复印件</p>
                <a-form-item name="logo" label="">
                    <div class="flex-horizontal">
                        <uploadImg ref="uploadImgEle" :maxFileLength="1"></uploadImg>
                        <span class="illustrate">支持JPG、PNG、PDF类型，上限1个，文件最大5M</span>
                    </div>
                </a-form-item>
                <a-form-item
                    :name="`areaCode`"
                    label=""
                    :rules="[
                        { required: true, trigger: 'blur', message: '请选择企业所在省/市/区' },
                    ]"
                >
                    <a-cascader
                        v-model:value="formState['areaCode']"
                        style=""
                        placeholder="企业所在省/市/区"
                        allowClear
                        size="large"
                        :options="areaCodeOptions"
                    >
                    </a-cascader>
                </a-form-item>
                <a-form-item
                    :name="`companyAddress`"
                    label=""
                    :rules="[{ required: true, trigger: 'blur', message: '请输入企业详细地址' }]"
                >
                    <a-input
                        v-model:value="formState['companyAddress']"
                        placeholder="企业详细地址"
                        size="large"
                    ></a-input>
                </a-form-item>
            </template>
                <a-form-item
                    label=""
                    name="phoneNum"
                    class="input-mobile"
                    :rules="[{ required: true, trigger: 'blur', message: '请输入手机号' }]"
                >
                    <a-input
                        @blur="
                            (e) => {
                                validateContent(e, 'phoneNum');
                            }
                        "
                        maxLength="11"
                        style="width: 100%"
                        size="large"
                        placeholder="手机号"
                        v-model:value="formState['phoneNum']"
                    />
                </a-form-item>
                <a-form-item
                    label=""
                    name="authCode"
                    class="input-mobile"
                    :rules="[{ required: true, trigger: 'blur', message: '请输入短信验证码' }]"
                >
                    <a-input
                        maxLength="11"
                        style="width: 100%"
                        size="large"
                        placeholder="请输入短信验证码"
                        v-model:value="formState['authCode']"
                    >
                        <template #suffix>
                            <span :class="isCountingDown ? 'custom-suffix-disabled' : 'custom-suffix'" @click.stop="onCaptchaClick">
                                {{ isCountingDown ? `重新获取(${countdownValue})` : '获取验证码' }}
                            </span>
                        </template>
                    </a-input>
                </a-form-item>
                <a-button
                    class="form-button form-button-submit"
                    type="primary"
                    html-type="submit"
                    :disabled="uploadImgEle && uploadImgEle.spinning"
                >
                    提交
                </a-button>
                <span class="flex-right" @click.stop="emits('toLogin')">已有账号，登录</span>
            </a-form>
        </div>
    </div>
    <Vcode :show="isShowAuthCode" @success="onSuccessAuthCode" @close="onCloseAuthCode"/>
</template>
<script setup>
    import { useRoute } from 'vue-router';
    import { onMounted, onBeforeMount, onUnmounted, ref, h, computed } from 'vue';
    import uploadImg from '@/components/steps/components/uploadImg/uploadImg.vue';
    import { potentialSave } from '@/api/modules/clue';
    import { Modal } from 'ant-design-vue';
    import { getProvince } from '@/api/modules/base';
    import Vcode from "vue3-puzzle-vcode";
    import { verifyPhone, verifyPwd } from '@/utils/verify';
    const emits = defineEmits(['toLogin']);
    const isShowAuthCode = ref(false);
    const areaCodeOptions = ref([]);
    const activeIndex = ref(1);
    const route = useRoute();
    const uploadImgEle = ref();
    const isMobileKey = ref(false);
    // 响应式引用，用于控制按钮是否可点击
    const isCountingDown = ref(false);
    // 倒计时定时器的引用
    const countdownTimer = ref(30);
    // 在模板中使用的倒计时显示值
    const countdownValue = computed(() => {
        return isCountingDown.value ? countdownTimer.value : '';
    });
    // 验证码按钮的点击事件处理函数
    const onCaptchaClick = () => {
        if (isCountingDown.value) return; // 如果正在倒计时，则直接返回，不允许再次点击
        if (formState.value.phoneNum) {
            if (reg3.test(formState.value.phoneNum)) {
                // 执行发送验证码的逻辑...
                sendCaptcha();
                // 开始倒计时
                isCountingDown.value = true;
                countdown();
            } else {
                Modal.warning({
                    title: '温馨提示',
                    autoFocusButton: false,
                    content: '请输入正确的手机号码',
                });
                return;
            }
        } else {
            Modal.warning({
                title: '温馨提示',
                autoFocusButton: false,
                content: '请输入手机号码',
            });
            return;
        }
        
    };
    const sendCaptcha = () => {
        isShowAuthCode.value = true;
    }
    const onSuccessAuthCode = () => {
        isShowAuthCode.value = false;
    }
    const onCloseAuthCode = () => {
        isShowAuthCode.value = false;
    }
    // 倒计时函数
    const countdown = () => {
        countdownTimer.value = 30; // 倒计时时间，单位秒
        const intervalId = setInterval(() => {
            countdownTimer.value--;
            if (countdownTimer.value <= 0) {
                clearInterval(intervalId); // 清除定时器
                isCountingDown.value = false; // 倒计时结束，允许再次点击
                countdownTimer.value = 30;
            }
        }, 1000);
    };
    // 正则
    // 1.只包含英文字母和中划线
    const reg1 = /^[a-zA-Z-]+$/;
    // 2.只包含英文字母（又TM要字符_-）
    const reg2 = /^[a-zA-Z-_]+$/;
    // 3.手机号验证
    const reg3 = /^1[3456789]\d{9}$/;
    // 4.固定电话验证
    // const reg4 = /^(\+\d{1,3}[-. ]?)?\d{1,3}[-. ]?\d{4,5}[-. ]?\d{3}[-. ]?\d{4}$/;
    // 5.邮箱验证
    const reg5 = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    // 验证logo文件是否上传
    const validateLogo = async (_rult, value) => {
        if (uploadImgEle.value.getData().length) {
            return Promise.resolve();
        } else {
            return Promise.reject('请选择要上传的公司营业执照');
        }
    };
    // 验证用户账号
    const validateAccount = async (_rult, value) => {
        if (value) {
            if (reg2.test(value)) {
                return Promise.resolve();
            } else {
                return Promise.reject('请输入正确格式的用户账号');
            }
        } else {
            return Promise.reject('请输入用户账号');
        }
    };
    // 客户经理信息、管理员信息
    const validateCommonInfo = async (_rult, value) => {
        if (formState.value[_rult.field][_rult.mappingData.name]) {
            if (formState.value[_rult.field][_rult.mappingData.tel]) {
                if (reg3.test(formState.value[_rult.field][_rult.mappingData.tel])) {
                    return Promise.resolve();
                } else {
                    return Promise.reject('请输入正确格式的联系电话');
                }
            } else {
                return Promise.reject('请输入联系电话');
            }
        } else {
            return Promise.reject('请输入姓名');
        }
    };
    // 客户所属部门、职务
    const validateInfos = async (_rult, value) => {
        if (formState.value[_rult.field][_rult.mappingData.customerDept]) {
            if (formState.value[_rult.field][_rult.mappingData.customerPost]) {
                return Promise.resolve();
            } else {
                return Promise.reject('请输入职务');
            }
        } else {
            return Promise.reject('请输入部门');
        }
    };

    // 验证联系人手机号
    const validateContactTel = async (_rult, value) => {
        if (value) {
            if (reg3.test(value)) {
                return Promise.resolve();
            } else {
                return Promise.reject('请输入正确格式的联系电话');
            }
        } else {
            return Promise.reject('请输入联系电话');
        }
    };
    // 验证企业邮箱
    const validateMail = async (_rult, value) => {
        if (value) {
            if (reg5.test(value)) {
                return Promise.resolve();
            } else {
                return Promise.reject('请输入正确格式的邮箱地址');
            }
        } else {
            return Promise.reject('请输入企业邮箱');
        }
    };

    // 表单验证规格
    const rules = {
        logo: [
            {
                required: true,
                validator: validateLogo,
                trigger: 'change',
            },
        ],
        systemContact: [
            {
                required: true,
                validator: validateCommonInfo,
                // 映射字段
                mappingData: {
                    name: 'customerName',
                    tel: 'phoneNum',
                },
                trigger: ['change', 'blur'],
            },
        ],
        infos: [
            {
                required: true,
                validator: validateInfos,
                // 映射字段
                mappingData: {
                    customerDept: 'customerDept',
                    customerPost: 'customerPost',
                },
                trigger: ['change', 'blur'],
            },
        ],
        companyMail: [
            {
                required: true,
                validator: validateMail,
                trigger: 'blur',
            },
        ],
        companyAccount: [
            {
                required: true,
                validator: validateAccount,
                trigger: 'blur',
            },
        ],
        contactTel: [
            {
                required: true,
                validator: validateContactTel,
                trigger: 'blur',
            },
        ],
        customer: [
            {
                required: true,
                validator: validateCommonInfo,
                mappingData: {
                    name: 'accountManagerName',
                    tel: 'accountManagerTel',
                },
                trigger: 'blur',
            },
        ],
    };
    // 客户类型选项常量
    const customerTypeOptions = [
        {
            label: '国企',
            value: 1,
        },
        {
            label: '央企',
            value: 2,
        },
        {
            label: '民企',
            value: 3,
        },
    ];
    // 表单元素
    const formRef = ref();
    // 表单初始化
    const formState = ref({
        infoType: 0, // 0风电 1光伏
        infoSource: 1, // 信息来源
        companyName: '', // 公司名称
        enterpriseNature: 1, // 企业性质
        useType: 1, // 客户类型
        companyMail: '', // 企业邮箱'
        systemContact: {
            customerName: '',
            phoneNum: '',
        },
        infos: {
            customerDept: '',
            customerPost: '',
        },
        companyProfile: '', // 公司简介
    });
    const onFinish = async (values) => {
        // console.log(uploadImgEle.value.fileList);
        // console.log('Received values of form: ', values);
        // console.log('formState: ', formState);
        submitData();
    };
    const getAllAreaData = () => {
        getProvince().then((res) => {
            if (res.code === 200) {
                areaCodeOptions.value = res.data?.subList;
                console.log(areaCodeOptions.value);
            } else {
                areaCodeOptions.value = [];
            }
        });
    };
    // 提交数据
    const submitData = async () => {
        // message.success(`恭喜您，已成功提交我们会尽快联系您！`);

        const regex = /:443\/(.*?)\?/;
        // const matchResult = uploadImgEle.value.getData()[0]['filePath'].match(regex);
        const matchResult = uploadImgEle.value.getData()[0]['filePath'];
        let {
            companyName,
            enterpriseNature,
            companyMail,
            phoneNum,
            customerName,
            customerDept,
            customerPost,
            companyProfile,
            infoSource,
            infoType,
        } = { ...formState.value.systemContact, ...formState.value.infos, ...formState.value };
        let data = {
            companyName,
            enterpriseNature,
            companyMail,
            phoneNum,
            customerName,
            customerDept,
            customerPost,
            companyProfile,
            infoSource,
            businessLicensePath: matchResult,
            agent: route.query.agent,
            infoType,
        };
        // console.log(data);
        // debugger
        try {
            const res = await potentialSave(data);
            if (res.code === 200) {
                formRef.value.resetFields();
                uploadImgEle.value.delFileItem(0);
                Modal.success({
                    title: '恭喜您，已成功提交',
                    content: h('div', {}, [h('p', '我们会尽快联系您！')]),
                });
            }
        } catch (err) {
            console.log(err);
        }
    };
    // 校验部分字段
    const validateContent = (e, type) => {
        formRef.value.validateFields([`${type}`]);
    };
    onBeforeMount(async () => {
        isMobileKey.value = window.innerWidth <= 1024;
    });
    onMounted(async () => {
        getAllAreaData();
    });
    onUnmounted(() => {});
</script>
<style scoped lang="scss">
    @import './Register.scss';
</style>
