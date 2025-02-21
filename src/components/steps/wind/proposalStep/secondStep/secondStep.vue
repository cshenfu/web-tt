<template>
    <div class="three-component" v-loading="[formLoading, true]">
        <div class="illustrate">
            <iconpark-icon class="illustrate-icon" :size="16" name="jinggao"></iconpark-icon>
            <span
                >说明：系统提供以下费用项的默认值，您可根据公司项目进行相关费用的单价调整，也可不进行调整</span
            >
        </div>
        <EditTable
            :columns="columns"
            :dataSource="dataSource.filter((ele) => ele.show == null || ele.show)"
        ></EditTable>
        <div class="handle-submit-group">
            <a-button
                v-if="route.query.type !== 'edit'"
                v-softDog="{
                    callback: onSubmitBeforeForm,
                    params: 1,
                    packageType: PACKAGE_TYPE.proposal,
                }"
                >保存草稿</a-button
            >
            <a-button
                class="step-next"
                v-softDog="{
                    callback: onSubmitBeforeForm,
                    params: 2,
                    packageType: PACKAGE_TYPE.proposal,
                }"
                >一键生成</a-button
            >
        </div>
        <projectPackage
            :TipsDialogVisible="TipsDialogVisible"
            :messageType="messageType"
            @changeShowKey="TipsDialogVisible = false"
        ></projectPackage>
    </div>
</template>
<script setup>
    import { ref, reactive, onMounted, onUnmounted, h } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import EditTable from '@/components/editTable/EditTable.vue';
    import {
        getThreeStepParam,
        getUserThreeStepParam, // 获取第三步骤默认值
        getThreeStepDynamicParam, // 获取第三步骤动态参数
    } from '@/api/modules/wind/threeStep';
    import { checkAdjustProjectIsDeductTimes } from '@/api/modules/project';
    import {
        saveFormData,
        updateFormData,
        selectProjectInfoById,
    } from '@/api/modules/wind/proposalStep.js';
    import { message } from 'ant-design-vue';
    import eventBus from '@/utils/eventBus';
    import projectPackage from '@/components/projectPackage/projectPackage.vue';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    import { PACKAGE_TYPE } from '@/assets/js/static.js';
    import { Modal } from 'ant-design-vue';
    // 提交loading
    const formLoading = ref(false);
    const route = useRoute();
    const router = useRouter();
    const TipsDialogVisible = ref(false);
    const messageType = ref(1);
    // 数据源常量
    const dataSource = ref([
        {
            name: '项目资金比例',
            dataIndex: 'fundingRatio',
            unit: '%',
            default: 20,
            price: null,
            min: 20,
            max: 100,
            type: '投资设置',
            codeNum: '0000001'
        },
        {
            name: '长期贷款利率',
            dataIndex: 'longLoanRate',
            unit: '%',
            default: 4.9,
            price: null,
            min: 0,
            max: 20,
            type: '投资设置',
            codeNum: '000002'
        },
        {
            name: '短期贷款利率',
            dataIndex: 'shortLoanRate',
            unit: '%',
            default: 3.2,
            price: null,
            min: 0,
            max: 20,
            type: '投资设置',
            codeNum: '000003'
        },
        {
            name: '单位千瓦静态投资(不含储能)',
            dataIndex: 'unitStaticInvestment',
            unit: '元/kW',
            default: null,
            price: null,
            min: 4000,
            max: 10000,
            isParseInt: true,
            isShow: true,
            type: '投资设置',
        },
        {
            name: '储能单位静态投资',
            dataIndex: 'investmentEnergyStorageUnits',
            unit: '元/kW',
            default: null,
            price: null,
            min: 700,
            max: 1200,
            isParseInt: true,
            show: sessionStorage.getItem('energyStorage') == 1,
            type: '投资设置',
        },
        {
            name: '定员人数',
            dataIndex: 'fixNumPerson',
            unit: '人',
            default: 12,
            price: null,
            min: 1,
            max: 100,
            isParseInt: true,
            type: '运维',
        },
        {
            name: '人工工资（不含福利）',
            dataIndex: 'wages',
            unit: '人/年',
            default: 80000,
            price: null,
            min: 50000,
            max: 1000000,
            type: '运维',
        },
        {
            name: '风机质保期',
            dataIndex: 'deviceWarranty',
            unit: '年',
            default: 5,
            price: null,
            min: 1,
            max: 50,
            type: '运维',
        },
        {
            name: '材料费（质保期内）',
            dataIndex: 'warrantyInMaterial',
            unit: '元/kM',
            default: 5,
            price: null,
            min: 0,
            max: 1000,
            type: '运维',
        },
        {
            name: '材料费（质保期外）',
            dataIndex: 'warrantyOutMaterial',
            unit: '元/kM',
            default: 11,
            price: null,
            min: 0,
            max: 1000,
            type: '运维',
        },
        {
            name: '其他费',
            dataIndex: 'otherFee',
            unit: '元/kM',
            default: 30,
            price: null,
            min: 0,
            max: 1000,
            type: '运维',
        },
        {
            name: '保险费率',
            dataIndex: 'safeRate',
            unit: '%',
            default: 0.25,
            price: null,
            min: 0,
            max: 1,
            type: '运维',
        },
        {
            name: '修理费（质保期内）',
            dataIndex: 'warrantyInFix',
            unit: '元/kM',
            default: 16,
            price: null,
            min: 0,
            max: 1000,
            type: '运维',
        },
        {
            name: '修理费（质保期外）',
            dataIndex: 'warrantyOutFix',
            unit: '元/kM',
            default: 40,
            price: null,
            min: 0,
            max: 1000,
            type: '运维',
        },
        {
            name: '折旧年限',
            dataIndex: 'depreciationPeriod',
            unit: '年',
            default: 20,
            price: null,
            min: 5,
            max: 20,
            type: '运维',
        },
        {
            name: '折旧残值',
            dataIndex: 'depreciationResidual',
            unit: '%',
            default: 5,
            price: null,
            min: 0,
            max: 5,
            type: '运维',
        },
        // {
        //     name: '永久征地费',
        //     dataIndex: 'landAcquisitionFee',
        //     unit: '元/亩',
        //     default: 246790,
        //     price: null,
        //     min: 25000,
        //     max: 800000,
        // },
        // {
        //     // name: '土地经济补偿费',
        //     name: '永久征地补偿费',
        //     dataIndex: 'landCompensation',
        //     unit: '元/亩/年',
        //     default: 213440,
        //     price: null,
        //     min: 2000,
        //     max: 250000,
        // },
    ]);
    // 详情唯一标识id
    const projectDetailID = ref('');
    const computedRowSpan = (data, key) => {
        console.log(data);
        const rowSpanData = Array(data.length).fill(1);
        let i = 0;
        while (i < data.length) {
            let count = 1;
            while (i + count < data.length && data[i][key] === data[i + count][key]) {
                rowSpanData[i + count] = 0;
                count++;
            }
            rowSpanData[i] = count;
            i += count;
        }
        return rowSpanData;
    };
    // 表头常量
    const columns = ref([]);
    // 是否扣减套餐次数
    const isDeductTimes = ref(false);
    const isDeductTimesRemark = ref('');
    // 调整阶段判断该项目是否需要扣减次数
    const checkAdjustProjectIsDeductTimesEvent = async () => {
        const data = await checkAdjustProjectIsDeductTimes(sessionStorage.getItem('projectID'));
        console.log(data, '验证套餐扣减接口');
        if (data && data.code == 200) {
            if (data.data) {
                isDeductTimes.value = data.data?.flag;
                isDeductTimesRemark.value = data.data?.remark;
            }
        }
    };
    onMounted(() => {
        eventBus.on('validateStep', onValidateStep);
    });
    onUnmounted(() => {
        eventBus.off('validateStep');
    });
    // 监听当前是第几步骤
    const onValidateStep = async (step) => {
        if (step == 2) {
            await onInitParam();

            // 调整回显
            if (route.query.type) {
                echoData();
                if (route.query.type == 'edit') {
                    checkAdjustProjectIsDeductTimesEvent();
                }
            }
        }
    };
    // 第三步参数默认值显示
    const onInitParam = async () => {
        const data = await getThreeStepDynamicParam(PACKAGE_TYPE.proposal,sessionStorage.getItem('projectID'));
        console.log(data, '项目建议书第三部默认参数');
        if (data && data.code == 200) {
            const requiredData = data.data.projectDetailRespDTO;
            const requiredDynamicData = data.data.projectCostRespDTOList;
            dataSource.value.map((ele, eleIndex) => {
                const indexFromCodeNum = requiredDynamicData.findIndex(
                    (item) => item.code == ele.codeNum,
                );
                if (indexFromCodeNum != -1) {
                    console.log('动态', ele.dataIndex, ele.name);
                    // 代表是动态参数
                    ele.default = requiredDynamicData[indexFromCodeNum].defaultValue;
                    ele.min = requiredDynamicData[indexFromCodeNum].minValue;
                    ele.max = requiredDynamicData[indexFromCodeNum].maxValue;
                    ele.name = requiredDynamicData[indexFromCodeNum].name;
                } else {
                    ele.default =
                    requiredData[ele.dataIndex] == null
                        ? '系统自动计算'
                        : requiredData[ele.dataIndex];
                }
                // ele.default = requiredData[ele.dataIndex];
                if (ele.dataIndex == 'investmentEnergyStorageUnits') {
                    ele.show = sessionStorage.getItem('energyStorage') == 1;
                }
                if (eleIndex == dataSource.value.length - 1) {
                    const rowSpanData = computedRowSpan(
                        dataSource.value.filter((ele) => ele.show == null || ele.show),
                        'type',
                    );
                    columns.value = [
                        {
                            title: '类型',
                            dataIndex: 'type',
                            width: '17%',
                            align: 'center',
                            customCell: (_, index) => {
                                return {
                                    rowSpan: rowSpanData[index],
                                };
                            },
                        },
                        {
                            title: '费用项',
                            dataIndex: 'name',
                            width: '28%',
                            align: 'center',
                        },
                        {
                            title: '单位',
                            dataIndex: 'unit',
                            width: '15%',
                            align: 'center',
                        },
                        {
                            title: '默认值',
                            dataIndex: 'default',
                            width: '20%',
                            isDesc: true,
                            align: 'center',
                        },
                        {
                            title: '调整值',
                            dataIndex: 'price',
                            width: '20%',
                            align: 'center',
                            isEdit: true,
                            type: 1,
                        },
                    ];
                }
            });
        }
    };
    // 调整数据回显
    const echoData = async () => {
        const userData = await getUserThreeStepParam(sessionStorage.getItem('projectID'));
        const data = await selectProjectInfoById({ id: sessionStorage.getItem('projectID') });
        if (data && data.code == 200) {
            // const projectDetail = data.data.projectDetailDTO || {};
            const projectDetail = userData.data
                ? JSON.parse(JSON.stringify(userData.data))
                : data.data.projectDetailDTO
                  ? JSON.parse(JSON.stringify(data.data.projectDetailDTO))
                  : {};
            const originDataSource = [...dataSource.value];
            originDataSource.map((ele) => {
                ele.price = projectDetail[ele.dataIndex];
                // 草稿状态下还要把默认和调整值一致的去除掉
                if (route.query.type == 'draft' || !route.query.type) {
                    if (projectDetail[ele.dataIndex] == ele.default) {
                        ele.price = null;
                    }
                }
                if (
                    (ele.dataIndex == 'unitStaticInvestment' ||
                        ele.dataIndex == 'investmentEnergyStorageUnits') &&
                    !projectDetail[ele.dataIndex]
                ) {
                    ele.price = ele.default;
                }
            });
            dataSource.value = [...originDataSource];
            projectDetailID.value = projectDetail.id || '';
            if (route.query.type == 'edit') {
                const rowSpanData = computedRowSpan(
                    dataSource.value.filter((ele) => ele.show == null || ele.show),
                    'type',
                );
                columns.value = [
                    {
                        title: '类型',
                        dataIndex: 'type',
                        width: '17%',
                        align: 'center',
                        customCell: (_, index) => {
                            return {
                                rowSpan: rowSpanData[index],
                            };
                        },
                    },
                    {
                        title: '费用项',
                        dataIndex: 'name',
                        width: '28%',
                        align: 'center',
                    },
                    {
                        title: '单位',
                        dataIndex: 'unit',
                        width: '15%',
                        align: 'center',
                    },
                    {
                        title: '调整值/单价',
                        dataIndex: 'price',
                        width: '20%',
                        align: 'center',
                        isEdit: true,
                        type: 1,
                    },
                ];
            }
        }
    };
    // 验证服务的有效性
    const checkPackage = async () => {
        let isEffective = true;
        await checkPackageEffective({
            companyId: sessionStorage.getItem('userId'),
            itemType: PACKAGE_TYPE.proposal, // 字符串类型 1风电可研 2自动布机 3项目建议书
        }).then((res) => {
            if (res.code == 200) {
                sessionStorage.setItem('isInitiate', res.data.isInitiate);
                if (res.data.isInitiate) {
                    // 可以去创建模板
                    isEffective = true;
                } else {
                    if (res.data.notInitiateType) {
                        messageType.value = res.data.notInitiateType;
                        TipsDialogVisible.value = true;
                    }
                    isEffective = false;
                }
            } else {
                // isShowLoading.value = false;
            }
        });
        return isEffective;
    };
    // 提交数据给后台
    const postData = async (type, params) => {
        formLoading.value = true;
        try {
            const data = await updateFormData(params);
            console.log(data);
            if (data && data.code == 200) {
                formLoading.value = false;
                message.success('操作成功！');
                if (type == 1) {
                    // 保存成草稿停留在当前页面
                    echoData();
                } else {
                    router.push({ path: '/autoResult' });
                }
            } else {
                formLoading.value = false;
                message.error(data.msg);
            }
        } catch (error) {
            formLoading.value = false;
        }
    };
    // 提交数据操作
    const onSubmitBeforeForm = async (type) => {
        // 用户行为日志--草稿,生成项目
        if (type == 1) {
            gtag('event', 'save_draft', {
                user_info_id: sessionStorage.getItem('userId'),
                project_info_id: sessionStorage.getItem('projectID'),
            });
        } else {
            gtag('event', 'build_project', {
                user_info_id: sessionStorage.getItem('userId'),
                project_info_id: sessionStorage.getItem('projectID'),
            });
        }
        const formateResult = {
            projectId: sessionStorage.getItem('projectID'),
            id: sessionStorage.getItem('projectID'),
        };
        dataSource.value.map((ele) => {
            if (ele.default || ele.default == 0) {
                formateResult[ele.dataIndex] =
                    ele.price || ele.price == 0 ? ele.price : ele.default;
            }
        });
        // const params = {
        //     id: sessionStorage.getItem('projectID'),
        //     proposalStep: 2,
        //     uniqueIdentification: sessionStorage.getItem('uniqueIdentification'),
        //     projectAdjustOneStepFlag: false,
        //     projectAdjustFlag: route.query.type == 'edit',
        //     projectDetail: formateResult,
        //     proposalId: sessionStorage.getItem('projectID'),
        //     isDraft: type == 1,
        // };
        const params = formateResult;
        // 如果是草稿传特殊字段
        if (route.query.type == 'draft') {
            // params.projectDetail.id = projectDetailID.value;
            params.id = projectDetailID.value;
        }
        if (route.query.type == 'edit') {
            params.projectId = sessionStorage.getItem('projectID');
            // params.projectDetail.id = projectDetailID.value;
            params.id = projectDetailID.value;
            params.projectAdjustId = sessionStorage.getItem('originProjectID');
        }
        params.obsPath = sessionStorage.getItem('obsFilePath');
        console.log(params);
        if (route.query.type == 'edit') {
            if (isDeductTimes.value) {
                // 调整项目需要先判断是否需要扣除套餐次数，如果需要扣除，要验证套餐是否有效，有效再去发送数据到后台
                Modal.confirm({
                    title: '套餐提示',
                    content: h(
                        'div',
                        {
                            class: 'softdog-modal-content',
                        },
                        [
                            h(
                                'p',
                                '当前调整项目因达到扣减次数条件将扣减服务1个次数，确定调整该项目么？',
                            ),
                            h(
                                'p',
                                {
                                    style: 'margin-top: 10px',
                                },
                                '满足条件为：',
                            ),
                            h(
                                'p',
                                {
                                    class: 'softdog-modal-description',
                                    style: 'margin-top: 1px',
                                },
                                isDeductTimesRemark.value,
                            ),
                            h(
                                'p',
                                {
                                    class: 'softdog-modal-description',
                                },
                                [
                                    '',
                                    h('div', [
                                        '平台客服：',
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
                    okText: '确定调整',
                    cancelText: '再考虑下',
                    onOk() {
                        // debugger;
                        // 调整项目需要先判断是否需要扣除套餐次数，如果需要扣除，要验证套餐是否有效，有效再去发送数据到后台
                        checkPackage().then((res) => {
                            if (res) {
                                postData(type, params);
                            }
                        });
                    },
                    onCancel() {
                        console.log('Cancel');
                    },
                });
            } else {
                // debugger
                postData(type, params);
            }
        } else {
            // debugger
            postData(type, params);
        }
        // return false;
    };
</script>
<style lang="scss" scoped>
    @import './second.scss';
</style>
