<template>
    <div class="report-result-template">
        <div class="report-result">
            <div class="result-logo">
                <!-- DRAFT(1, "草稿", List.of(1)),
        QUEUE(2, "排队中", List.of(2，3，8)),
        ING(3, "计算中", List.of(4, 7)),
        STOP(4, "计算终止", List.of(5, 6)),
        FINISH(5, "已完成", List.of(9)); -->

                <!-- 如果项目过程异常状态 -->
                <template v-if="projectStatus == 4">
                    <iconpark-icon :size="32" name="tingzhi"></iconpark-icon>
                </template>
                <!-- 项目计算过程正常状态 -->
                <template v-else>
                    <img
                        v-if="projectStatus !== 5"
                        src="@/assets/img/GIF2.gif"
                        alt=""
                        class="report-gif"
                    />
                    <iconpark-icon
                        v-else
                        style="color: #10b510"
                        name="wancheng"
                        :size="32"
                    ></iconpark-icon>
                </template>
            </div>
            <div class="report-progress" v-if="projectStatus !== 2">
                <div class="progress-bar">
                    <div class="progress-bar__outer">
                        <div
                            class="progress-bar__inner"
                            :style="projectStatus == 4 ? errorBarStyle : barStyle"
                        >
                            <div
                                class="progress__text"
                                :style="{ '--border-color': fontSizeMargin }"
                                v-if="projectStatus !== 4"
                            >
                                {{ percentage }}%
                            </div>
                        </div>
                        <div
                            :style="barIconStyle"
                            class="progress-icon-content"
                            v-if="projectStatus !== 4"
                        >
                            <iconpark-icon
                                v-if="projectStatus !== 5"
                                name="huojian"
                                class="progress-icon"
                            ></iconpark-icon>
                        </div>
                    </div>
                </div>
            </div>
            <template v-if="projectStatus == 4">
                <div class="report-title">计算终止</div>
                <div
                    class="report-reason"
                    v-if="projectStatusIsErrorReason"
                    v-html="'原因：' + projectStatusIsErrorReason + '<br/>如有疑问可联系平台客服'"
                ></div>
            </template>
            <template v-else>
                <div class="report-title" v-if="projectStatus == 5">已完成计算</div>
                <div class="report-title" v-else>{{
                    projectStatus == 2 ? '项目排队中' : '项目计算中'
                }}</div>
                <div class="report-content" v-if="projectStatus !== 5">
                    {{ projectStatus == 2 ? '若项目开始计算，' : '' }} 预计<span
                        class="report-content-time"
                        >{{ dayLong }}</span
                    >分钟可完成， 可到<span class="report-content-item" @click="goMyItem"
                        >【我的项目】</span
                    >中查看项目信息
                </div>
                <div class="report-content" v-else>
                    可到<span class="report-content-item" @click="goMyItem">【我的项目】</span
                    >中查看项目信息
                </div>

                <!-- <div class="report-tel" v-if="projectStatus !== 5">
                <div class="report-tel-title">推送项目结果的手机号</div>
                <a-input
                    placeholder="请输入手机号"
                    :class="isError ? 'is-error' : ''"
                    :maxlength="11"
                    v-model:value="tel"
                    :disabled="telDisabled"
                    style="width: 158px; height: 32px; margin: 0 12px 0 16px"
                ></a-input>
                <template v-if="telDisabled">
                    <span
                    style="color: #0389EA; font-weight: bold; margin-left: 8px; cursor: pointer"
                    type="text"
                    @click="telDisabled = false"
                    >调整</span
                >
                </template>
                <template v-else>
                    <iconpark-icon size="15" style="cursor: pointer;color: #999" name="guanbi" @click="telDisabled = true, tel = originTel"></iconpark-icon>
                    <iconpark-icon size="14" style="cursor: pointer;color: #0389EA;margin: 1px 0 0 8px;" name="wancheng" @click="saveTel"></iconpark-icon>
                </template>
            </div> -->
                <a-divider class="report-line" />
                <!-- <div class="report-version" style="text-align: center">
                <div style="display: flex">
                    <label style="margin-top: 8px; font-weight: 500"> 版本说明： </label>
                    <a-textarea
                        style="width: 300px"
                        v-model:value="version"
                        placeholder="可输入此次版本的说明"
                        :disabled="tipDisabled"
                        :rows="4"
                    />
                </div>
                <template v-if="tipDisabled">
                    <a-button size="small" type="primary" @click="tipDisabled = false">调整</a-button>
                </template>
                <template v-else>
                    <a-button size="small" @click="tipDisabled = true, version = originVersion">取消</a-button>
                    <a-button size="small" style="margin-left: 16px" type="primary" @click="saveTips">提交</a-button>
                </template>
            </div> -->
                <div class="report-tip">温馨提示：您可关闭该页面，不会影响报告生成</div>
            </template>
        </div>
    </div>
</template>

<script setup>
    import { ref, onBeforeMount, onBeforeUnmount, computed } from 'vue';
    import { useRouter, useRoute } from 'vue-router';
    import { message } from 'ant-design-vue';
    import { submitPhone, getProjectStatus, submitVersion } from '@/api/modules/light/threeStep';
    import { selectProjectInfoById } from '@/api/modules/light/firstStep';
    const router = useRouter();
    const route = useRoute();
    const percentage = ref(0);
    const projectStatusIsError = ref(false);
    const projectStatusIsErrorReason = ref('');
    const projectStatus = ref(2);
    const telDisabled = ref(true);
    const tipDisabled = ref(true);
    /**
     * 路由对象
     */
    const num = Number(((427 / 100) * percentage.value).toFixed(2));

    const barWidth = computed(() => {
        return percentage.value > 100 ? 100 : percentage.value < 8 ? 10 : percentage.value;
    });
    const barStyle = computed(() => {
        return {
            width: barWidth.value + '%',
            height: '26px',
            background: 'linear-gradient(90deg, #0389EA 0%, #11C2E3 100%)',
        };
    });
    const errorBarStyle = {
        width: '100%',
        height: '26px',
        background: 'rgba(255, 193, 135, 1)',
    };
    const barIconWidth = computed(() => {
        return num > 426 ? 102 : percentage.value < 10 ? 12 : percentage.value + 2;
    });
    const fontSizeMargin = computed(() => (percentage.value < 11 ? '5px' : '10px'));
    const barIconStyle = computed(() => {
        return { left: barIconWidth.value + '%' };
    });

    const dayLong = ref(46);
    const goMyItem = () => {
        // 用户行为日志--项目列表查看
        gtag('event', 'view_project_list', {
            user_info_id: sessionStorage.getItem('userId'),
        });
        if (route.query.projectType == 1) {
            // 风电类
            router.push({
                path: '/platform/windProject',
                query: {
                    fromType: 'anemometer',
                },
            });
        }
    };
    // 手机号规则校验
    const verifyPhone = () => {
        return /^1[3-9]\d{9}$/;
    };
    const tel = ref('');
    const originTel = ref('');
    // 版本说明
    const version = ref('');
    const originVersion = ref('');
    const isError = ref(false);
    const blurChange = (e) => {
        // 手机号规则校验
        if (!verifyPhone().test(tel.value)) {
            isError.value = true;
            message.error(`请输入正确的手机号码`);
            return;
        } else {
            isError.value = false;
            return;
        }
    };
    const saveTel = async () => {
        // 用户行为日志--项目创建手机号提交
        gtag('event', 'submit_phone', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: sessionStorage.getItem('projectID'),
        });
        // 验证手机号输入情况
        blurChange();
        if (isError.value) return;
        try {
            let data = {
                projectId: sessionStorage.getItem('projectID'),
                phone: tel.value,
            };
            let res = await submitPhone(data);
            // 保存手机号
            if (res.code === 200) {
                originTel.value = tel.value;
                message.success('手机号提交成功');
                telDisabled.value = true;
            }
        } catch (error) {}
    };
    const saveTips = async () => {
        // 用户行为日志--项目版本信息提交
        gtag('event', 'submit_version', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: sessionStorage.getItem('projectID'),
        });
        try {
            let data = {
                projectId: sessionStorage.getItem('projectID'),
                version: version.value || '',
            };
            let res = await submitVersion(data);
            console.log(res);
            // 保存版本说明
            if (res.code === 200) {
                originVersion.value = version.value;
                message.success('版本说明提交成功');
                tipDisabled.value = true;
            }
        } catch (error) {}
    };
    // 查询项目状态
    const getProjectStatusData = async () => {
        let id = sessionStorage.getItem('projectID');
        try {
            let res = await getProjectStatus(id);
            if (res.code === 200) {
                percentage.value = res.data.doneRate * 100;
                projectStatusIsError.value = res.data.status == 4;
                // projectStatusIsError.value = true;
                projectStatusIsErrorReason.value = res.data.reason;
                originTel.value = tel.value = res.data.notifyPhone;
                dayLong.value = res.data.preDoneDuration;
                projectStatus.value = res.data.status;
            }
        } catch (error) {}
    };
    // 根据ID查详情，获取版本说明信息
    const getProjectInfoById = async () => {
        try {
            let res = await selectProjectInfoById({ id: sessionStorage.getItem('projectID') });
            if (res.code === 200) {
                originVersion.value = version.value = res.data.version || '新建项目';
            }
        } catch (error) {}
    };
    onBeforeMount(() => {
        // getProjectStatusData();
        // getProjectInfoById();
        // 用户行为日志--项目状态查看
        gtag('event', 'view_project_states', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: sessionStorage.getItem('projectID'),
        });
        if (route.query.projectStatus) {
            projectStatus.value = route.query.projectStatus * 1;
            if (projectStatus.value == 5) {
                percentage.value = 100;
            }
            projectStatusIsError.value = projectStatus.value == 4;
        }
    });
    onBeforeUnmount(() => {
        // sessionStorage.removeItem('projectID');
    });
</script>
<style scoped lang="scss">
    $primary-color: var(--theme);
    .report-result-template {
        overflow: auto;
        background-color: #fff;
        height: calc(100vh - 50px);
        // margin-left: 12px;
        margin: 8px 0 0 16px;
        border-radius: 16px 0 0;
    }
    .report-result {
        width: 429px;
        margin: 120px auto 0 auto;
        display: flex;
        justify-content: center;
        flex-direction: column;
        align-items: center;
        .result-logo {
            position: relative;
            width: 127px;
            height: 106px;
            background-image: url('@/assets/img/result-bg.png');
            background-size: 100% 100%;
            background-repeat: no-repeat;
            margin-bottom: 10px;
            margin-left: -14px;
            .report-gif,
            iconpark-icon {
                width: 34px;
                height: 34px;
                position: absolute;
                top: 34px;
                left: 55px;
                // transform: translate(-50%,-48%);
            }
        }
        .report-progress {
            width: 429px;
            margin: 25px 0 10px 0;
        }
        .progress-bar {
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            height: 38px;
            background: #f2f7f7;
            border-radius: 19px;
            width: 427px;
            .progress-bar__outer {
                width: 95%;
                height: 26px;
                border-radius: 19px;
                background-color: linear-gradient(90deg, #3fafa8 0%, #049087 100%);
                position: relative;
            }
            .progress-bar__inner {
                border-radius: 19px;
                height: 100%;
                transition: width 0.6s ease;
                text-align: right;
                .progress__text {
                    line-height: 26px;
                    padding-right: var(--border-color);
                    color: #ffffff;
                    font-size: 16px;
                    // padding: 0 10px;
                }
            }
            .progress-icon-content {
                position: absolute;
                top: -4px;
                left: 0;
            }
            .progress-icon {
                font-size: 34px;
            }
        }
        .report-title {
            font-size: 18px;
            font-family:
                PingFangSC,
                PingFang SC;
            font-weight: bold;
            color: #363b4d;
            line-height: 28px;
            margin-bottom: 12px;
        }
        .report-content {
            width: 450px;
            overflow-wrap: break-word;
            font-size: 14px;
            color: #21263f;
            line-height: 26px;
            // font-weight: bold;
            text-align: center;
            .report-content-time {
                color: #fc5f55;
                margin: 0 6px;
                // cursor: pointer;
            }
            .report-content-item {
                font-weight: bold;
                color: $primary-color;
                cursor: pointer;
            }
        }
        .report-tel {
            display: flex;
            justify-content: flex-start;
            align-items: center;
            margin: 40px 0 4px 0;
            .report-tel-title {
                font-size: 14px;
                color: #5c6170;
                line-height: 12px;
            }
            .report-line {
                width: 427px;
            }
        }
        .report-tip {
            font-size: 12px;
            font-weight: 400;
            color: #5c6170;
            line-height: 12px;
        }
        .is-error {
            border: 1px solid #fc5f55;
        }
        .report-version {
            margin-top: 8px;
            text-align: center;
            button {
                margin: 16px auto 40px auto;
                box-shadow: none;
            }
        }
        .report-reason {
            text-align: center;
            font-size: 14px;
            color: rgba(54, 59, 77, 1);
            line-height: 26px;
            padding: 0 16px;
        }
    }
</style>
