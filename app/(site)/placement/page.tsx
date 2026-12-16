import { permanentRedirect } from "next/navigation";

/** /placement: the placement cell's main page is /about/placement. */
export default function PlacementIndex() {
  permanentRedirect("/about/placement");
}
