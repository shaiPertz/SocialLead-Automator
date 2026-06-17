// Fixed decorative gradient blobs matching the Aurora design handoff.
export default function AuroraBackground() {
  return (
    <>
      <div
        className="pointer-events-none fixed -right-40 -top-56 z-0 h-[680px] w-[680px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(99,102,241,0.30), transparent 68%)" }}
      />
      <div
        className="pointer-events-none fixed -bottom-72 -left-44 z-0 h-[720px] w-[720px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(168,85,247,0.20), transparent 68%)" }}
      />
      <div
        className="pointer-events-none fixed left-[30%] top-[40%] z-0 h-[480px] w-[480px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(56,189,248,0.10), transparent 70%)" }}
      />
    </>
  );
}
