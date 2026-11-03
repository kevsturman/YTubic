import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  frostedDialogOverlay,
  frostedDialogPanel,
} from "@/components/ui/dialog";
import { IconX } from "@tabler/icons-react";
import { useShortcutsDialog } from "@/lib/store/shortcuts-dialog";
import { SHORTCUT_GROUPS } from "@/lib/shortcuts";
import { cn } from "@/lib/utils";

export function ShortcutsDialog() {
  const open = useShortcutsDialog((s) => s.open);
  const setOpen = useShortcutsDialog((s) => s.setOpen);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        overlayClassName={frostedDialogOverlay}
        className={cn(
          "flex max-h-[min(640px,85vh)] w-[680px] max-w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden rounded-[20px] p-0 sm:max-w-[680px]",
          "shadow-[0_30px_70px_-20px_var(--k850)]",
          frostedDialogPanel,
        )}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-px top-0 z-[1] h-px bg-[linear-gradient(90deg,transparent,var(--w160),transparent)]"
        />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute right-4 top-4 z-[2] grid size-7 cursor-pointer place-items-center rounded-lg border border-w070 bg-w030 text-t6 transition-colors duration-[140ms] hover:bg-w080 hover:text-t2"
        >
          <IconX className="size-3" />
          <span className="sr-only">Close</span>
        </button>

        <header className="flex flex-col gap-1 px-7 pb-5 pt-7">
          <DialogTitle className="text-[20px] font-bold leading-none tracking-[-0.02em] text-t1">
            Keyboard shortcuts
          </DialogTitle>
          <DialogDescription className="text-[13px] text-t5">
            Shortcuts are disabled while typing or when a dialog is open.
          </DialogDescription>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-x-8 gap-y-7 overflow-y-auto px-7 pb-7 sm:grid-cols-2">
          {SHORTCUT_GROUPS.map((group) => (
            <section key={group.title} className="flex flex-col gap-2">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-t5">
                {group.title}
              </h3>
              <div className="flex flex-col gap-1">
                {group.entries.map((entry, idx) => (
                  <div
                    key={`${group.title}-${idx}`}
                    className="flex items-center justify-between gap-4 rounded-lg px-1 py-1.5"
                  >
                    <span className="text-[13px] text-t3">{entry.label}</span>
                    <div className="flex items-center gap-1">
                      {entry.keys.map((key) => (
                        <kbd
                          key={key}
                          className="min-w-6 rounded-md border border-w120 bg-w040 px-1.5 py-0.5 text-center text-[11px] font-medium text-t3"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
