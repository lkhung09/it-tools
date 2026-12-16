<script setup lang="ts">
import type { Group } from './password.service';
import { generatePassword, getPools, groups } from './password.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const length = ref<number | null>(20);
const keys = Object.keys(groups) as Group[];
const selected = ref<Group[]>(['uppercase', 'lowercase', 'numbers', 'symbols']);
const similar = ref(false);
const unique = ref(false);
const password = ref('');
const capacity = computed(() => getPools(selected.value, similar.value).join('').length);
const { copy } = useCopy({ source: password, text: t('tools.password-generator.copied') });

function refresh() {
  password.value = generatePassword(length.value ?? 0, selected.value, similar.value, unique.value);
}
watchEffect(refresh);
</script>

<template>
  <c-card>
    <n-form-item :label="t('tools.token-generator.length')" label-placement="left">
      <n-input-number v-model:value="length" :min="8" :max="128" :precision="0" />
    </n-form-item>
    <n-checkbox-group v-model:value="selected">
      <div grid gap-3 sm:grid-cols-2>
        <n-checkbox v-for="key in keys" :key="key" :value="key">
          {{ t(key === 'extra' ? 'tools.password-generator.extra' : `tools.token-generator.${key}`) }}
          <code v-if="key === 'extra' || key === 'symbols'">{{ groups[key] }}</code>
        </n-checkbox>
      </div>
    </n-checkbox-group>
    <n-divider />
    <div grid gap-3>
      <n-checkbox v-model:checked="unique">
        {{ t('tools.password-generator.unique') }}
      </n-checkbox>
      <n-checkbox v-model:checked="similar">
        {{ t('tools.password-generator.similar') }} (iI1loO0)
      </n-checkbox>
      <output v-if="password" class="password">{{ password }}</output>
      <n-alert v-else type="warning">
        {{ unique && capacity && (length ?? 0) > capacity
          ? `${t('tools.password-generator.limit')}: ${capacity}`
          : t('tools.password-generator.invalid') }}
      </n-alert>
      <div flex flex-wrap justify-center gap-3>
        <c-button :disabled="!password" @click="refresh">
          {{ t('tools.password-generator.generate') }}
        </c-button>
        <c-button :disabled="!password" @click="copy()">
          {{ t('tools.token-generator.button.copy') }}
        </c-button>
      </div>
    </div>
  </c-card>
</template>

<style scoped>
.password {
  padding: 1rem;
  background: #8881;
  border-radius: 6px;
  font: 1.3rem/1.5 monospace;
  text-align: center;
  overflow-wrap: anywhere;
  user-select: all;
}
</style>
