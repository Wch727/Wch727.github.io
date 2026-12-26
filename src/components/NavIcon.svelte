<script lang="ts">
  const paths = {
    sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    moon: 'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
    auto: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3v18',
    search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15.2 15.2 21 21',
    next: 'm9 5 7 7-7 7',
  }
  let { icon, class: className }: {icon:keyof typeof paths; class:string} = $props()
</script>
<svg class={className} aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24"
     stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round">
  <path d={paths[icon]} />
  {#if icon==='auto'}<path fill="currentColor" d="M12 3a9 9 0 0 1 0 18Z"/>{/if}
</svg>
