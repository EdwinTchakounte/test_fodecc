import { GUICHETS, type Campaign } from "../types";
import { getCagnotteByGuichet } from "../store";
import { fmtMoney } from "../utils";

export default function CagnotteBar({ campaign }: { campaign: Campaign }) {
  const cagnotte = getCagnotteByGuichet(campaign);

  return (
    <div className="card">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {GUICHETS.map((g) => (
          <div
            key={g.id}
            className="rounded-lg bg-bg border border-line px-3 py-2"
            title={g.label}
          >
            <div className="text-[11px] text-muted truncate">{g.label}</div>
            <div className="text-sm font-medium tabular-nums">{fmtMoney(cagnotte[g.id])}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
