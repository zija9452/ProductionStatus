/** The red Rush tag after an order number, the same in every list (owner 2026-11-16: on till the end). */
export const RushTag = ({ on }: { on: boolean }) => (on ? <span className="ml-1.5 bg-bad-soft px-1.5 py-px font-sans text-[10.5px] font-semibold text-bad">Rush</span> : null);
