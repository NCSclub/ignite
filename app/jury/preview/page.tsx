import { notFound } from "next/navigation";
import Jury from "../Jury";

export default function PreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Jury preview />;
}
