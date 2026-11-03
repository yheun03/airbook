<template>
    <span class="onair-brand-logo" aria-hidden="true">
        <img :src="`${runtimeConfig.app.baseURL}images/projects/onair/reference/logo__koreanair.svg`" alt="" />
        <img v-if="skyteam" class="onair-brand-logo__skyteam"
            :src="`${runtimeConfig.app.baseURL}images/projects/onair/reference/logo__skyteam.svg`" alt="" />
    </span>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ skyteam?: boolean }>(), { skyteam: false });
const runtimeConfig = useRuntimeConfig();
</script>
