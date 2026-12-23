<template>
  <svg
    class="guide-arrow"
    viewBox="0 0 42 28"
    fill="none"
    stroke="currentColor"
    stroke-width="3"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M3 5Q15 23 37 15M27 8l11 7-8 10" />
  </svg>
</template>
<style scoped>
.guide-arrow {
  color: #ffce62;
  width: 34px;
  height: 26px;
  flex-shrink: 0;
  pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) {
  .guide-arrow {
    animation: point 1.25s ease-in-out 3 alternate;
  }
}
@keyframes point {
  to {
    transform: translateX(5px);
  }
}
</style>
