import { memo } from "react";

/**
 * CinemaAtmosphere — Fond neutre de salle obscure, sans blobs lumineux ni halos colorés.
 */
export const CinemaAtmosphere = memo(function CinemaAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-10 select-none bg-[#0c0b12]"
    />
  );
});

export default CinemaAtmosphere;
