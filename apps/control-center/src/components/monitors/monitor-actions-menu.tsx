"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Copy, Ellipsis, Trash2 } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

function DeleteButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" variant="destructive" disabled={pending}>
            {pending ? "Suppression…" : "Supprimer l'alerte"}
        </Button>
    );
}

export function MonitorActionsMenu({
    monitorId,
    monitorName,
    deleteAction,
}: {
    monitorId: number;
    monitorName: string;
    deleteAction: () => Promise<void>;
}) {
    const [confirming, setConfirming] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);

    async function copyId() {
        try {
            await navigator.clipboard.writeText(String(monitorId));
            toast.success("Numéro de l'alerte copié");
        } catch {
            toast.error(`Le numéro ${monitorId} n'a pas pu être copié`);
        }
    }

    return (
        <Dialog open={confirming} onOpenChange={setConfirming}>
            <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                    <Button
                        ref={trigger}
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Plus d'actions"
                    >
                        <Ellipsis className="size-4" />
                    </Button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                    <DropdownMenu.Content
                        align="end"
                        sideOffset={6}
                        collisionPadding={12}
                        onCloseAutoFocus={(event) => {
                            if (confirming) event.preventDefault();
                        }}
                        className="dashboard-popover bg-popover text-popover-foreground z-50 min-w-48 rounded-xl border p-1 shadow-lg"
                    >
                        <DropdownMenu.Item
                            onSelect={copyId}
                            className="data-[highlighted]:bg-accent flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm outline-none"
                        >
                            <Copy className="size-3.5" />
                            Copier le numéro
                            <span className="text-muted-foreground ml-auto pl-2 text-xs tabular-nums">
                                {monitorId}
                            </span>
                        </DropdownMenu.Item>
                        <DropdownMenu.Separator className="bg-border my-1 h-px" />
                        <DropdownMenu.Item
                            onSelect={() => setConfirming(true)}
                            className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-red-600 outline-none data-[highlighted]:bg-red-500/10 dark:text-red-400"
                        >
                            <Trash2 className="size-3.5" />
                            Supprimer l&apos;alerte
                        </DropdownMenu.Item>
                    </DropdownMenu.Content>
                </DropdownMenu.Portal>
            </DropdownMenu.Root>
            <DialogContent
                showCloseButton={false}
                className="sm:max-w-sm"
                onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    trigger.current?.focus();
                }}
            >
                <DialogHeader>
                    <DialogTitle>Supprimer cette alerte ?</DialogTitle>
                    <DialogDescription className="[overflow-wrap:anywhere]">
                        L&apos;alerte « {monitorName} » et ses annonces
                        enregistrées seront supprimées définitivement.
                    </DialogDescription>
                </DialogHeader>
                <form action={deleteAction}>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                Annuler
                            </Button>
                        </DialogClose>
                        <DeleteButton />
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
