import { useCollection, useDbSession } from "../lib/useDb";
import { errorMessage } from "../lib/format";
import { Button } from "../components/ui/button";
import { Notice } from "../components/ui/notice";
import { RefreshButton } from "../components/ui/refresh-button";
import { Skeleton } from "../components/ui/skeleton";

export interface Run {
  score: number;
  ending: string;
  playedAt: string;
}

/**
 * A round is over: keep it in the signed-in person's own saved data. Signed out, it only goes to
 * their best score on this device, so nothing from a stranger lands in anyone's list.
 */
export async function saveRun(input: Run): Promise<boolean> {
  const { collection } = await import("../lib/db");
  try {
    await collection<Run>("runs").add(input);
    return true;
  } catch {
    return false;
  }
}

/** This person's own rounds, newest first. Nobody else can read them. */
export function MyRuns({ className = "" }: { className?: string }) {
  const session = useDbSession();
  const runs = useCollection<Run>("runs", {
    enabled: session.signedIn,
    wallet: session.wallet ?? session.email,
    orderBy: "playedAt",
    dir: "desc",
    limit: 10,
  });

  return (
    <section className={"rounded-2xl border border-border bg-card p-4 " + className} aria-labelledby="my-runs-title">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 id="my-runs-title" className="text-sm font-semibold">
          Your last rounds
        </h2>
        {session.signedIn && <RefreshButton />}
      </div>
      {!session.signedIn ? (
        <p className="text-sm text-muted-foreground">Sign in to keep a private list of your rounds.</p>
      ) : runs.loading ? (
        <div className="space-y-2">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      ) : runs.error ? (
        <Notice tone="danger" title="Your rounds didn't load">
          {errorMessage(runs.error)}
        </Notice>
      ) : !runs.records.length ? (
        <p className="text-sm text-muted-foreground">No rounds saved yet. Play one and it lands here.</p>
      ) : (
        <ol className="space-y-1 text-sm">
          {runs.records.map((r) => (
            <li key={r.key} className="flex items-center gap-3">
              <span className="tabular-nums font-semibold">{Number(r.value.score).toLocaleString()}</span>
              <span className="min-w-0 flex-1 truncate text-muted-foreground">{r.value.ending}</span>
              <Button
                variant="ghost"
                size="sm"
                aria-label={"Delete the round with " + r.value.score + " points"}
                onClick={() => void runs.remove(r.key).catch(() => {})}
              >
                Remove
              </Button>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-2 text-xs text-muted-foreground">Private to your sign-in. Only you can see these.</p>
    </section>
  );
}
