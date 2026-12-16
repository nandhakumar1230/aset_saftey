import { permanentRedirect } from "next/navigation";

/**
 * asetsafety.ac.in has the same "Placement Training" text at two URLs (/fire-safety-training/ and
 * /fire-safety-placement-training/); ours lives once, at /placement/training.
 */
export default function TrainingProgramme() {
  permanentRedirect("/placement/training");
}
