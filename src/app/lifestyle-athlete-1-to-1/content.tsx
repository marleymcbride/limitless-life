import React from 'react';
import Link from 'next/link';
import {
  GammaParagraph,
  GammaMiniHeading,
  GammaList,
  GammaOrderedList,
  GammaDivider,
} from '@/components/gamma-article';
import WaitlistInlineForm from '@/components/waitlist-inline-form';

export default function IntakeDocContent({ name = '', email = '', live = true }: { name?: string; email?: string; live?: boolean }) {
  return (


<div className="">
  {/*
  <div className="-mb-4 md:-mb-4 lg:-mb-4 pt-2 font-bold text-2xl md:text-2.5xl lg:text-2.5xl">I&apos;m working with a small group of men who are ready to be reborn in 2027.</div> <br /> 
  */}

  {/* <div className="mb-0 pt-0 md:mb-8 md:pt-2 lg:mb-8 lg:pt-2"> Over the next few months you&apos;ll gain an <strong>extra 3 hours of unrelenting energy</strong> every day, training only <strong>2 days</strong> per week.. (and no longer need alcohol or stimulants to get by).</div> */}

      <div className="text-3xl mx-0 -ml-4 -mr-4 md:text-3xl lg:text-3xl font-bold mt-10 md:mt-10 lg:mt-10 mb-6 text-gray-100 text-center leading-normal md:leading-snug lg:leading-snug" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
        THE MISSION
      </div>

      <GammaParagraph>
        This January, we'll work 1-on-1 together over 12 weeks to help you clear your brain fog, become indifferent to alcohol, and lose up to 10kg of fat, by reversing your metabolic decline and low energy, whilst training only 2 days per week.
      </GammaParagraph>

      <GammaDivider />

      <div className="text-3xl mx-0 -ml-4 -mr-4 md:text-3xl lg:text-3xl font-bold mt-10 md:mt-10 lg:mt-10 mb-6 text-gray-100 text-center leading-normal md:leading-snug lg:leading-snug" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
        WHERE YOU PROBABLY ARE RIGHT NOW
      </div>

      <GammaParagraph>
        I know exactly what it feels like to be where you are.
      </GammaParagraph>

      <GammaParagraph>
      On the surface everyone thinks you&apos;re doing well. Good career, decent life, successful by "society&apos;s standards". But secretly? You feel pretty shit.
      </GammaParagraph>

      <GammaParagraph>
      You&apos;re tired, anxious, unable to think clearly.. just <span className="underline">stuck in a low frequency.</span>
      </GammaParagraph>



      <GammaParagraph>
      And despite &apos;watching what you eat&apos; and going to the gym, you can&apos;t seem to shift the belly fat. So? You get even MORE stressed, reach for the booze, feel anxious, and the cycle repeats.
      </GammaParagraph>

      <div className="text-3xl md:text-2.5xl lg:text-2.5xl font-bold pt-2 mb-6 text-gray-100 text-center" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
        SO HOW DID YOU GET HERE?
      </div>

      <GammaParagraph>
        Somewhere down the line you lost that drive you used to have in your early 20s. That childlike energy. And so it feels like the only way to power through is to reach for the coffees and stimulants... but you know this only makes the anxiety worse.
      </GammaParagraph>

      <GammaParagraph>
        If you&apos;re like me you&apos;ve probably tried all the fads and diets. Fasting, Keto/ Carnivore (dare i say i tried vegan once but that stays between you and me)
      </GammaParagraph>

      <GammaParagraph>
        
        But they NEVER work (and don&apos;t get me started on the &quot;supplement scam land&quot;)...
      </GammaParagraph>

      <GammaParagraph>
        So you&apos;re here now after YEARS of trying... but practically nothing fixes your brain fog, your belly or your drinking.
      </GammaParagraph>

      {/* <div className="text-2.5xl md:text-2xl lg:text-2xl font-bold mb-6 text-gray-100 text-center" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
        Back in 2021 this is EXACTLY where I found myself.
      </div>

      <GammaParagraph>
        I felt so stressed out i was slamming the white Monsters to get through the day, and escaping my anxiety with spiced rum on a night.
      </GammaParagraph>

      <GammaParagraph>
        Drinking was the only thing that seemed to help my anxiety.. that first drink become the best part of my day. But it was secretly ruining my health, my career and my relationships.
      </GammaParagraph>

      <GammaParagraph className="-mr-8">
        And when you have high expectations for EVERYTHING you do, but your body is a miserable representation of who you see yourself as.. <span className="underline">something has to change.</span>
      </GammaParagraph> */}

      <GammaDivider />

      <div className="text-3xl mx-0 -ml-4 -mr-4 md:text-3xl lg:text-3xl font-bold mt-10 mb-6 text-gray-100 text-center leading-normal md:leading-snug lg:leading-snug" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
        WHY NOTHING&apos;S WORKED
      </div>

      <GammaParagraph className="">
        You&apos;ve spent YEARS following outdated advice like fasting, cutting food and spending 4-6 days in the gym. The outcome?
      </GammaParagraph>

      <GammaList className="-mt-2">
        <li>A slow metabolism</li>
        <li>Wrecked hormones</li>
        <li>And a bad relationship with stimulants and booze.</li>
      </GammaList>

      <GammaParagraph>
        You&apos;re left STILL with the brain fog. STILL reliant on alcohol. And despite YEARS of working on your body... you STILL don&apos;t feel comfortable with your top off! What&apos;s that about?!
      </GammaParagraph>

      <GammaParagraph>
        This is why the next 'diet' or supplement from your flavor-of-the-month &apos;guru&apos; never works.
      </GammaParagraph>

      <GammaParagraph>
      The solution? You must <strong>HEAL the root issues of your body</strong> from within.

      <div className="lg:text-2.5xl pt-8 pb-2 text-center text-2xl">
      <strong className="underline">There are  4 key root issues  we solve:</strong>
      </div>

      </GammaParagraph>

      <GammaOrderedList>
        <li className="-mb-1 pb-3">
          <strong>You&apos;ve Been Eating Wrong:</strong>
          <div className="mt-2">Restrictive diets like fasting and carnivore slow your metabolism. The way to fuel energy and fat loss is to eat MORE.</div>
        </li>
        <li className="-mb-1 pb-3">
          <strong>You&apos;re Training Too Much:</strong>
          <div className="mt-2">Growth happens during recovery, not in the gym. Just 2 days a week is the best balance to look great AND maximise life.</div>
        </li>
        <li className="-mb-1 pb-3 -mr-2">
          <strong>You Can&apos;t Outwork A Broken System:</strong>
          <div className="mt-2">Your problems are biological: gut damage, poor hormones and metabolic slowdown. Until you fix your health, your energy will remain throttled.</div>
        </li>
        <li className="-mb-1 pb-2">
          <strong>You&apos;re Trying To Use &apos;Willpower&apos;:</strong>
          <div className="mt-2">Things like AA and the dinosaur bodybuilders will say it&apos;s about &apos;hard work&apos; and &apos;discipline&apos;.. but this is a straight path to long-term disaster.</div>
        </li>
      </GammaOrderedList>

      <GammaParagraph>
        But once you realise this, it becomes DICK-PUNCHINGLY obvious trying to fix your body with more stimulants and restrictive diets that DON&apos;T address the root issues will <b>never</b> work.
      </GammaParagraph>

      <GammaDivider />

      <div className="text-3xl mx-0 -ml-4 -mr-4 md:text-3xl lg:text-3xl font-bold mt-10 mb-6 text-gray-100 text-center leading-normal md:leading-snug lg:leading-snug" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
        WHAT YOU ACTUALLY WANT
      </div>

      <GammaParagraph>
        If you&apos;re like me you probably realised by now 'health' isn&apos;t about &quot;hitting the gym every night&quot; or boasting about your bench press.
        </GammaParagraph>

        <GammaParagraph>
        What you actually want is to feel ELECTRIC (without smashing 5 coffees by 11am doing your best Michael J Fox impression) and be in a high-frequency state every day without feeling a reliance to alcohol (or the Walter White..)
      </GammaParagraph>

      <GammaParagraph>
      The guy who walks into a room with infectious energy. A presence. An aura. For me there is NO better feeling as a man.
      </GammaParagraph>

      <GammaDivider />

      <div className="text-3xl mx-0 -ml-4 -mr-4 md:text-3xl lg:text-3xl font-bold mt-10 mb-6 text-gray-100 text-center leading-normal md:leading-snug lg:leading-snug" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
      HERE'S HOW WE DO IT
      </div>

      <GammaParagraph className="mt-0 mb-4">
        This system is my life&apos;s work, built over the past 13 years, and it goes against EVERY other online guru.
      </GammaParagraph>

      <GammaMiniHeading className="">
        What makes it different?
      </GammaMiniHeading>

      <GammaOrderedList className="mt-6">
        <li>We spend 5 days RESTING and only 2 days in the gym.</li>
        <li>You build an Energy Flywheel instead of destroying your energy with the outdated &apos;fitness&apos; methods.</li>
        <li>Instead of ramping up demand on your body, we address your stress so your anxiety and brain fog actually clears.</li>
      </GammaOrderedList>

      <GammaParagraph>
        There is no cookie-cutter &apos;fitness plan&apos;. We build a Lifestyle System around YOUR life.
      </GammaParagraph>

      {/*
      <GammaMiniHeading className="mb-6">
        Why I do this
      </GammaMiniHeading>

      <GammaParagraph className="-mb-0 pb-0 md:-mb-2 md:pb-0 md:mt-6 lg:pb-0 lg:-mb-2 lg:mt-6">
       I got OBSESSED with human potential... and understanding why certain guys can build a better body, radiate an infectious energy and operate at a higher frequency than most.
      </GammaParagraph>

      <GammaParagraph className="-mb-0 pb-0 md:-mb-2 md:pb-0 md:mt-6 lg:pb-0 lg:-mb-2 lg:mt-6">
       But the situation is:
      </GammaParagraph>

      <GammaOrderedList className="-mt-4 md:-mt-0 lg:-mt-0">
        <li>Millions (if not billions) of men are secretly suffering.</li>
        <li>The doctors and &quot;professionals&quot; have no clue about male life in 2026.</li>
        <li>All the typical methods are completely broken.</li>
      </GammaOrderedList>

      <GammaParagraph className="mt-4 md:pt-2 lg:pt-2 pb-0 md:pb-2 lg:pb-2">
        I created this system out of NEED.. because there was nothing designed for men who <strong>actually HAVE a life</strong>, and don&apos;t want to spend their days eating broccoli and <strong>frying themselves</strong> in the gym every night.
      </GammaParagraph>

      <GammaParagraph className="-mb-0 pb-0 md:-mb-4 md:pb-0 md:pb-0 lg:pb-0 lg:-mb-6">
        This is my mission- to help as many guys get away from these outdated methods and become the man they KNOW they should be.
      </GammaParagraph>
      */}

      <GammaParagraph className="-mb-12">
        This SAME system which has worked for guys in banking, entrepreneurship, finance, petroleum, pretty much every high-level career you can think of.
      </GammaParagraph>

      <GammaParagraph className="mb-0 mr-4 pb-0 md:-pb-0 lg:-pb-0 md:-mb-0 lg:-mb-0 lg:pb-0 md:pt-0 lg:pt-3">
        <GammaMiniHeading className="text-2xl md:text-2.5xl lg:text-2.5xl">Real-world results:</GammaMiniHeading>
      </GammaParagraph>

      <GammaParagraph className="pb-2">
        Lewis often works 80-hour weeks as an engineer. He went from 85kg to 68kg in 4 months and hasn&apos;t touched alcohol in 2 years.
      </GammaParagraph>

      <GammaParagraph className="-mt-2 pb-0 md:-mt-4 md:-mb-4 md:pb-- lg:-mt-4 lg:-mb-4 lg:pb-0">
        Aaron was a stressed-out business exec. A month in he said: <em>&quot;I&apos;ve never had this much natural energy in my life.&quot;</em>
      </GammaParagraph>

      <GammaParagraph className="pb-0 md:mt-8 md:-mb-4 lg:mt-8 lg:-mb-4">
        Geoff is 53. He lost 55lbs and his resting heart rate dropped from 81 to 51.
      </GammaParagraph>

      <GammaParagraph className="-mt-2 pb-4">
        As for me... i&apos;m coming up 5 years sober, training twice a week, and feel like a different human.
      </GammaParagraph>

      <GammaDivider />

      <div className="text-3xl mx-0 -ml-4 -mr-4 md:text-3xl lg:text-3xl font-bold mt-10 mb-6 text-gray-100 text-center leading-normal md:leading-snug lg:leading-snug" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
        THE PLAN
      </div>

      <GammaParagraph className="-mb-1 pb-0">
        We&apos;ll implement the <strong>Limitless Protocol</strong> in three phases:
      </GammaParagraph>

      <GammaParagraph className="pt-0 md:pt-2 lg:pt-2 -mb-5 md:-mb-0 lg:-mb-0 pb-8 md:pb-0 lg:pb-0 -mr-4 md:-mr-0 lg:-mr-0">
        <strong>Phase 1: The Foundations (Wk 1-4)</strong>
      </GammaParagraph>

      <GammaParagraph className="-mt-12 md:mt-4 lg:-mt-4 md:-mr-12 lg:-mr-12">
        Every man's situation is different so we run <strong>The Lifestyle X-Ray</strong> to identify your biggest constraint. From here you get your custom <strong>2-Day Build System</strong> and <strong>Circadian Re-alignment</strong> gameplan so <br />you can eat more while burning fat, see your gut flattening and  more energy coming in.
      </GammaParagraph>

      <GammaParagraph className="pt-2 -mb-5 pb-8 -mr-4 md:-mb-0 md:pb-0 md:-mr-0 lg:-mb-0 lg:pb-0 lg:-mr-0">
        <strong>Phase 2: Energy (Wk 5-8)</strong>
      </GammaParagraph>

      <GammaParagraph className="-mt-12 md:mt-4 lg:-mt-4">
        Now we shift focus to your lifestyle. We use Metabolic Priming to heal your body and rebuild your natural energy. You'll sleep deeper, sex drive and motivation returns, and your jawline starts coming through.
      </GammaParagraph>

      <GammaParagraph className="pt-2 -mb-5 pb-8 -mr-4 md:-mb-0 md:pb-0 md:-mr-0 lg:-mb-0 lg:pb-0 lg:-mr-0">
        <strong>Phase 3: Limitless (Wk 9-12)</strong>
      </GammaParagraph>

      <GammaParagraph className="-mt-12 md:mt-4 lg:-mt-4">
      Then we lock in your Cortisol Re-calibration. Here you'll reach a place of complete energy & flow, free from needing alcohol or supplements to feel good, and built your body to a point where you're literally looking for excuses to take your top off.
      </GammaParagraph>

      <GammaDivider />

      <div className="text-3xl mx-0 -ml-4 -mr-4 md:text-3xl lg:text-3xl font-bold mt-10 mb-6 text-gray-100 text-center leading-normal md:leading-snug lg:leading-snug" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
        IS THIS FOR YOU?
      </div>

      <GammaParagraph>
        <strong>NO:</strong> This is NOT for you if you&apos;re happy drifting through life and dying as another average guy.
      </GammaParagraph>

      <GammaParagraph className='-mt-4'>
        If you're happy with an average body, average standards and never reaching your full potential.. this system is NOT for you.
      </GammaParagraph>

      <GammaParagraph>
      <strong>YES:</strong> This IS for you if you want greatness in EVERY aspect of life.
      </GammaParagraph>


      <GammaParagraph className='-mt-4'>
      You're a non-normal person but stuck with an average physique, life & energy. You've been given gifts, all this talent.. but you KNOW you should be so much more..
      </GammaParagraph>


      <GammaParagraph className='-mt-4'>
      ...you just need the right system to unlock it.
      </GammaParagraph>


      <GammaDivider />

      <div className="text-3xl mx-0 -ml-4 -mr-4 md:text-3xl lg:text-3xl font-bold mt-10 mb-6 text-gray-100 text-center leading-normal md:leading-snug lg:leading-snug" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
        HOW TO GET IN
      </div>

      {live ? (
        <>

          <GammaParagraph>
            The 12-week Reset starts in January and launches at £1,997. But there are just <span style={{ position: "relative", display: "inline-block" }}>3<span aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", width: "0.8em", height: "2px", backgroundColor: "currentColor", display: "block", transform: "translate(-50%, -50%) rotate(60deg)" }} /></span> 2 early-bird spots remaining to get in for <strong>just £997 (£83 per week).</strong>
          </GammaParagraph>

          <GammaParagraph className="text-center pt-2 underline">
            To get started all that&apos;s needed is a <strong>£197 refundable deposit today</strong>.
          </GammaParagraph>

          <GammaParagraph>
            If accepted we&apos;ll get you enrolled. If not I&apos;ll refund your complete deposit. So there&apos;s zero risk to applying.
          </GammaParagraph>
        </>
      ) : (
        <GammaParagraph>
          This programme is currently closed for new applicants. When it reopens, spots will be limited — join the waitlist to get first access.
        </GammaParagraph>
      )}
      

      <GammaDivider />

      <div className="text-4xl mx-0 -ml-4 -mr-4 md:text-3xl lg:text-3xl font-bold mt-10 mb-6 text-gray-100 text-center leading-normal md:leading-snug lg:leading-snug" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
        NEXT STEPS
      </div>

      {live && (
        <GammaParagraph>
          I respect both of our time, so let&apos;s skip the &apos;sales call&apos; and complicated BS.
        </GammaParagraph>
      )}

      {live ? (
        <GammaOrderedList>
          <p >
          <li className="">
                    <Link href={`/lifestyle-athlete-1-to-1/pricing${name || email ? `?name=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}` : ''}`} className="text-xl md:text-1.5xl lg:text-1.5xl text-blue-400 font-bold underline hover:text-blue-300 cursor-pointer">
            Click here to secure your early bird spot
          </Link>
          </li>
          </p>
          <li>If it&apos;s a fit we&apos;ll get you enrolled.</li>
          <li>You&apos;ll be welcomed into the Limitless family.</li>
        </GammaOrderedList>
      ) : (
        <div className="space-y-4">

          <div className="mb-0 lg:text-xl pb-0">
            This programme is currently closed for new applicants. Join the waitlist below
            to be first in line when doors re-open.
          </div>
          <WaitlistInlineForm source="la2027-offer-doc" />
        </div>
      )}

      {live && (
        <>
          <GammaParagraph>
            You in?
          </GammaParagraph>

          <GammaParagraph className="-mt-4">
          Marley
          </GammaParagraph>
        </>
      )}
    </div>
  );
}
