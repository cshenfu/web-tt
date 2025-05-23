<template>
    <div class="report-result-template">
        <div class="report-result">
            <div class="report-result-content" v-if="projectStatus">
                <div class="result-logo-title">
                    <template v-if="projectStatus == 4">
                        <iconpark-icon :size="32" name="tingzhi"></iconpark-icon>
                        <div class="report-title">计算终止</div>
                    </template>
                    <div class="result-logo" v-else>
                        <!-- 如果项目过程异常状态 -->
                        <!-- 项目计算过程正常状态 -->
                        <img
                            v-if="projectStatus !== 5"
                            src="@/assets/img/GIF2.gif"
                            alt=""
                            class="report-gif"
                        />
                        <iconpark-icon
                            v-else
                            name="wancheng"
                            :size="32"
                            style="color: #10b510"
                        ></iconpark-icon>
                    </div>
                    <template v-if="projectStatus !== 4">
                        <div class="report-title" v-if="projectStatus == 5">报告已生成</div>
                        <div class="report-title" v-else>{{
                            projectStatus == 2 ? '排队中...' : '报告生成中...'
                        }}</div>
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
                    <div
                        class="report-reason"
                        style="line-height: 1.5"
                        v-if="projectStatusIsErrorReason"
                        v-html="
                            '原因：' + projectStatusIsErrorReason + '<br/>如有疑问可联系平台客服'
                        "
                    ></div>
                </template>
                <template v-else>
                    <div class="report-content" v-if="projectStatus !== 5">
                        {{ projectStatus == 2 ? '若报告开始计算，' : '' }} 预计<span
                            class="report-content-time"
                            >{{ dayLong }}</span
                        >个小时可完成报告生成，会以短信方式推送您报告生成结果，您也可到<span
                            class="report-content-item"
                            @click="goMyItem"
                            >【我的项目】</span
                        >中查看报告生成状态及报告文件
                    </div>
                    <div class="report-content" v-else>
                        可到<span class="report-content-item" @click="goMyItem">【我的项目】</span
                        >中查看报告生成状态及报告文件
                    </div>
                    <div class="report-tel" v-if="projectStatus !== 5">
                        <div class="report-tel-title">推送报告结果的手机号</div>
                        <a-input
                            placeholder="请输入手机号"
                            :class="isError ? 'is-error' : ''"
                            :maxlength="11"
                            v-model:value="tel"
                            :disabled="disabledTel"
                            style="width: 158px; height: 32px; margin: 0 12px 0 16px"
                        ></a-input>
                        <template v-if="disabledTel">
                            <span class="pointer-span" @click="disabledTel = false">调整</span>
                        </template>
                        <template v-else>
                            <span
                                class="pointer-span"
                                @click="(disabledTel = true), (tel = originTel)"
                            >
                                <iconpark-icon
                                    style="color: #999"
                                    size="15"
                                    name="guanbi"
                                ></iconpark-icon>
                            </span>
                            <span class="pointer-span" @click="saveTel">
                                <iconpark-icon
                                    class="wancheng-icon"
                                    style="margin-top: 1px; margin-left: 8px"
                                    size="14"
                                    name="wancheng"
                                ></iconpark-icon>
                            </span>
                        </template>
                    </div>
                </template>
            </div>
            <div class="report-tips" v-if="projectStatus" style="text-align: center">
                <div>
                    <header>项目版本说明</header>
                    <p>您可自定义项目版本说明</p>
                    <a-textarea
                        style="width: 386px"
                        v-model:value="version"
                        :disabled="disabledTips"
                        placeholder="可输入此次版本的说明"
                        :rows="4"
                    />
                </div>
                <a-button v-if="disabledTips" type="primary" @click="disabledTips = false">
                    调整
                </a-button>
                <div v-else>
                    <a-button
                        @click="(disabledTips = true), (version = originVersion)"
                        style="margin-right: 12px"
                        >取消</a-button
                    >
                    <a-button type="primary" @click="saveTips">保存</a-button>
                </div>
            </div>
        </div>
        <div class="report-cover">
            <!-- 报告封面 -->
            <header>您可选择报告封面</header>
            <div class="report-cover-content">
                <a-row :gutter="[20, 20]" align="middle" justify="center" v-if="coverList.length">
                    <a-col :span="8">
                        <img
                            v-if="reportCoverIndex || reportCoverIndex === 0"
                            :src="coverList[reportCoverIndex]['picUrl']"
                            alt=""
                            class="report-cover-img-main"
                        />
                        <img
                            class="report-cover-img-main"
                            v-else-if="reportCoverSelectIndex || reportCoverSelectIndex === 0"
                            :src="coverList[reportCoverSelectIndex]['picUrl']"
                            alt=""
                        />
                        <img
                            class="report-cover-img-main"
                            v-else
                            :src="coverList[0]['picUrl']"
                            alt=""
                        />
                    </a-col>
                    <a-col :span="16">
                        <a-row
                            :gutter="[20, 20]"
                            justify="start"
                            :wrap="true"
                            v-if="coverList.length"
                        >
                            <a-col
                                :span="6"
                                v-for="(item, itemIndex) in coverList"
                                @mouseover="review(itemIndex)"
                                @mouseout="review(null)"
                                :class="
                                    reportCoverIndex === itemIndex
                                        ? 'report-cover-item-box report-cover-item-box-active'
                                        : 'report-cover-item-box'
                                "
                            >
                                <img :src="item.picUrl" alt="" class="report-cover-img" />
                                <template v-if="reportCoverSelectIndex === itemIndex">
                                    <div class="cover-item-selected">
                                        <img :src="publicDataStore.headActiveKey == 'light' ? lightSelectIcon : selectIcon" alt="" />
                                    </div>
                                </template>
                                <template v-else>
                                    <div class="cover-item-handle">
                                        <span @click.stop="saveCoverEvent(itemIndex)">
                                            设为封面
                                        </span>
                                    </div>
                                </template>
                            </a-col>
                        </a-row>
                    </a-col>
                </a-row>
                <a-row :gutter="[20, 20]" justify="center">
                    <a-col :span="8" align="center">
                        <span class="report-cover-desc">已选择封面预览</span>
                    </a-col>
                    <a-col :span="16" align="center">
                        <span class="report-cover-desc">如需自定义封面，可联系平台客服</span>
                    </a-col>
                </a-row>
            </div>
        </div>
    </div>
</template>

<script setup>
    const publicDataStore = usePublicDataStore()
    import { ref, onBeforeMount, onBeforeUnmount, computed } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { message } from 'ant-design-vue';
    import { submitPhone, getProjectStatus, submitVersion } from '@/api/modules/wind/threeStep';
    import { selectProjectInfoById } from '@/api/modules/wind/firstStep';
    import { getCoverList, getDefaultCover, saveCover } from '@/api/modules/cover';
    import usePublicDataStore from '@/pinia/modules/public';
    import selectIcon from '@/assets/img/select-icon.png';
    import lightSelectIcon from '@/assets/img/light-select-icon.png';
    import {PACKAGE_TYPE} from '@/assets/js/static.js';
    
    const router = useRouter();
    const percentage = ref(0);
    const projectStatusIsError = ref(false);
    const projectStatusIsErrorReason = ref('');
    const projectStatus = ref(0);
    /**
     * 路由对象
     */
    const disabledTel = ref(true);
    const disabledTips = ref(true);
    const num = Number(((427 / 100) * percentage.value).toFixed(2));

    const barWidth = computed(() => {
        return percentage.value > 100 ? 100 : percentage.value < 8 ? 10 : percentage.value;
    });
    const barStyle = computed(() => {
        return {
            width: barWidth.value + '%',
            height: '26px',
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

    const dayLong = ref(18);
    const reportCoverIndex = ref();
    const reportCoverSelectIndex = ref();
    const coverList = ref([]);

    const goMyItem = () => {
        // 用户行为日志--项目列表查看
        gtag('event', 'view_project_list', {
            user_info_id: sessionStorage.getItem('userId'),
        });
        router.push({ path: publicDataStore.headActiveKey == 'light' ? '/light/project' : '/weatherAI/project' });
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
                disabledTel.value = true;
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
                disabledTips.value = true;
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
    // 根据项目ID查封面
    const getDefaultCoverEvent = () => {
        getDefaultCover({ projectId: sessionStorage.getItem('projectID') }).then((res) => {
            console.log(res);
            if (res.code == 200) {
                if (res.data) {
                    const index = coverList.value.findIndex((item) => item.id == res.data.id);
                    if (index > -1) {
                        reportCoverSelectIndex.value = index;
                    }
                } else {
                    reportCoverSelectIndex.value = null;
                }
            }
        });
    };
    // 获取封面列表
    const getCoverListEvent = () => {
        getCoverList({
            itemType: 2, // 风范传2
        }).then((res) => {
            if (res.code === 200) {
                console.log(res);
                coverList.value = res.data;
                getDefaultCoverEvent();
            }
        });
    };
    // 设置报告封面
    const saveCoverEvent = (itemIndex) => {
        reportCoverSelectIndex.value = itemIndex;
        saveCover({
            projectId: sessionStorage.getItem('projectID'),
            coverId: coverList.value[reportCoverSelectIndex.value].id,
        }).then((res) => {
            if (res.code === 200) {
                message.success('设置成功');
                // getDefaultCoverEvent();
            }
        });
    };

    const review = (index) => {
        reportCoverIndex.value = index;
    };
    onBeforeMount(() => {
        getProjectStatusData();
        getProjectInfoById();
        getCoverListEvent();
        // 用户行为日志--项目状态查看
        gtag('event', 'view_project_states', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: sessionStorage.getItem('projectID'),
        });
    });
    onBeforeUnmount(() => {
        // sessionStorage.removeItem('projectID');
    });
</script>
<style scoped lang="scss">
$primary-gradation-color: var(--themeGradation);
$primary-color: var(--theme);
$primary-light-color: var(--themeLight);
$primary-progress-color: var(--themeProgress);
.report-result-template{
    overflow-y: auto;
    overflow-x: hidden;
    height: calc(100vh - 50px);
    background-color: #fff;
    margin: 16px 0 0 16px;
    border-radius: 16px 0 0 0;
}
    .report-result {
        margin: 24px 32px;
        display: flex;
        justify-content: center;
        height: 307px;
        // align-items: center;
        background: $primary-light-color;
        box-shadow: 0px 0px 6px 6px rgba(235, 235, 235, 0.1);
        > div {
            flex: 1;
            text-align: center;
            display: flex;
            justify-content: flex-start;
            flex-direction: column;
            align-items: center;
            padding: 32px 16px 16px;
        }
        .result-logo-title {
            display: flex;
            align-items: center;
            margin-bottom: 18px;
            .result-logo {
                position: relative;
                width: 34px;
                height: 34px;
                // background-image: url('@/assets/img/result-bg.png');
                // background-size: 100% 100%;
                // background-repeat: no-repeat;
                .report-gif,
                iconpark-icon {
                    width: 34px;
                    height: 34px;
                    // position: absolute;
                    // top: 34px;
                    // left: 53px;
                    // transform: translate(-50%,-48%);
                }
            }
        }

        .report-progress {
            width: 429px;
            margin: 0px 0 10px 0;
        }
        .progress-bar {
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            height: 38px;
            background: $primary-progress-color;
            border-radius: 19px;
            width: 427px;
            .progress-bar__outer {
                width: 95%;
                height: 26px;
                border-radius: 19px;
                background-color: $primary-gradation-color;
                position: relative;
            }
            .progress-bar__inner {
                border-radius: 19px;
                height: 100%;
                transition: width 0.6s ease;
                text-align: right;
                background: $primary-gradation-color;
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
            line-height: 34px;
            margin-left: 8px;
            // margin-bottom: 12px;
        }
        .report-content {
            width: 467px;
            overflow-wrap: break-word;
            font-size: 14px;
            color: #21263f;
            line-height: 26px;
            // font-weight: bold;
            text-align: center;
            .report-content-time {
                color: #fc5f55;
                margin: 0 6px;
                font-size: 18px;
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
            margin: 24px 0 4px 0;
            .report-tel-title {
                font-size: 14px;
                color: #5c6170;
                line-height: 12px;
            }
            .report-line {
                width: 427px;
            }
        }

        .is-error {
            border: 1px solid #fc5f55;
        }
        .report-tips {
            text-align: center;
            border-left: 1px solid #e8ebf6;
            header {
                font-size: 18px;
                font-weight: bold;
                margin-bottom: 24px;
            }
            p {
                font-size: 12px;
                color: #7c8294;
                text-align: left;
                margin-bottom: 14px;
            }
            button {
                margin: 16px auto 40px auto;
                box-shadow: none;
            }
        }
    }
    .report-cover {
        width: 1200px;
        margin: 0 auto;
        .report-cover-img-main {
            width: 388px;
            height: 276px;
        }
        .report-cover-img {
            width: 100%;
            height: 128px;
            transition: all 0.2s ease;
        }
        header {
            font-size: 18px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 24px;
        }
        .report-cover-content {
            text-align: center;
        }
        .report-cover-desc {
            font-size: 12px;
            color: #7c8294;
            display: inline-block;
            margin: 16px 0;
        }
    }
    .report-tip {
        font-size: 12px;
        font-weight: 400;
        color: #5c6170;
        line-height: 12px;
        text-align: center;
    }
    .report-cover-item {
        cursor: pointer;
        border: 2px solid #fff;
        position: relative;
    }
    .report-cover-item-active {
        border-color: $primary-color;
        &::after {
            content: '√';
            border: 24px solid $primary-color;
            color: #fff;
            position: absolute;
            right: 0;
        }
    }

    // 封面样式
    .report-cover-item-box,
    .report-cover-item-box-active {
        position: relative;
        .cover-item-selected {
            position: absolute;
            left: 10px;
            right: 10px;
            top: 0;
            bottom: 0;
            border: 2px solid $primary-color;
            > img {
                position: absolute;
                right: 0px;
                width: 22px;
            }
        }
        .cover-item-handle {
            position: absolute;
            left: 10px;
            right: 10px;
            top: 0;
            bottom: 0;
            display: none;
            justify-content: center;
            align-items: center;
            background: rgba(54, 59, 77, 0.28);
            > span {
                flex: none;
                width: 80px;
                height: 32px;
                background: $primary-gradation-color;
                border-radius: 4px;
                line-height: 30px;
                color: #ffffff;
                cursor: pointer;
            }
        }
    }
    .report-cover-item-box-active {
        .cover-item-handle {
            display: flex;
        }
    }
    .pointer-span {
        cursor: pointer;
        color: $primary-color;
        .wancheng-icon{
            color: $primary-color;
        }
    }
</style>
