<template>
    <div class="my-project-list">
        <!-- <template v-if="dataList.length"> -->
            <project-search-bar
                ref="projectSearchBarRef"
                @search="handleSearch"
            ></project-search-bar>
            <table-list
                class="project-table"
                id="projectTable"
                :loading="loading"
                :tableData="dataList"
                :tableColumn="MY_TABLE_LIST_CLOUMN"
                :page="page"
                @changePage="changePage"
            >
                <!-- DRAFT(1, "草稿", List.of(1)),
        QUEUE(2, "排队中", List.of(2，3，8)),
        ING(3, "计算中", List.of(4, 7)),
        STOP(4, "计算终止", List.of(5, 6)),
        FINISH(5, "已完成", List.of(9)); -->
                <template #projectStatus="record">
                    <!-- 状态为1的草稿数据 -->
                    <div class="status-tag default-icon" v-if="record.projectStatus == 1">草稿</div>
                    <!-- 计算中（包含： 初始化、计算中、文件待解析、计算完成） -->
                    <div
                        v-if="record.projectStatus == 3"
                        class="status-content"
                        @click.stop="goToResult(record)"
                    >
                        <div class="status-tag compute-icon">计算中</div>
                        <div class="long-time">( 预计还剩 {{ record.unDoneHours }} 个小时 )</div>
                    </div>
                    <!-- 排队中 -->
                    <div
                        v-if="record.projectStatus == 2"
                        class="status-tag pending-icon status-content"
                        @click.stop="goToResult(record)"
                    >
                        排队中
                    </div>
                    <!-- 计算终止（包含：异常暂停、计算终止） -->
                    <div
                        style="display: flex; align-items: center"
                        v-if="record.projectStatus == 4"
                    >
                        <div
                            class="status-content status-tag error-icon"
                            @click.stop="goToResult(record)"
                            style="margin-right: 8px"
                        >
                            计算终止
                        </div>
                        <a-popover placement="topRight" v-if="record.reason">
                            <template #content>
                                <p class="error-reason">{{ record.reason }}</p>
                            </template>
                            <iconpark-icon
                                name="bangzhu"
                                class="reason-icon"
                                style="cursor: pointer"
                            ></iconpark-icon>
                        </a-popover>
                    </div>
                    <!-- 审核计算已完成 -->
                    <div
                        class="status-tag finish-icon status-content"
                        v-if="record.projectStatus == 5"
                        @click.stop="goToResult(record)"
                        >已完成</div
                    >
                </template>
                <template #projectName="record">
                    <a-popover overlay-class-name="name-popover-self">
                        <template #content>
                            {{ record.projectName }}
                        </template>
                        <div class="ellipsis-text-name">{{ record.projectName }}</div>
                    </a-popover>
                </template>
                <template #areaCode="record">
                    <template v-if="record.provinceName">{{ record.provinceName }}/</template>
                    <template v-if="record.cityName">{{ record.cityName }}/</template>
                    <template v-else>--</template>
                    <template v-if="record.districtName">{{ record.districtName }}</template>
                    <!-- <div>{{ record.areaName }}</div> -->
                </template>
                <template #createTime="record">
                    <div>{{
                        record.createTime
                            ? dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss')
                            : '--'
                    }}</div>
                </template>
                <template #operation="record">
                    <!-- 只有审核计算完成、计算终止状态才显示按钮 -->
                    <div class="operation-btn">
                        <span class="operation-btn-item" @click="goToProjectDetail(record)">
                            查看
                        </span>
                    </div>
                    <div
                        class="operation-btn"
                        v-if="record.projectStatus == 5 || record.projectStatus == 4"
                    >
                        <span
                            class="operation-btn-item"
                            v-softDog="{
                                callback: handleDeleteFile,
                                params: record,
                                packageType: props.itemType,
                            }"
                            v-if="record.projectStatus !== 5"
                        >
                            删除
                        </span>
                    </div>
                </template>
            </table-list>
        <!-- </template> -->
        <!-- <div v-else class="empty-img-wrap">
            <img src="@/assets/img/index/empty-home.png" class="empty-img" alt="" />
            <p>您最近暂无创建项目</p>
        </div> -->
        <!-- 删除项目 -->
        <delete-modal-project
            ref="openDeleteModalRef"
            msg="确定删除此项目及所有历史版本么？删除后不可恢复"
            @updateList="getUpdateList"
            v-if="openDeleteModal"
        >
        </delete-modal-project>
        <!-- 一键优化 -->
        <optimization-modal
            ref="openTuningModalRef"
            v-if="openTuningModal"
            @updateList="getUpdateList"
        ></optimization-modal>
        <projectPackage
            :TipsDialogVisible="TipsDialogVisible"
            :messageType="messageType"
            @changeShowKey="TipsDialogVisible = false"
        ></projectPackage>
    </div>
</template>

<script setup>
    import { ref, reactive, nextTick, onBeforeMount, onMounted, watch, computed, h } from 'vue';
    import ProjectSearchBar from './ProjectSearchBar.vue';
    import TableList from '@/components/tableList/TableList.vue';
    import DropDownList from '@/components/tableList/components/DropDownList.vue';
    import DeleteModalProject from '../../components/DeleteModalProject.vue';
    import OptimizationModal from '../../components/OptimizationModal.vue';
    import { MY_TABLE_LIST_CLOUMN, applyConditionalStatus } from '../project';
    import { message, Modal } from 'ant-design-vue';
    import { useRouter } from 'vue-router';
    import { PACKAGE_TYPE, PACKAGE_TYPE_TT } from '@/assets/js/static.js';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    import dayjs from 'dayjs';
    import { useProjectHandle } from '../useProject.js';
    import projectPackage from '@/components/projectPackage/projectPackage.vue';
    import { useObsUpload } from '@/components/obsClient/obsUpload.js';
    import { postLog } from '@/api/modules/userLog.js';
    import { getProjectListIsCheck } from '@/api/modules/home.js';
    import usePublicDataStore from '@/pinia/modules/public';
    const publicDataStore = usePublicDataStore();
    const obsUpload = useObsUpload();
    const props = defineProps({
        activeKey: {
            type: Number,
        },
        itemType: {
            type: Number,
            default: 0,
        },
    });
    const projectSearchBarRef = ref(null);
    const emits = defineEmits([]);
    const router = useRouter();
    const TipsDialogVisible = ref(false);
    const messageType = ref(4);
    // 一键优化参数变量
    const tuningTips = ref(null);
    let validateCheckAdjusting = async (_rule, value) => {
        if (!value && value !== 0) {
            return Promise.reject('请输入项目收益');
        } else {
            // 检查
            if (tuningTips.value) {
                if (
                    Number(value) > tuningTips.value.maxYield ||
                    Number(value) < tuningTips.value.minYield
                ) {
                    return Promise.reject(
                        `收益率值需在${tuningTips.value.minYield}%~${tuningTips.value.maxYield}%范围内，请重新合理调整～`,
                    );
                } else if (Number(value) == tuningTips.value.nowYield) {
                    return Promise.reject('输入收益率值与原收益率值相同，请重新合理调整～');
                } else {
                    return Promise.resolve();
                }
            } else {
                return Promise.resolve();
            }
        }
    };
    const rules = {
        optimizeIncome: [
            { required: true, max: 100, trigger: ['blur'], validator: validateCheckAdjusting },
        ],
    };
    const searchKey = ref({
        areaCode: [],
        projectStatus: null,
        minCurrentProjectCapacity: '',
        maxCurrentProjectCapacity: '',
        dataTime: [],
        projectName: '',
    });
    const searchCont = ref({});
    const chooseListDetil = ref({});
    const dataList = ref([]);
    const page = ref({
        pageNo: 1,
        pageSize: 10,
        totalNum: 0,
    });
    const loading = ref(true);
    // 搜索
    const handleSearch = (e) => {
        console.log(e, '搜索内容');
        searchCont.value = { ...e.searchKey };
        page.value.pageNo = e.page || 1;
        initData();
    };
    // 初始化数据
    const initData = async () => {
        dataList.value = [];
        let { initDataList } = await useProjectHandle();
        const fieldsToCheck = [
            'installedCapacity',
            'deviceCapacity',
            'deviceNum',
            'yearPower',
            'fullLoadHours',
            'correctionCoefficient',
            'totalInvestmentAmount',
            'fundingRatio',
            'internalRateReturnAfterTax',
            'internalRateReturnBeforeTax',
            'itemType',
        ];
        await initDataList(searchCont.value, page, props.itemType).then((res) => {
            dataList.value = res.dataLists.value.map((item) => {
                return applyConditionalStatus(item, fieldsToCheck, item.projectStatus == 5);
            });
            page.value.totalNum = res.total.value;
            loading.value = res.loading.value;
        });
    };
    // 查看项目
    const goToProjectDetail = (record) => {
        router.push({
            path: '/anemometer/project/result',
        });
    };

    // 删除
    const openDeleteModal = ref(false);
    const openDeleteModalRef = ref(null);
    const handleDeleteFile = (file) => {
        // 用户行为日志--项目删除
        gtag('event', 'delete_project', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        openDeleteModal.value = true;
        nextTick(() => {
            openDeleteModalRef.value.openDeleteModalFn(file);
        });
    };
    // 弹窗操作之后更新列表
    const getUpdateList = (val) => {
        openDeleteModal.value = false;
        openTuningModal.value = false;
        if (val) {
            initData();
        }
    };
    // 获取页面分页
    const changePage = (val) => {
        let { pageNo, pageSize } = val;
        page.value.pageNo = pageNo;
        page.value.pageSize = pageSize;
        handleSearch({ searchKey: searchCont.value, page: pageNo });
    };

    // 查看报告结果生成页
    const goToResult = (record) => {
        sessionStorage.setItem('projectID', record.id);
        router.push({
            path:
                publicDataStore.headActiveKey == 'light'
                    ? '/light/reportResult'
                    : '/weatherAI/reportResult',
            query: {
                projectType: 1,
            },
        });
    };

    onBeforeMount(() => {
    });
    onMounted(async () => {
        // handleSearch({});
    });
</script>
<style scoped lang="scss">
    @import '../../project.scss';
    $primary-color: var(--theme);

    .my-project-list {
        height: 100%;
        .history-num {
            display: flex;
            align-items: center;
            cursor: pointer;
            color: $primary-color;

            .num-icon {
                margin-left: 5px;
                color: $primary-color;
            }
        }

        .green {
            color: $primary-color;
        }
    }
    .reason-icon {
        color: $primary-color;
    }

    .error-reason {
        display: inline-block;
        max-width: 200px;
        word-break: break-all;
    }
</style>
