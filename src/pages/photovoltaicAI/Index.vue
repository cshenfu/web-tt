<template>
    <a-config-provider :locale="zhCN"  :theme="{
      token: {
        colorPrimary: '#FF8411',
      }
    }">
    <div class="align-center">
        <router-view></router-view>
    </div>
    </a-config-provider>
</template>
<style scoped lang="scss">
</style>
<script setup>
  import zhCN from 'ant-design-vue/es/locale/zh_CN';
</script>
