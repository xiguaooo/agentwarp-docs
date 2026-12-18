<script setup lang="ts">
interface Props {
  title: string
  eyebrow?: string
  href?: string
  icon?: string
  tone?: 'indigo' | 'amber' | 'emerald'
}

defineProps<Props>()
</script>

<template>
  <component
    :is="href ? 'a' : 'div'"
    :href="href"
    class="plain-card"
    :class="{ 'plain-card--interactive': Boolean(href) }"
  >
    <div class="plain-card__header">
      <span v-if="eyebrow" class="plain-card__eyebrow">{{ eyebrow }}</span>
      <div class="plain-card__title-row">
        <h4 class="plain-card__title">{{ title }}</h4>
        <span v-if="href" class="plain-card__arrow" aria-hidden="true">→</span>
      </div>
    </div>
    <div class="plain-card__body">
      <slot />
    </div>
  </component>
</template>

<style scoped>
.plain-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0.75rem 0;
  padding: 1.35rem 1.45rem;
  border-radius: 18px;
  border: 1px solid var(--aw-glass-border, rgba(0, 0, 0, 0.06));
  background: var(--aw-glass-card, rgba(255, 255, 255, 0.68));
  backdrop-filter: saturate(160%) blur(20px);
  -webkit-backdrop-filter: saturate(160%) blur(20px);
  box-shadow:
    var(--aw-glass-highlight, inset 0 1px 0 rgba(255, 255, 255, 0.85)),
    var(--aw-glass-shadow, 0 4px 20px -12px rgba(0, 0, 0, 0.08));
  text-decoration: none;
  color: inherit;
  transition:
    transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.24s ease,
    border-color 0.24s ease,
    box-shadow 0.24s ease;
}

.plain-card:hover {
  transform: translateY(-2px);
  background: var(--aw-glass-card-hover, rgba(255, 255, 255, 0.84));
  border-color: var(--aw-glass-border-strong, rgba(0, 0, 0, 0.11));
  box-shadow:
    var(--aw-glass-highlight, inset 0 1px 0 rgba(255, 255, 255, 0.85)),
    var(--aw-glass-shadow-hover, 0 12px 30px -14px rgba(0, 0, 0, 0.12));
}

.plain-card__header {
  margin-bottom: 0.65rem;
}

.plain-card__eyebrow {
  display: inline-block;
  margin-bottom: 0.4rem;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}

.plain-card__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.plain-card__title {
  margin: 0;
  font-size: 1.04rem;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--vp-c-text-1);
}

.plain-card__arrow {
  font-size: 0.95rem;
  color: var(--vp-c-text-3);
  transition: transform 0.2s ease, color 0.2s ease;
}

.plain-card--interactive:hover .plain-card__arrow {
  transform: translateX(3px);
  color: var(--vp-c-brand-1);
}

.plain-card__body {
  font-size: 0.92rem;
  line-height: 1.66;
  color: var(--vp-c-text-2);
}

.plain-card__body :deep(p:first-child) {
  margin-top: 0;
}

.plain-card__body :deep(p:last-child) {
  margin-bottom: 0;
}

.plain-card__body :deep(a) {
  color: var(--vp-c-brand-1);
  text-decoration: none;
  font-weight: 500;
}

.plain-card__body :deep(a:hover) {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
