<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

useHead({
  title: `${props.error?.statusCode || 404} 页面未找到 | ROUTE LAB 路由实验室`,
  meta: [{ name: 'robots', content: 'noindex, nofollow' }]
})

const handleReset = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="error-wrap">
    <div class="lab-panel error-card">
      <span class="tech-code tech-code--dark">ERR-{{ error?.statusCode || 404 }}</span>
      <h1>请求的实验索引或页面不存在</h1>
      <p class="muted">
        {{ error?.statusMessage || '该路径尚未收录、属于待核验草稿，或已被移出公开索引。' }}
      </p>
      <div class="error-actions">
        <button type="button" class="btn btn--primary" @click="handleReset">返回路由实验室首页</button>
        <NuxtLink to="/market/catalog/" class="btn">查看 56 家服务目录</NuxtLink>
        <NuxtLink to="/lab/diagnose/" class="btn">打开连接故障诊断台</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.error-wrap {
  min-block-size: 70svh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
}

.error-card {
  max-inline-size: 560px;
  width: 100%;
}

.error-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}
</style>
