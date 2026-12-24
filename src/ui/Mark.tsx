/** Paper lockup on dark surfaces, Ink lockup on light surfaces. */
export function Mark() {
  return (
    <>
      <img className="mark mark-paper" src="/wordmark.svg" alt="Frame" />
      <img className="mark mark-ink" src="/wordmark-ink.svg" alt="" />
    </>
  );
}
