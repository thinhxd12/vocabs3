<script module lang="ts">
  // Shared modal chrome so every header reads the same.
  export const modalHeader =
    "flex h-8 shrink-0 items-center justify-between bg-black pl-2 text-white";
  export const modalTitle =
    "font-roslindale text-base font-semibold leading-none";
  export const modalClose =
    "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] text-white/70 hover:text-red-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-300";
</script>

<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    showModal?: boolean;
    label: string;
    children?: Snippet;
  }

  let { showModal = $bindable(false), label, children }: Props = $props();

  let dialog = $state<HTMLDialogElement>();

  $effect(() => {
    if (!dialog) return;
    if (showModal && !dialog.open) dialog.showModal();
    else if (!showModal && dialog.open) dialog.close();
  });
</script>

<dialog
  bind:this={dialog}
  aria-label={label}
  onclose={() => (showModal = false)}
  onclick={(event) => {
    if (event.target === dialog) dialog?.close();
  }}
  class="mx-auto my-auto h-dvh max-h-none max-w-none overflow-y-auto border-0 bg-transparent p-0"
>
  {#if showModal}
    {@render children?.()}
  {/if}
</dialog>

<style>
  dialog::backdrop {
    background: rgb(0 0 0 / 0.3);
    backdrop-filter: blur(3px);
  }
</style>
