import { CricketBall } from "../components/cricket-ball";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";

export default function Home() {
  return <main id="main">
    <section className="relative isolate overflow-hidden bg-[#211c19] text-white">
      <Image src="/media/hero-cricket.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[72%_center] sm:object-[65%_center]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(20,16,14,.92)_0%,rgba(20,16,14,.76)_48%,rgba(20,16,14,.38)_100%)]" />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex min-h-[520px] max-w-2xl flex-col justify-center gap-6 py-10 sm:min-h-[600px] lg:min-h-[640px]">
          <h1 className="font-display text-[clamp(3.5rem,6.4vw,6rem)] leading-[.97]">Your delivery,<br/>frame by frame.</h1>
          <div className="max-w-lg"><p className="text-lg leading-relaxed">Study one ball from the nets. Mark the release, check how you felt and take the frames to your coach.</p>
            <div className="mt-5 flex flex-wrap items-center gap-5"><Link className="btn btn-primary min-h-12 px-5" href="/analyze">Start a review <ArrowRight size={17}/></Link>
            <Link className="inline-flex min-h-12 items-center gap-2 underline underline-offset-4" href="/analyze?example=1"><Play size={15}/>Try an example</Link></div>
          </div>
        </div>
      </div>
    </section>
    <CricketBall />
    <section className="mx-auto grid max-w-7xl gap-5 px-5 py-10 sm:px-8 md:grid-cols-2 md:py-16">
      <h2 className="font-display text-4xl sm:text-5xl">Before you bowl</h2>
      <div><p className="max-w-xl leading-relaxed">Set your phone on a steady support on the bowling-arm side. Keep the shoulder, elbow, wrist and ball in view through release. Your clip stays in your browser.</p><Link className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-primary" href="/guide">Read the filming guide <ArrowRight size={16}/></Link></div>
    </section>
  </main>;
}
