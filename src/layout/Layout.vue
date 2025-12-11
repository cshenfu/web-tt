<template>
    <a-layout>
        <!-- <a-affix :offset-top="top"> -->
        <Head class="fix-top"></Head>
        <!-- </a-affix> -->
        <a-layout class="content-box">
            <left-menu v-if='showLeftmenu'></left-menu>
            <a-layout-content class="right-box">
                <router-view></router-view>
            </a-layout-content>
        </a-layout>
    </a-layout>
</template>

<script setup>
    import {watch,ref} from 'vue'
    import Head from '@/components/head/Head.vue';
    import CopyRight from '../components/copyRight/CopyRight.vue';
    import LeftMenu from './components/LeftMenu.vue';
    import {useRoute} from 'vue-router'
    const route = useRoute()
    const showLeftmenu =  ref(true)
    watch(()=>route.path, (val) => {
        console.log('route.path',val)
        console.log(route.meta)
        showLeftmenu.value =  route.meta?.leftMenu ? true : false;
    },{immediate:true})
</script>

<style lang="scss" scoped>
$primary-overall-color: var(--themeOverall);
    .ant-layout {
        background: $primary-overall-color;
        height: calc(100vh);
        overflow: hidden;
        .fix-top{
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            z-index: 1001;
        }
        :deep(.ant-layout-sider-children) {
            height: 100%;
        }
    }
    .right-box {
        // overflow-y: auto
    }
    .content-box{
        padding-top: 50px;
    }

    .ant-layout-content {
        background-color: transparent;
        // background-color: #F5F6FA;
    }

    .custom-dark-layout-content {
        height: calc(100% - 47px);
        background-color: transparent;
    }

    .custom-dark-layout-header {
        box-shadow: 0 0 35px #737373;
    }
</style>
