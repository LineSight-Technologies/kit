/** Catalog counterpart of the product's ArborBar for these two four-strip samples only. */
export function FourCutExample({ width }: { width: 48.5 | 49 }) {
  const edge = (width - 48) / 2;
  return (
    <div className="my-5" role="img" aria-label={`Four 12 inch cuts and ${edge} inch of trim on each side`}>
      <div className="mb-1 flex justify-between text-xs text-fg-3">
        <span>0″</span><span>12″</span><span>24″</span><span>36″</span><span>{width}″</span>
      </div>
      <div className="grid grid-cols-4 border-x-4 border-line-strong">
        {[1, 2, 3, 4].map(n => <span className="py-4 text-center font-semibold" key={n} data-strip-width={12}
          style={{ background: "#C7DDF0", color: "#1a1a1a", border: "0.5px solid currentColor" }}>12″</span>)}
      </div>
    </div>
  );
}
