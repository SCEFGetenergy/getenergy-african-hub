import { useState } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { h2, wrap } from "./AutoShell";

const FILM = { title: "BAIC by GET AUTO: the full range", src: "/__l5e/assets-v1/69cd5b61-74f2-4ed3-a02f-4656396b2ca3/get-auto-baic-full-range.mp4", poster: "/__l5e/assets-v1/8f476f4c-2bb4-43f1-aef8-1d9c546d7c62/get-auto-baic-full-range.webp", time: "1 min 50 sec" };
const REEL = [
  { title: "Six years of warranty and engine servicing", src: "/__l5e/assets-v1/bb00a56c-1be9-4547-b610-d34d2f5ed0db/get-auto-six-year-warranty.mp4", poster: "/__l5e/assets-v1/c55826b7-6768-49c6-b96a-56495fb9bb02/get-auto-six-year-warranty.webp", time: "61 sec" },
  { title: "Electric and hybrid", src: "/__l5e/assets-v1/9b4bf893-a48b-4313-af05-5c22bae5240b/vehicle-baic-electric-hybrid.mp4", poster: "/__l5e/assets-v1/03a7f007-c131-4a56-9939-eac374b752b7/vehicle-baic-electric-hybrid.webp", time: "47 sec" },
  { title: "Petrol and diesel", src: "/__l5e/assets-v1/b792350e-0ce3-4ecd-879c-164c53d4a4da/vehicle-baic-petrol-diesel.mp4", poster: "/__l5e/assets-v1/8d31c1d0-a8ca-495b-b9e0-6e9c7479da7d/vehicle-baic-petrol-diesel.webp", time: "45 sec" },
  { title: "BAIC cars in the showroom", src: "/__l5e/assets-v1/912e162f-ba8c-4294-a39d-a0a190b9be79/vehicle-baic-cars.mp4", poster: "/__l5e/assets-v1/4007042d-0756-41fa-929d-71aa1d50be8d/vehicle-baic-cars.webp", time: "40 sec" },
  { title: "Make an entrance", src: "/__l5e/assets-v1/d5973fdd-156a-48fb-bb62-66617717ca2a/vehicle-baic-male-voice.mp4", poster: "/__l5e/assets-v1/b1945be8-a25e-4daa-9aac-b0fe74430295/vehicle-baic-male-voice.webp", time: "41 sec" },
];
type Clip = typeof FILM;
/** Nothing downloads until the visitor presses play. */
function Player({ v, wide }: { v: Clip; wide?: boolean }) {
  const [on, setOn] = useState(false);
  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-primary", wide ? "aspect-video" : "aspect-[9/16]")}>
      {on ? <video src={v.src} poster={v.poster} aria-label={v.title} controls autoPlay playsInline className="size-full object-contain" />
        : <button type="button" aria-label={`Play video: ${v.title}, ${v.time}`} onClick={() => setOn(true)} className="absolute inset-0 size-full cursor-pointer"><img src={v.poster} alt="" loading="lazy" className="size-full object-cover" /><span className="absolute inset-0 grid place-items-center"><span className="grid size-14 place-items-center rounded-full bg-background text-primary shadow-lg"><Play className="ml-1 size-6 fill-current" /></span></span></button>}
    </div>
  );
}
export function AutoVideos() {
  return (
    <section className="bg-surface py-12"><div className={wrap}><h2 className={h2}>Watch before you visit</h2>
      <div className="mt-6"><Player v={FILM} wide /><p className="mt-2! font-semibold">{FILM.title}, {FILM.time}</p></div>
      <ul className="mt-6 flex gap-4 overflow-x-auto pb-3 lg:grid lg:grid-cols-5">{REEL.map((v) => <li key={v.src} className="w-48 shrink-0 lg:w-auto"><Player v={v} /><p className="mt-2! text-sm font-semibold">{v.title}</p><p className="text-sm text-muted-foreground">{v.time}</p></li>)}</ul>
    </div></section>
  );
}
