<template>
    <table-list
        class="project-table"
        :loading="loading"
        :tableData="dataList"
        :tableColumn="tableColumn"
        :page="page"
        :height="windowHeight - 570"
        @changePage="changePage"
    >
        <template #payWay="record">
            {{ record.payWay && record.payWay == 1 ? '试用服务' : '按次付费' }}
        </template>
        <template #startTimeAndEndTime="record">
            {{ record.startTimeSelf }}~{{ record.endTimeSelf }}
        </template>
        <template #payNum="record">
            {{ record.payNum }} 
            <a-tag color="#87d068" style="margin-left: 8px;" v-if="record.isPresent == 1">赠送</a-tag>
        </template>
        <template #remark="record">
            <a-popover overlay-class-name="name-popover-self">
                <template #content>
                    {{ record.remark }}
                </template>
                <div class="ellipsis-text-name">{{ record.remark }}</div>
            </a-popover>
        </template>
    </table-list>
</template>

<script setup>
    import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, watch } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import dayjs from 'dayjs';
    import TableList from '@/components/tableList/TableList.vue';
    import { getPackageDetail, getPackageOrder } from '@/api/modules/reportIndex';
    import {
        OPENGING_RECORD_TABLE_LIST_CLOUMN,
        USAGE_RECORD_TABLE_LIST_CLOUMN,
    } from '../myPackage';
    const props = defineProps({
        activeKey: {
            type: Number,
        },
        itemType: {
            type: Number,
        },
    });
    const route = useRoute();
    const router = useRouter();
    const windowHeight = ref(window.innerHeight);
    const tableColumn = ref([]);
    const loading = ref(false);
    const dataList = ref([]);
    const page = ref({
        pageNo: 1,
        pageSize: 10,
        totalNum: 0,
    });
    // 获取页面分页
    const changePage = (val) => {
        let { pageNo, pageSize } = val;
        page.value.pageNo = pageNo;
        page.value.pageSize = pageSize;
        initData();
    };

    // 初始化数据
    const initData = async () => {
        dataList.value = [];
        let data = {
            itemType: props.itemType,
            companyId: sessionStorage.getItem('userId'),
            pageNo: page.value.pageNo,
            pageSize: page.value.pageSize,
        };
        try {
            let res =
                props.activeKey == 1 ? await getPackageOrder(data) : await getPackageDetail(data);
            if (res.data?.list) {
                dataList.value = res.data.list.map((m) => {
                    return {
                        ...m,
                        createTimeSelf: dayjs(m.createTime).format('YYYY-MM-DD HH:mm:ss'),
                        startTimeSelf: dayjs(m.startTime).format('YYYY-MM-DD'),
                        endTimeSelf: dayjs(m.endTime).format('YYYY-MM-DD'),
                    };
                });
                page.value.totalNum = res.data.total;
            } else {
                dataList.value = [];
                page.value.totalNum = 0;
            }
        } catch (err) {
            console.log(err);
        }
    };
    const goAttachment = (row) => {
        console.log(row, '附件点击');
    }
    watch(
        [() => props.activeKey, () => props.itemType],
        (nl, ol) => {
            dataList.value = [];
            page.value.pageNo = 1;
            if (nl[0] == 1) {
                tableColumn.value = OPENGING_RECORD_TABLE_LIST_CLOUMN;
            } else {
                tableColumn.value = USAGE_RECORD_TABLE_LIST_CLOUMN;
            }
            initData();
        },
        {
            deep: true,
            immediate: true,
        },
    );
    onBeforeMount(() => {
        tableColumn.value = OPENGING_RECORD_TABLE_LIST_CLOUMN;
    });
    onMounted(() => {
        //console.log('3.-组件挂载到页面之后执行-------onMounted')
    });
    watchEffect(() => {});
</script>
<style scoped lang="scss">
@import '@/pages/projectManage/project.scss';
    .project-table {
        margin: 16px 24px;
    }
</style>
