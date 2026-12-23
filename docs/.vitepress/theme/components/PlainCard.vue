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
  border-radius: 16px;
  border: 1px solid var(--aw-line, #e2e5ee);
  background: color-mix(in srgb, var(--aw-card, #ffffff) 92%, transparent);
  box-shadow: var(--sh-1), var(--sh-inset);
  text-decoration: none;
  color: inherit;
  transition:
    transform 0.26s var(--ease, ease),
    border-color 0.26s var(--ease, ease),
    box-shadow 0.26s var(--ease, ease);
}

.plain-card:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, var(--aw-brand, #5e4ae3) 38%, var(--aw-line-2, #cfd5e3));
  box-shadow: var(--sh-2);
}

.plain-card__header {
  margin-bottom: 0.65rem;
}

.plain-card__eyebrow {
  display: inline-block;
  margin-bottom: 0.4rem;
  font-family: var(--aw-mono, monospace);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--aw-ink-3, #7c8496);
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
  font-weight: 650;
  letter-spacing: -0.015em;
  color: var(--aw-ink, #16181d);
}

.plain-card__arrow {
  font-size: 0.95rem;
  color: var(--aw-ink-3, #7c8496);
  transition: transform 0.2s ease, color 0.2s ease;
}

.plain-card--interactive:hover .plain-card__arrow {
  transform: translateX(3px);
  color: var(--aw-brand, #5e4ae3);
}

.plain-card__body {
  font-size: 0.92rem;
  line-height: 1.72;
  color: var(--aw-ink-2, #4b5262);
}

.plain-card__body :deep(p:first-child) {
  margin-top: 0;
}

.plain-card__body :deep(p:last-child) {
  margin-bottom: 0;
}

.plain-card__body :deep(a) {
  color: var(--aw-brand, #5e4ae3);
  text-decoration: none;
  font-weight: 500;
}

.plain-card__body :deep(a:hover) {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
