import { useEffect, type ReactNode } from "react";
import {
  IconVolumeFilled,
  IconVolume2Filled,
  IconVolume3Filled,
} from "@/components/shared/filled-icons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  frostedDialogOverlay,
  frostedDialogPanel,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { usePlaybackStore } from "@/lib/store/playback";
import { useVolumeDialog } from "@/lib/store/volume-dialog";
import { VOLUME_STEP } from "@/lib/shortcut-keys";
import { cn } from "@/lib/utils";

const clamp = (value: number) => Math.max(0, Math.min(1, value));

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="min-w-5 rounded-md border border-w120 bg-w040 px-1.5 py-0.5 text-center text-[11px] font-medium text-t3">
      {children}
    </kbd>
  );
}

/**
 * Keyboard-driven volume modal (Cmd/Ctrl+L). Because the global arrow
 * shortcuts defer to whatever control has focus, this gives a reliable
 * place to change the volume anywhere in the app.
 */
export function VolumeDialog() {
  const open = useVolumeDialog((s) => s.open);
  const setOpen = useVolumeDialog((s) => s.setOpen);
  const volume = usePlaybackStore((s) => s.volume);
  const muted = usePlaybackStore((s) => s.muted);
  const setVolume = usePlaybackStore((s) => s.setVolume);
  const toggleMute = usePlaybackStore((s) => s.toggleMute);

  const pct = muted ? 0 : Math.round(volume * 100);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // The slider owns the arrow keys when it is focused; Radix steps
      // it natively, so don't double-adjust here.
      if (
        e.target instanceof HTMLElement &&
        e.target.closest('[role="slider"]')
      ) {
        return;
      }

      const store = usePlaybackStore.getState();
      const bump = (direction: number) =>
        store.setVolume(clamp(store.volume + direction * VOLUME_STEP));

      switch (e.key) {
        case "ArrowUp":
        case "ArrowRight":
        case "+":
        case "=":
          e.preventDefault();
          bump(1);
          break;
        case "ArrowDown":
        case "ArrowLeft":
        case "-":
        case "_":
          e.preventDefault();
          bump(-1);
          break;
        case "m":
        case "M":
          e.preventDefault();
          store.toggleMute();
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const Icon =
    muted || volume === 0
      ? IconVolume3Filled
      : volume < 0.6
        ? IconVolume2Filled
        : IconVolumeFilled;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        overlayClassName={frostedDialogOverlay}
        className={cn(
          "w-[440px] max-w-[calc(100vw-2rem)] gap-0 overflow-hidden rounded-[20px] p-0 sm:max-w-[440px]",
          "shadow-[0_30px_70px_-20px_var(--k850)]",
          frostedDialogPanel,
        )}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-px top-0 z-[1] h-px bg-[linear-gradient(90deg,transparent,var(--w160),transparent)]"
        />
        <div className="flex flex-col gap-6 px-7 py-7">
          <header className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full border border-w090 bg-w050 text-t2">
              <Icon className="size-5" />
            </span>
            <div className="flex flex-col gap-1">
              <DialogTitle className="text-[17px] font-bold leading-none tracking-[-0.01em] text-t1">
                Volume
              </DialogTitle>
              <DialogDescription className="text-[12.5px] leading-none text-t5">
                {muted ? "Muted" : "Adjust the output level"}
              </DialogDescription>
            </div>
            <span className="ml-auto text-[28px] font-bold leading-none tabular-nums text-t1">
              {pct}
              <span className="ml-0.5 align-top text-[13px] font-medium text-t5">
                %
              </span>
            </span>
          </header>

          <Slider
            value={[pct]}
            max={100}
            step={1}
            aria-label="Volume"
            onValueChange={([value]) => setVolume(value / 100)}
          />

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={toggleMute}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-w090 bg-w050 px-3 py-1.5 text-[12.5px] font-medium text-t2 transition-colors duration-[140ms] hover:bg-w090 hover:text-t1"
            >
              <Icon className="size-4" />
              {muted ? "Unmute" : "Mute"}
            </button>
            <div className="flex items-center gap-3 text-[11px] text-t5">
              <span className="flex items-center gap-1">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd>
                Adjust
              </span>
              <span className="flex items-center gap-1">
                <Kbd>M</Kbd>
                Mute
              </span>
              <span className="flex items-center gap-1">
                <Kbd>Esc</Kbd>
                Close
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
