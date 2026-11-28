"use client";

export default function TourButton() {
  return (
    <button type="button" className="btn btn-quiet" onClick={() => dispatchEvent(new Event("tour"))}>
      <svg viewBox="0 0 16 16" width={14} height={14} aria-hidden="true"><path d="M4 2.5L13 8L4 13.5Z" /></svg>
      Autopilot tour
    </button>
  );
}
