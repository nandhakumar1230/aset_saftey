/**
 * The CC BY 4.0 (Sketchfab) 3D models in the course pages' hero scenes, which the licence requires us to credit;
 * listed only on /credits (the ASET liveries and repaints are our modifications). Everything else in the scenes
 * is CC0 (Poly Haven) or built from scratch and needs no credit.
 */
export type Credit = { title: string; url: string; author: string; profile: string };

const sf = (title: string, slug: string, author: string, user: string): Credit => ({
  title,
  url: `https://sketchfab.com/3d-models/${slug}`,
  author,
  profile: `https://sketchfab.com/${user}`,
});

export const SCENE_CREDITS: Record<string, { label: string; models: Credit[] }> = {
  "/aviation": {
    label: "3D aircraft",
    models: [sf("Airbus A320-200", "airbus-a320-200-02470bf974e645f78f5d9385a333e9e0", "Dlourine", "fDlruosne")],
  },
  "/logistics": {
    label: "3D models",
    models: [
      sf("Container Ship", "container-ship-aaa41cca946b4a08bc08cf692b7757be", "RM02", "RM02"),
      sf("Ship To Shore Crane", "ship-to-shore-crane-401069fccf814da7a4f9ce5a51487548", "JakeBradley", "JakeBradley"),
      sf("MAN TGX 2010 V8 – High-Detail Semi-Truck", "man-tgx-2010-v8-high-detail-semi-truck-34ce748d9a4b4de7b035cfe5cb97f5d1", "DevPoly3D", "DevPoly3D"),
      sf("Classic Shipping Container (Free/Gameready)", "classic-shipping-container-freegameready-772f4be391a245f699c54e6cf157c58d", "Sebastian Webster", "Sebastian.Hamish.Webster"),
      sf("Warehouse FBX Model Free", "warehouse-fbx-model-free-daa7fd3ff88945298d00045ca40a4c03", "Nicholas-3D", "Nicholas01"),
      sf("Forklift Truck", "forklift-truck-060f3f8bc7de4e6ca2f348d414702e9d", "louis-muir", "louir-muir"),
    ],
  },
  "/fire-safety": {
    label: "3D models",
    models: [
      sf("Firetruck", "firetruck-27a6b95f768d415282e2f5de48ba6d99", "OzerGokmen", "OzerGokmen"),
      sf("Old Industrial Building", "old-industrial-building-0dafa7aaadfd4666bb4a32776c84b14e", "Hrvoje Wächter", "gazdahrco"),
      sf("Large Industrial Storage Tanks", "large-industrial-storage-tanks-bd3ac97071104b64bc388a155b64f79e", "Duane's Mind", "duanesmind"),
      sf("Fire alarm system Sprinkler", "fire-alarm-system-sprinkler-9416e1a971524b1a89b89cfcf7c2d33f", "tasha.kosaykina", "tasha.kosaykina"),
      sf("Exit Sign Board", "exit-sign-board-ff35e7d453bb4c3b9608e4ab07d2aa9f", "ROY", "roy.3dartist"),
    ],
  },
};
