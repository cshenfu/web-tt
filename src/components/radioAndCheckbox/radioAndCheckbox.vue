<template>
    <a-radio-group v-model:value="radioValue" :options="radioOptions" />
    <a-checkbox-group v-if="radioValue" class="checkbox-group" v-model:value="checkboxValue" name="checkboxgroup" :options="checkboxData" />
</template>
<script setup>
import { ref } from 'vue';
const radioValue = ref(0);
const checkboxValue = ref([]);
const radioOptions = [{
    label: '系统默认',
    value: 0
}, {
    label: '有',
    value: 1
}]
const props = defineProps({
    // 默认选中的
    checkboxData: {
        type: Array,
        default: () => []
    }
})
const getData = () => {
    if (radioValue.value) {
        if (checkboxValue.value.length) {
            return checkboxValue.value;
        } else {
            return -1;
        }
    } else {
        return 0;
    }
}
</script>
<style scoped lang="scss">
.checkbox-group{
    display: block;
    margin-top: 16px;
}
</style>