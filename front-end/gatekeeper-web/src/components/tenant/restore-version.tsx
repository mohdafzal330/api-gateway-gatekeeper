"use client";

import { useState, useTransition } from "react";
import { restoreRouteVersionAction } from "@/app/(console)/tenant/actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Alert, Spinner } from "@/components/ui/form";

export function RestoreVersionButton({ routeId, versionNumber, nextVersion }: { routeId: number; versionNumber: number; nextVersion: number }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function restore() {
    setError(undefined);
    startTransition(async () => {
      const result = await restoreRouteVersionAction(routeId, versionNumber);
      if (result.error) setError(result.error);
      else setOpen(false);
    });
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Restore
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        size="sm"
        title={`Restore version ${versionNumber}?`}
        description={
          <>
            The route&apos;s configuration goes back to how it was in v{versionNumber}. This is saved as a new version
            (v{nextVersion}), so nothing in the history is lost. Whether the route is on or off stays as it is now.
          </>
        }
      >
        <div className="space-y-5">
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={restore} disabled={pending}>
              {pending && <Spinner />}
              Restore v{versionNumber}
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
