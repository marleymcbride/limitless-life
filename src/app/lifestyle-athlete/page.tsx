"use client";

import { ImagePreloader, CRITICAL_TESTIMONIAL_IMAGES } from "@/components/image-preloader";
import VSLPlayer from "@/components/vsl-player";
import { PageProvider } from '@/contexts/PageContext';
import {
  LazyDoesThisSoundLikeYou,
  LazyPersonalStorySection,
  LazyIntroSection,
  LazyCoreValueProposition,
  LazyVideoTestimonialCTA,
  LazyVideoTestimonialLaurenceShortVersion,
  LazyResultsProof,
  LazyImagineThis,
  LazyClientTransformationGallery,
  LazyMoreVideoTestimonials,
  LazyBigIdeaSection,
  LazyIntroducingLimitless,
  LazyWhatYoullAchieve,
  LazyMoreClientTestimonials,
  LazyHowLimitlessProtocolWorks,
  LazyWhatHappensIfYouDontFixThis,
  LazyWhatMakesThisDifferent,
  LazyBonusStack,
  LazyWhySmallNumber,
  LazyWhatItsCostingYou,
  LazyWhoThisIsFor,
  LazySecureYourSpot,
  LazyFinalFAQs,
  LazyTestimonialsFinal,
  LazyThe3TestimonialsBoxV2,
  LazyTestimonialSectionDark,
  LazyRootCauses,
  LazyDelayedCTA,
  LazySenjaTestimonials1,
} from '@/components/lazy/LazySections';
import { vignetteEffect, betaUnifiedGradientWithSpotlightDesktop, betaUnifiedGradientWithSpotlightMobile } from "@/lib/utils";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import { useScrollTracking } from "@/hooks/useScrollTracking";
import { useRouter } from "next/navigation";
import Script from "next/script";
import WhatsAppButton from "@/components/whatsapp-button";

// import SystemBenefitsProof from "../components/system-benefits-proof";
// import WhyThisSystemWorks from "../components/[old] why-this-system-works";
// import ProcessExplanation from "../components/process-explanation";
// import FourStepSystem from "../components/four-step-system";
// import ExclusivityPersonalAttention from "../components/exclusivity-personal-attention";
// import FAQSection from "../components/faq-section";
// import UrgencyFinalCTA from "../components/urgency-final-cta";
// import WallClientTestimonials from "../components/wall-client-testimonials";
// import FooterSection from "../components/footer-section";
// import StickyCTA from "../components/sticky-cta";


// Sales page for The Lifestyle Athlete 12-Week Reset (2027). Cloned from the
// Concierge sales page (evergreen-main) — copy to be rewritten.
export default function LifestyleAthleteSalesPage() {
  const router = useRouter();
  // Session and analytics hooks
  const { session } = useSession();
  useScrollTracking({
    sessionId: session?.sessionId || '',
    userId: session?.userId,
    enabled: !!session?.sessionId,
  });

  const [hasStartedVideo, setHasStartedVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoCurrentTime, setVideoCurrentTime] = useState(0); // Track actual time in seconds
  const [videoHasEnded, setVideoHasEnded] = useState(false);
  const [passedJoinNowTime, setPassedJoinNowTime] = useState(false); // Track if passed 11:36
  const [showPauseOverlay, setShowPauseOverlay] = useState(false); // Track if pause overlay is active
  const [showClickToUnmute, setShowClickToUnmute] = useState(true); // Track if "Click to unmute" popup is showing
  const [isDesktop, setIsDesktop] = useState(false); // Track if desktop for VSL sizing

  // Apply Now → details form, which then drops the lead into the offer doc
  const handleApplyNowClick = (e: React.MouseEvent) => {
    e.preventDefault();
    router.push('/lifestyle-athlete/get-started');
  };

  // Smooth scroll function with "soft close" easing
  const smoothScrollToElement = (elementId: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const start = window.pageYOffset;
    const target = element.getBoundingClientRect().top + start - 20; // 20px offset
    const distance = target - start;
    const duration = 2500; // 2.5 seconds for smooth, luxurious scroll
    let startTime: number | null = null;

    // Ease-in-out cubic function for "soft close" effect
    const easeInOutCubic = (t: number): number => {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    const animateScroll = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);

      const easedProgress = easeInOutCubic(progress);
      window.scrollTo(0, start + distance * easedProgress);

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  };

  // Detect desktop/mobile for VSL sizing
  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 769);
    };

    checkDesktop();
    window.addEventListener('resize', checkDesktop);
    return () => window.removeEventListener('resize', checkDesktop);
  }, []);

  return (
    <PageProvider pageType="evergreen-main">
      <main className="flex flex-col min-h-screen" style={{ backgroundColor: '#050A0F' }}>
      {/* Top banner — above the hero/ATF */}
      <div className="w-full bg-[#940909] py-3 px-4 text-center border-b border-black/20">
        <p className="promo-banner-text text-white font-bold text-xs leading-tight tracking-normal md:text-base md:leading-normal md:tracking-wide lg:text-base" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
          🚨 ONLY 2 EARLY-BIRD SPOTS LEFT FOR JANUARY 🚨
        </p>
      </div>
      {/* Preload critical testimonial images */}
      <ImagePreloader images={CRITICAL_TESTIMONIAL_IMAGES} />
      {/* 1. Hero Section (UNTOUCHED - PRESERVED EXACTLY) */}
      <section
        id="beta-hero-section"
        className={`pt-2 md:pt-6 pb-16 px-16min-h-[100vh] sm:pb-16 flex flex-col relative w-full overflow-hidden bg-black`}
      >
        <div className="hidden md:block">{betaUnifiedGradientWithSpotlightDesktop}</div>
        <div className="block md:hidden">{betaUnifiedGradientWithSpotlightMobile}</div>
        <div className="hero-grain-overlay"></div>
        <div className="hero-darkening-overlay"></div>
        {/* {redAccentBottom} */}
        {/* <div className="absolute top-0 left-0 w-full h-[25vh] bg-gradient-to-b from-black to-transparent"></div> */}
        {vignetteEffect}

        <div className="hero-container flex relative z-30 flex-col mx-auto h-full">
          {/* Mobile view - headline and subheadline optimized for mobile */}
          <div className="flex flex-col flex-grow justify-start pt-5 sm:justify-center sm:pt-0 sm:mt-6 md:mt-0">
            {/* Pill Logo */}
            {/*
            <div className="hidden relative justify-center mb-1 sm:flex">
              <div className="w-auto">
                <Image
                  src="/images/THE-LIMITLESS-PILL-(ALL GREY)-FINAL.png"
                  alt="The Limitless Pill"
                  width={228}
                  height={72}
                  priority
                  className="h-auto"
                />
              </div>
              <div className="absolute top-0 left-1/2 w-auto transform -translate-x-1/2">
                <Image
                  src="/images/THE-LIMITLESS-PILL-FINAL.png"
                  alt=""
                  width={228}
                  height={72}
                  priority
                  className="h-auto opacity-100"
                />
              </div>
            </div>
            */}

            {/* Desktop Eyebrow (hidden on mobile) */}
            <div className="hidden sm:flex flex-col items-center justify-center mb-6 mt-1 max-w-2xl mx-auto">
              <p className="px-0 text-xl text-center text-gray-300 md:text-lg lg:text-xl max-w-2xl">
                For the man who&apos;s successful on paper, but secretly feels tired, anxious and stuck in a low frequency... here&apos;s how to:
              </p>
            </div>

            {/* Mobile Eyebrow (visible only on mobile) */}
            <p className="block sm:hidden px-0 mx-auto text-center text-gray-300 mobile-eyebrow w-full" style={{ marginTop: "3.6px", marginBottom: "14.4px" }}>
              For the man who&apos;s successful on paper, but secretly feels tired, anxious and stuck in a low frequency... here&apos;s how to:
            </p>

            {/* Mobile Headlines (visible only on mobile) */}
            <h1
              className="mobile-headline block px-1 mx-auto mt-4 mb-6 w-full font-bold text-center text-white sm:hidden capitalize -ml-0 -mr-0 text-[2.2rem] px-5"
              style={{ lineHeight: "1.125" }}
            >
              Clear your brain fog, become indifferent to alcohol &amp; lose up to 10kg of fat
            </h1>
            <div className="md:hidden lg:hidden block text-white text-center mb-0 mt-0 sm:mt-0 max-w-full mx-auto px-0 pb-8">
            <div
              className="md:hidden lg:hidden font-sans font-bold block text-2xl md:text-4xl  lg:text-4.5xl text-white text-center mb-0 mt-0 capitalize tracking-normal leading-[1] evergreen-landscape-hide"
            >
            (training only 2 days a week)
            </div>
            </div>

            {/* Mobile Subheadline - RIGHT AFTER HEADLINE (visible only on mobile) */}
            <p
              className="mobile-subheadline block mx-auto mb-4 font-light text-center text-gray-300 sm:hidden px-0 text-[1.33rem] leading-[1.28] w-[95%]"
            >
             A 12-week 1-on-1 reset this January to fix the root issues of your metabolism, hormones and energy, so you can become the <strong>high energy man</strong> your family deserves.
            </p>

            {/* Mobile Subheadline old - RIGHT AFTER HEADLINE (visible only on mobile)
            <p
              className="mobile-subheadline block mx-auto mb-4 font-light text-center text-gray-300 sm:hidden px-0 text-[1.33rem] leading-[1.28] w-[95%]"
            >
             A 90-day reset to lose the gut and stop feeling tired using The Lifestyle Athlete™ protocol so you can be full of life without alcohol or stimulants and become the man your family deserves.
            </p>  */}

            {/* Spacer div to push headline down */}
            <div className="hidden h-4"></div>

            {/* Desktop Headlines (hidden on mobile) */}

            <div className="px-16">
            <div className="hidden sm:block text-white text-center mb-0 mt-0 sm:mt-0 max-w-full mx-auto px-0">
            <h1
              className="hidden font-sans md:-mx-4 lg:-mx-4 font-bold sm:block text-5xl sm:text-5xl md:text-4xl  lg:text-5xl text-white text-center mb-0 mt-0 sm:mt-0 capitalize tracking-normal leading-[0]"
            >
            Clear Your Brain Fog, Become Indifferent To Alcohol &amp; Lose Up To 10kg Of Fat
            </h1>
            <p className="hidden sm:block font-sans font-bold text-white text-center text-3xl lg:text-4xl mt-5 capitalize">
            (Training Only 2 Days A Week)
            </p>
            <div className="hidden sm:block text-white text-center mb-0 mt-0 sm:mt-0 max-w-full mx-auto px-0">
            
            {/* Spacer div to push subtitle down
            <h1
              className="hidden font-sans font-bold sm:block text-5xl sm:text-5xl md:text-4xl  lg:text-4.5xl text-white text-center mb-0 mt-0 sm:mt-0 capitalize tracking-normal leading-[1]"
            >
            (training just 2 days a week)
            </h1> */}
            </div>
            </div>
            </div>

            {/* Spacer div to push subtitle down */}
            <div className="h-4"></div>

            {/* Desktop Subheadline (hidden on mobile) */}
            <div className="px-12">
            <p
              className="hidden mb-4 py-4 text-xl text-center text-gray-300 sm:block sm:text-xl md:text-lg lg:text-2xl max-w-full"
              >
              A 12-week 1-on-1 reset this January to fix the root issues of your metabolism, hormones and energy, so you can become the <strong>high energy man</strong> your family deserves.
            </p>
            </div>
          </div>

          {/* Video Player - Bunny.net VSL */}
          <div
            className="mx-auto mt-0 mb-0"
            id="vsl-outer-container-beta"
            style={
              isDesktop
                ? { width: '640px', maxWidth: '90%', marginLeft: 'auto', marginRight: 'auto' }
                : { width: '100%', maxWidth: '100%', marginLeft: 'auto', marginRight: 'auto', paddingLeft: '1rem', paddingRight: '1rem' }
            }
          >
            <div className="relative">
              {/* TODO: videoId="bea70122-10bf-4e47-ba81-7ef2d4acd88a" */}
              <VSLPlayer
                videoId="bea70122-10bf-4e47-ba81-7ef2d4acd88a"
                libraryId="505300"
                isEvergreen={true}
                autoplay={true}
                muted={true}
                preload={true}
                controls={true}
                pauseOverlayContainer="beta-hero-section"
                className="vsl-compact-beta"
                onUserStartedPlaying={() => {
                  console.log('🎬 Video started playing! Expanding container...');
                  setHasStartedVideo(true);
                  setShowClickToUnmute(false);
                }}
                onPauseOverlayChange={(isActive) => setShowPauseOverlay(isActive)}
                onShowClickToUnmuteChange={(showing) => {
                  console.log('📺 Click to unmute overlay showing:', showing);
                  setShowClickToUnmute(showing);
                }}
                onProgress={(progress) => {
                  // progress is the percentage (0-100)
                  setVideoProgress(progress.percentage || 0);
                  const currentTime = progress.currentTime || 0;
                  setVideoCurrentTime(currentTime); // Track actual time in seconds

                  // Check if passed 11:36 (696 seconds)
                  if (currentTime >= 696 && !passedJoinNowTime) {
                    console.log("🎯 Passed 11:36 mark! Switching to JOIN NOW");
                    setPassedJoinNowTime(true);
                  }
                }}
                onComplete={() => setVideoHasEnded(true)}
                passedJoinNowTime={passedJoinNowTime}
                onApplyNowClick={handleApplyNowClick}
              />
            </div>
          </div>

          {/* Mobile portrait hint to turn for fullscreen */}
          {hasStartedVideo && (
            <div className="block sm:hidden text-center font-bold mt-3 px-4">
              <div
                className={`inline-block px-0 py-6 rounded-lg ${showPauseOverlay ? 'opacity-0' : 'opacity-100'}`}
                style={{
                  background: "radial-gradient(ellipse at center, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.08) 50%, transparent 70%)",
                }}
              >
                <p className="text-sm text-gray-000 whitespace-nowrap">
                  Turn to the side for fullscreen 📲
                </p>
              </div>
            </div>
          )}

          {/* Spacer div to maintain testimonial positioning */}
          <div className="h-5"></div>

          {/* CTA Button - positioned directly below VSL in dark section */}
          <div className="text-center relative my-5 cta-button-container">
            <style>{`
              /* Beta-specific inline styles now handled by globals.css -beta classes */

              @media (max-width: 640px) and (orientation: portrait) {
                .cta-btn-mob {
                  width: 181px !important;
                  padding-top: 12px !important;
                  padding-bottom: 12px !important;
                  padding-left: 24px !important;
                  padding-right: 24px !important;
                  font-size: 18px !important;
                }
                blockquote[data-testimonial="original-size"] {
                  font-size: 19px !important;
                  line-height: 1.2 !important;
                }
                .vsl-border-glow {
                  -webkit-mask-image: linear-gradient(to bottom,
                    rgba(0,0,0,1) 0%,
                    rgba(0,0,0,1) 55%,
                    rgba(0,0,0,0.7) 60%,
                    rgba(0,0,0,0.3) 65%,
                    rgba(0,0,0,0) 70%
                  );
                  mask-image: linear-gradient(to bottom,
                    rgba(0,0,0,1) 0%,
                    rgba(0,0,0,1) 55%,
                    rgba(0,0,0,0.7) 60%,
                    rgba(0,0,0,0.3) 65%,
                    rgba(0,0,0,0) 70%
                  );
                }
              }
              @media (max-width: 640px) and (orientation: landscape) {
                .cta-btn-mob {
                  width: 220px !important;
                  padding-top: 20px !important;
                  padding-bottom: 20px !important;
                  padding-left: 40px !important;
                  padding-right: 40px !important;
                  font-size: 20px !important;
                }
              }
              @media (max-height: 640px) and (orientation: landscape) {
                .cta-btn-mob {
                  width: 220px !important;
                  padding-top: 20px !important;
                  padding-bottom: 20px !important;
                  padding-left: 40px !important;
                  padding-right: 40px !important;
                  font-size: 20px !important;
                }
                .cta-button-container {
                  margin-top: 0px !important;
                }
                .mobile-eyebrow {
                  margin-top: 0px !important;
                  margin-bottom: 0px !important;
                  padding-left: 0px !important;
                  padding-right: 0px !important;
                }
                .mobile-headline {
                  margin-top: 0px !important;
                  margin-bottom: 0px !important;
                  padding-left: 0px !important;
                  padding-right: 0px !important;
                }
                .mobile-subheadline {
                  margin-top: 0px !important;
                  margin-bottom: 0px !important;
                  padding-left: 0px !important;
                  padding-right: 0px !important;
                }
                #hero-section {
                  padding-left: 0 !important;
                  padding-right: 0 !important;
                }
                #hero-section .container {
                  max-width: 100% !important;
                  padding-left: 0 !important;
                  padding-right: 0 !important;
                }
                #vsl-outer-container {
                  padding-left: 0 !important;
                  padding-right: 0 !important;
                }
                .vsl-border-glow {
                  -webkit-mask-image: linear-gradient(to bottom,
                    rgba(0,0,0,1) 0%,
                    rgba(0,0,0,1) 65%,
                    rgba(0,0,0,0.8) 70%,
                    rgba(0,0,0,0.5) 75%,
                    rgba(0,0,0,0.2) 80%,
                    rgba(0,0,0,0) 85%
                  );
                  mask-image: linear-gradient(to bottom,
                    rgba(0,0,0,1) 0%,
                    rgba(0,0,0,1) 65%,
                    rgba(0,0,0,0.8) 70%,
                    rgba(0,0,0,0.5) 75%,
                    rgba(0,0,0,0.2) 80%,
                    rgba(0,0,0,0) 85%
                  );
                }
              }
            `}</style>
              <div className="mt-4 mb-6">

              <p className="font-sans font-normal text-lg md:text-xl lg:text-xl text-center text-gray-50 mb-8">

              </p>
              </div>
            {passedJoinNowTime ? (
              <LazyDelayedCTA
                delay={180000} // 3 minutes
                videoProgress={videoProgress}
                videoCurrentTime={videoCurrentTime}
                videoHasEnded={videoHasEnded}
                className="font-bold !text-white transition-none duration-0 focus:outline-none bg-[#940909] hover:bg-[#7b0707] py-8 px-8 sm:py-8 md:py-6 lg:mx-10 md:mx-6 lg:py-5 sm:px-12 text-xl sm:text-lg  md:text-xl lg:text-xl rounded-md inline-block relative z-[200] w-[320px] cta-btn-mob"
                href="/application"
                onApplyNowClick={handleApplyNowClick}
              >
                JOIN NOW
              </LazyDelayedCTA>
            ) : (
              <LazyDelayedCTA
                delay={180000} // 3 minutes
                videoProgress={videoProgress}
                videoCurrentTime={videoCurrentTime}
                videoHasEnded={videoHasEnded}
                className="font-bold !text-white transition-none duration-0 focus:outline-none bg-[#940909] hover:bg-[#7b0707] py-5 lg:py-5 px-8 sm:py-4 sm:px-12 text-base sm:text-lg md:text-xl lg:text-xl rounded-md inline-block relative z-[200] w-[280px] sm:w-[280px] lg:w-[320px] cta-btn-mob cursor-pointer"
                href="#apply-for-elite-spots"
                onApplyNowClick={handleApplyNowClick}
              >
                TELL ME MORE
              </LazyDelayedCTA>
            )}
          </div>

          {/* Spacer div to maintain testimonial positioning */}
          <div className="h-8"></div>

          {/* Testimonial - Simple thin text at bottom of hero */}
          <div className="text-center mt-0 mb-0 max-w-4xl mx-auto">
            <div className="bg-transparent bg-opacity-10 p-0">
              <blockquote className="text-xl mx-4 text-white mb-0" data-testimonial="original-size">
                &ldquo;I&apos;m in the best shape I&apos;ve ever been,
                haven&apos;t touched booze in over a year and feel
                incredible.&rdquo;
              </blockquote>
              <div className="flex items-center justify-center gap-4">
                <div className="w-16 h-16 mt-6 rounded-full overflow-hidden">
                  <Image
                    src="/images/lewis-allan-avatar.png"
                    alt="Lewis Allan"
                    width={64}
                    height={64}
                    priority
                    className="w-full h-full object-cover"
                    unoptimized={true}
                  />
                </div>
                <div className="flex flex-col justify-center">
                  <div className="text-lg font-bold mt-4 text-white">
                    Lewis Allan
                  </div>
                  <div className="text-sm mt-0 text-center">
                  <div className="font-normal mt-0 mb-2 text-gray-200">
                    Energy Sector
                  </div>
                  <div className="text-lg mt-0 text-center"></div>
                    ⭐️⭐️⭐️⭐️⭐️
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. "Does This Sound Like You?" - Problem Agitation (Black background) */}
      <div className="dark-section-with-grain">
        <LazyDoesThisSoundLikeYou onApplyNowClick={handleApplyNowClick} />
      </div>

      {/* 3. Personal Story Section with embedded Intro (White background) */}
      <LazyPersonalStorySection onApplyNowClick={handleApplyNowClick} />

      {/* 13. More Client Testimonials (Dark background) - MOVED HERE */}
      <div className="dark-section-with-grain">
        <LazyMoreClientTestimonials onApplyNowClick={handleApplyNowClick} />
      </div>

      {/* INTRO SECTION INSERTED HERE */}
      <LazyIntroSection onApplyNowClick={handleApplyNowClick} />
      
      {/* 4. Core Value Proposition (White background) */}
      <LazyCoreValueProposition onApplyNowClick={handleApplyNowClick} />

      {/* 5. Video Testimonial CTA (Black background) */}
      <div className="dark-section-with-grain">
        <LazyVideoTestimonialCTA onApplyNowClick={handleApplyNowClick} />
      </div>

      {/* INTRO SECTION 2 INSERTED HERE */}
      <LazyRootCauses onApplyNowClick={handleApplyNowClick} />

      {/* 7. Results Proof (White background) */}
      <LazyResultsProof onApplyNowClick={handleApplyNowClick} />

      {/* INTRO SECTION 2 INSERTED HERE */}
      <LazyBigIdeaSection onApplyNowClick={handleApplyNowClick} />

      {/* Laurence Short Version Video Testimonial */}
      <div className="dark-section-with-grain">
        <LazyVideoTestimonialLaurenceShortVersion onApplyNowClick={handleApplyNowClick} />
      </div>


      {/* 6. Imagine This (Light background with white box) */}
      <LazyImagineThis onApplyNowClick={handleApplyNowClick} />

      {/* Senja Testimonials 1 - Results Created - MOVED HERE */}
      <LazySenjaTestimonials1 onApplyNowClick={handleApplyNowClick} />

      {/* 6.5. Client Transformation Gallery (Before/After photos)
      <LazyClientTransformationGallery /> */}


      {/* 10. Introducing Limitless (Dark background) */}
      <LazyIntroducingLimitless onApplyNowClick={handleApplyNowClick} />

      {/* 6.5. More Results Created (Before/After transformations) */}
      <LazyClientTransformationGallery onApplyNowClick={handleApplyNowClick} />

      {/* 11. What You'll Achieve (Dark with grain) */}
      <LazyWhatYoullAchieve onApplyNowClick={handleApplyNowClick} />

            {/* 10. Introducing Limitless (Dark background) 
            <div className="dark-section-with-grain">
        <IntroducingLimitless2 />
      </div> */}


      {/* NEW SECTIONS - Complete Sales Page */}


      {/* Testimonial 1 - 3 Testimonials Box */}
      <LazyThe3TestimonialsBoxV2 onApplyNowClick={handleApplyNowClick} />


      {/* How The Limitless Protocol Works (Dark background) */}
      <LazyHowLimitlessProtocolWorks onApplyNowClick={handleApplyNowClick} />

      {/* 9. More Video Testimonials (Black background)*/}
      <LazyMoreVideoTestimonials onApplyNowClick={handleApplyNowClick} />

      {/* Everything Included (Dark with grain) - wrapper inline */}
      <LazyWhatMakesThisDifferent onApplyNowClick={handleApplyNowClick} />

      {/* Testimonial section before What Happens */}
      <LazyTestimonialSectionDark onApplyNowClick={handleApplyNowClick} />

      {/* What Happens If You Don't Fix This (White background) */}
      <LazyWhatHappensIfYouDontFixThis onApplyNowClick={handleApplyNowClick} />

      {/* Bonus Stack (Dark with grain) - wrapper inline */}
      <LazyBonusStack onApplyNowClick={handleApplyNowClick} />

      {/* Testimonial 2 (White background) */}
      <LazyTestimonialsFinal onApplyNowClick={handleApplyNowClick} number={2} />

      {/* Why I Only Work With A Small Number (White background) */}
      <LazyWhySmallNumber onApplyNowClick={handleApplyNowClick} />

      {/* We Can Help If / Can't Help If (Dark with grain) - wrapper inline */}
      <LazyWhoThisIsFor onApplyNowClick={handleApplyNowClick} />

      {/* Testimonial 3 (White background) */}
      <LazyTestimonialsFinal onApplyNowClick={handleApplyNowClick} number={3} />

      {/* What NOT Fixing This Is Costing You (White background) */}
      <LazyWhatItsCostingYou onApplyNowClick={handleApplyNowClick} />

      {/* Testimonial 4 (White background) */}
      <LazyTestimonialsFinal onApplyNowClick={handleApplyNowClick} number={4} />

      {/* Testimonial 5 (White background) */}
      <LazyTestimonialsFinal onApplyNowClick={handleApplyNowClick} number={5} />

      {/* Testimonial 6 (White background) */}
      <LazyTestimonialsFinal onApplyNowClick={handleApplyNowClick} number={6} />

      {/* Senja Testimonials Embed */}
      <section className="bg-white py-16">
      <div className="hidden md:block mx-auto " style={{ maxHeight: '180px', maxWidth: '400px' , overflow: 'hidden' }}>
          <div
            className="senja-embed"
            data-id="fd8cc308-5ecf-4509-abb6-1de51c2842b9"
            data-mode="shadow"
            data-lazyload="false"
            style={{ display: 'block', width: '100%' }}
          ></div>
        </div>
      </section>

      {/* Senja Widget Script */}
      <Script
        src="https://widget.senja.io/widget/fd8cc308-5ecf-4509-abb6-1de51c2842b9/platform.js"
        strategy="afterInteractive"
        async
      />

      {/* Testimonial 7 (White background) */}
      <LazyTestimonialsFinal onApplyNowClick={handleApplyNowClick} number={7} />

      {/* Testimonial 8 (White background) */}
      <LazyTestimonialsFinal onApplyNowClick={handleApplyNowClick} number={8} />

      {/* Testimonial 9 (White background) */}
      <LazyTestimonialsFinal onApplyNowClick={handleApplyNowClick} number={9} />

      {/* Senja Testimonials Embed */}
      <section className="bg-white py-16">
      <div className="hidden md:block mx-auto " style={{ maxHeight: '180px', maxWidth: '400px' , overflow: 'hidden' }}>
          <div
            className="senja-embed"
            data-id="885410f8-1537-4917-906a-cc7e2028c592"
            data-mode="shadow"
            data-lazyload="false"
            style={{ display: 'block', width: '100%' }}
          ></div>
        </div>
      </section>

      {/* Senja Widget Script */}
      <Script
        src="https://widget.senja.io/widget/885410f8-1537-4917-906a-cc7e2028c592/platform.js"
        strategy="afterInteractive"
        async
      />

      {/* Testimonial 10 (White background) */}
      <LazyTestimonialsFinal onApplyNowClick={handleApplyNowClick} number={10} />

      {/* Testimonial 11 (White background) */}
      <LazyTestimonialsFinal onApplyNowClick={handleApplyNowClick} number={11} />

      {/* Testimonial 12 (White background) */}
      <LazyTestimonialsFinal onApplyNowClick={handleApplyNowClick} number={12} />

         {/* Senja Testimonials Embed */}
         <section className="bg-white py-16">
         <div className="hidden md:block mx-auto " style={{ maxHeight: '180px', maxWidth: '400px' , overflow: 'hidden' }}>
          <div
            className="senja-embed"
            data-id="472804b8-1b87-435d-ab8a-d43b244ddf75"
            data-mode="shadow"
            data-lazyload="false"
            style={{ display: 'block', width: '100%' }}
          ></div>
        </div>
      </section>

      {/* Senja Widget Script */}
      <Script
        src="https://widget.senja.io/widget/472804b8-1b87-435d-ab8a-d43b244ddf75/platform.js"
        strategy="afterInteractive"
        async
      />




      {/* 8. Process Explanation (Black background) */}
      {/*
      <div className="dark-section-with-grain">
        <ProcessExplanation />
      </div>
      */}
      {/* 11. The 4-Step System (White background) */}
      {/*
      <FourStepSystem />
      */}




      {/* 14. Exclusivity & Personal Attention (Dark background) */}
      {/*
      <div className="dark-section-with-grain">
        <ExclusivityPersonalAttention />
      </div>
      */}

      {/* 15. FAQ Section (Dark background) */}
      {/*
      <div className="dark-section-with-grain">
        <FAQSection />
      </div>
      */}

      {/* 16. Urgency & Final CTA (White background) */}
      {/*
      <UrgencyFinalCTA />
      */}

      {/* 17. Wall of Client Testimonials (Dark background) */}
      {/*
      <div className="dark-section-with-grain">
        <WallClientTestimonials />
      </div>
      */}

      {/* Minimal Footer (Black) */}
      {/*
      <div className="dark-section-with-grain">
        <FooterSection />
      </div>
      */}

      {/* Sticky CTA that appears on significant scroll */}
      {/* <StickyCTA /> */}
    

      {/* Final CTA - White background with just button */}
      <section className="bg-white pt-0 pb-24">
        <div className="text-center">
          <button
            onClick={handleApplyNowClick}
            className="font-bold !text-white transition-none duration-0 focus:outline-none bg-[#940909] hover:bg-[#7b0707] py-4 px-12 text-lg rounded-md inline-block relative z-30"
          >
            Join Now
          </button>
        </div>
      </section>

      {/* Floating WhatsApp button */}
      <WhatsAppButton />
      </main>
    </PageProvider>
  );
}
