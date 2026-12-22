import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Skeleton, SkeletonRow, SkeletonText, SkeletonTile } from "./skeleton";

const meta = MANIFEST.find((m) => m.id === "skeleton")!;

export const skeletonEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Blocks",
      render: () => (
        <div className="flex flex-wrap items-end gap-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-9 w-28" />
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-24 w-40 rounded-lg" />
        </div>
      ),
      code: `<Skeleton className="h-4 w-40" />
<Skeleton className="h-9 w-28" />
<Skeleton className="size-8 rounded-full" />`,
    },
    {
      title: "SkeletonText",
      render: () => (
        <div className="flex w-80 flex-col gap-6">
          <SkeletonText />
          <SkeletonText lines={2} />
          <SkeletonText lines={1} />
        </div>
      ),
      code: `<SkeletonText />          // 3 lines
<SkeletonText lines={2} />`,
    },
    {
      title: "A list loading: bars shaped like the rows that are coming",
      render: () => (
        <div className="w-full max-w-xl overflow-hidden rounded-lg border border-line bg-surface-card">
          <div className="flex h-11 items-center gap-4 border-b border-line px-3 text-label font-medium text-fg-3">
            <span className="w-24">Record</span>
            <span className="flex-1">Customer</span>
            <span className="w-24 text-right">Ship by</span>
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex h-12 items-center gap-4 border-b border-line px-3 last:border-b-0">
              <span className="w-24">
                <Skeleton className="h-4 w-4/5" />
              </span>
              <span className="flex-1">
                <Skeleton className="h-4 w-32" />
              </span>
              <span className="flex w-24 justify-end">
                <Skeleton className="h-4 w-16" />
              </span>
            </div>
          ))}
        </div>
      ),
      code: `{loading ? <Skeleton className="h-4 w-32" /> : order.customer}`,
      wide: true,
    },
    {
      title: "SkeletonRow (table loading)",
      render: () => (
        <div className="w-full max-w-xl overflow-hidden rounded-lg border border-line bg-surface-card">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow cells={6} className="border-b-0" />
        </div>
      ),
      code: `{Array.from({ length: pageSize }, (_, i) => <SkeletonRow key={i} cells={columns.length} />)}`,
      wide: true,
    },
    {
      title: "SkeletonTile (stat loading)",
      render: () => (
        <div className="grid w-full max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
          <SkeletonTile />
          <SkeletonTile />
          <SkeletonTile />
          <SkeletonTile />
        </div>
      ),
      code: `<StatRow>{loading ? <SkeletonTile /> : <StatTile … />}</StatRow>`,
      wide: true,
    },
    {
      title: "In context: order detail loading",
      render: () => (
        <div className="flex w-full max-w-xl flex-col gap-4 rounded-lg border border-line bg-surface-card p-4 shadow-ls-1">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-md" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-9 w-24" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <SkeletonText lines={2} />
            <SkeletonText lines={2} />
            <SkeletonText lines={2} />
          </div>
        </div>
      ),
      wide: true,
    },
  ],
  props: [
    { name: "className", type: "string", description: "Give it the height, width and radius of the content it replaces." },
    { name: "lines", type: "number", default: "3", description: "SkeletonText only. The last line is two-thirds wide." },
    { name: "cells", type: "number", default: "4", description: "SkeletonRow only. Number of cell placeholders." },
  ],
};
