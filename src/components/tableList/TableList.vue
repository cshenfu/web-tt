<template>
  <div class="table-list">
    <a-table
      :loading="loading"
      :scroll="{y:height,x:width}"
      ref="tableList"
      :dataSource="tableData"
      :columns="tableColumn"
      :pagination="false"
      v-bind="$attrs"
    >
    <template #headerCell="{ column,title, record }">
      <template v-if="column.selfHeader">
        <template v-if="title.split('|').length > 1">
          <p>{{ title.split('|')[0] }}</p>
          <p style="margin-top: -8px">{{ title.split('|')[1] }}</p>
        </template>
      </template>
    </template>
    <template #bodyCell="{ column, text, record }">
      <template v-if="column.scopedSlots" slot-scope="text,record">
        <slot :name="column.scopedSlots?column.scopedSlots:''" v-bind="record" ></slot>
      </template>
    </template>
    </a-table>
    <div v-if="isShowPage && page.totalNum > 10" class="table-pagination">
      <a-pagination
          v-model:current="page.current"
          v-model:page-size="page.size"
          :total="page.totalNum"
          :show-total="(total) => `共${total}条`"
          @change="changePage"
        />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, computed, watch } from 'vue';
const props = defineProps({
  loading: {
      type: Boolean,
      default: false
  },
  width: {
    type: Number,
    default: 800
  },
  height: {
    type: Number,
    default: window.innerHeight - 350
  },
  // 表格数据
  tableData: {
    type: Array,
    default: () => []
  },
  // 表格列
  tableColumn: {
    type: Array,
  },
  // 是否展示分页
  isShowPage: {
    type: Boolean,
    default: true
  },
  // 传入的分页参数
  page: { 
      type: Object,
  },
  pageSizeOptions: {
    type: Array,
    default: () => ['10', '20', '50','100']
  }
})
const emit = defineEmits(['changePage'])
//改变页码
const changePage = (page, pageSize) =>{
  emit('changePage',{ pageNo:page, pageSize})
}
// 解决重置搜索页码没有变化问题
watch(() => props.page , (pageValue) => {
  props.page.current = pageValue.pageNo;
}, {
  deep: true,
  immediate: true
})
</script>
<style scoped lang='scss'>
.table-list {
  // margin-top: 16px;
  :deep(.ant-table-wrapper .ant-table-tbody >tr.ant-table-row:hover>td,.ant-table-wrapper .ant-table-tbody >tr >td.ant-table-cell-row-hover){
    // background: #036B64;
  }
}
.table-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>