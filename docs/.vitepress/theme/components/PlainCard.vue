<script setup lang="ts">
interface Props {
  title: string
  icon?: string
  tone?: 'indigo' | 'amber' | 'emerald'
}

withDefaults(defineProps<Props>(), {
  icon: '✨',
  tone: 'indigo'
})
</script>

<template>
  <div class="plain-card" :class="`plain-card--${tone}`">
    <div class="plain-card__header">
      <span v-if="icon" class="plain-card__icon" aria-hidden="true">{{ icon }}</span>
      <h4 class="plain-card__title">{{ title }}</h4>
    </div>
    <div class="plain-card__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.plain-card {
  margin: 1.25rem 0;
  padding: 1.15rem 1.35rem;
  border-radius: 14px;
  border: 1px solid var(--vp-c-divider);
  background: var(--aw-card-bg, rgba(255, 255, 255, 0.72));
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 18px -6px rgba(15, 23, 42, 0.08);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.plain-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 26px -10px rgba(79, 70, 229, 0.16);
}

.plain-card--indigo {
  border-left: 4px solid #6366f1;
}

.plain-card--amber {
  border-left: 4px solid #f59e0b;
}

.plain-card--emerald {
  border-left: 4px solid #10b981;
}

.plain-card__header {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-bottom: 0.55rem;
}

.plain-card__icon {
  font-size: 1.2rem;
  line-height: 1;
}

.plain-card__title {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.plain-card__body {
  font-size: 0.95rem;
  line-height: 1.68;
  color: var(--vp-c-text-2);
}

.plain-card__body :deep(p:first-child) {
  margin-top: 0;
}

.plain-card__body :deep(p:last-child) {
  margin-bottom: 0;
}

.dark .plain-card {
  background: rgba(24, 24, 34, 0.76);
  box-shadow: 0 6px 22px -8px rgba(0, 0, 0, 0.45);
}
</style>
