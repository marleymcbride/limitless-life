"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "@/hooks/useSession";
import { trackEvent } from "@/lib/analytics";

const PLANS = [
  {
    id: "12-week" as const,
    label: "Lifestyle Athlete 2027 12-Week (minimum 3 month)",
    originalPrice: "£166",
    price: "£83",
    frequency: "/week",
    deposit: "£197",
    badge: "",
    disabled: false,
    features: [
      "Full 1-to-1 Lifestyle Athlete access",
      "Custom protocol design tailored to you",
      "Minimum 12-week term",
    ],
  },
  // {
  //   id: "monthly" as const,
  //   label: "Lifestyle Athlete 2027 Monthly (minimum 3 month)",
  //   originalPrice: "£700",
  //   price: "£350",
  //   frequency: "/month",
  //   deposit: "£197",
  //   badge: "",
  //   disabled: false,
  //   features: [
  //     "Full 1-to-1 Lifestyle Athlete access",
  //     "Custom protocol design tailored to you",
  //     "Minimum 3-month term",
  //   ],
  // },
  {
    id: "4-month" as const,
    label: "Lifestyle Athlete 2027 4-Month",
    originalPrice: "£2,497",
    price: "£1,248",
    frequency: "",
    deposit: "£197",
    badge: "Most Popular",
    disabled: true,
    features: [
      "Full 1-to-1 Lifestyle Athlete access",
      "Custom protocol design tailored to you",
      "Foundations phase prioritised and structured",
      "Save compared to month-to-month pricing",
    ],
  },
  {
    id: "6-month" as const,
    label: "Lifestyle Athlete 2027 6-Month",
    originalPrice: "£3,497",
    price: "£1,748",
    frequency: "",
    deposit: "£197",
    badge: "Best Value",
    disabled: true,
    features: [
      "Full 1-to-1 Lifestyle Athlete access",
      "Custom protocol design tailored to you",
      "Complete the full transformation journey",
      "Best overall value for your investment",
    ],
  },
];

export default function PricingPageWrapper() {
  return (
    <Suspense fallback={<div className="min-h-screen" style={{ backgroundColor: '#050A0F' }} />}>
      <PricingContent />
    </Suspense>
  );
}

function PricingContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const name = searchParams.get("name") || "";
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const { session } = useSession();
  const [sessionReady, setSessionReady] = useState(false);

  const handlePlanSelect = (id: string) => {
    setSelectedPlan(id);
    // Scroll to CTA button on mobile
    setTimeout(() => {
      const btn = document.getElementById('pricing-cta-btn');
      if (btn && window.innerWidth < 768) {
        const start = window.pageYOffset;
        const target = btn.getBoundingClientRect().top + start - 20;
        const distance = target - start;
        const duration = 600;
        let startTime: number | null = null;
        const ease = (t: number) => t;
        const animate = (time: number) => {
          if (!startTime) startTime = time;
          const progress = Math.min((time - startTime) / duration, 1);
          window.scrollTo(0, start + distance * ease(progress));
          if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
      }
    }, 150);
  };

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 30);
    return () => clearTimeout(t);
  }, []);

  // Track pricing page view once session is ready
  useEffect(() => {
    if (session?.sessionId && !sessionReady) {
      setSessionReady(true);
      trackEvent({
        sessionId: session.sessionId,
        eventType: 'pricing_view',
        eventData: { source: 'lifestyle-athlete-2027' },
      }).catch(() => {});
    }
  }, [session, sessionReady]);

  // Track plan selection
  useEffect(() => {
    if (selectedPlan && session?.sessionId) {
      trackEvent({
        sessionId: session.sessionId,
        eventType: 'pricing_plan_selected',
        eventData: { plan: selectedPlan, source: 'lifestyle-athlete-2027' },
      }).catch(() => {});
    }
  }, [selectedPlan, session]);

  const handleCheckout = async () => {
    if (!selectedPlan) return;
    setIsLoading(true);

    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier: "lifestyle-athlete-2027-deposit",
          paymentPlan: selectedPlan,
          customerEmail: email,
          customerName: name,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to create checkout session");
      if (data.url) window.location.href = data.url;
    } catch (err) {
      console.error("[LA2027 Deposit] Error:", err);
      alert("Something went wrong. Please try again or contact support.");
    } finally {
      setIsLoading(false);
    }
  };

  const currentPlan = PLANS.find(p => p.id === selectedPlan);
  const firstName = name.split(' ')[0];

  return (
    <div
      className="min-h-screen flex flex-col font-sans"
      style={{ backgroundColor: '#050A0F', opacity: visible ? 1 : 0, transition: 'opacity 0.5s ease-in' }}
    >
      <div className="w-full py-3 px-4 text-center bg-[#940909]">
        <div className="text-white text-lg md:text-lg lg:text-lg font-semibold">
          🚨 3 spots remaining for early bird discount - starting January
        </div>
      </div>

      <div className="flex justify-center pt-10 pb-6 pb-10 scale-[1.2]">
        <img
          src="/images/LIMITLESS LIFE LOGO 2026.png"
          alt="Limitless Life"
          className="h-10"
        />
      </div>

      <div className="flex-1 flex items-start justify-center px-6 pb-12">
        <div className="w-full max-w-4xl">
          <div className="text-3xl md:text-4xl lg:text-4xl font-bold text-white text-center mb-2 tracking-tight">
            Secure Your Place
          </div>
          {firstName && (
            <p className="text-gray-300 text-center md:text-lg lg:text-lg text-base mb-14">
              Hey {firstName}
            </p>
          )}
          {!firstName && <div className="mb-8"></div>}

          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12">
            <div className="md:col-span-2 space-y-3">
              {PLANS.map((plan) => {
                const isSelected = selectedPlan === plan.id;
                return (
                  <div
                    key={plan.id}
                    onClick={plan.disabled ? undefined : () => handlePlanSelect(plan.id)}
                    aria-disabled={plan.disabled}
                    className={`w-full p-5 rounded-md border-2 transition-all text-left ${
                      plan.disabled
                        ? "bg-[#222223] border-[#FFFFFF]/10 opacity-40 cursor-not-allowed"
                        : isSelected
                        ? "bg-[#2d2d2e] border-[#FFFFFF]/20 cursor-pointer"
                        : "bg-[#222223] border-[#FFFFFF]/10 hover:bg-[#2d2d2e] hover:border-[#FFFFFF]/15 cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-white text-xl md:text-base lg:text-base font-semibold mr-8 md:mr-0 lg:mr-0">
                          {plan.label}
                        </div>
                        <p className={`flex items-center gap-3 mt-1 ${plan.disabled ? 'invisible' : ''}`} aria-hidden={plan.disabled}>
                          <span className="text-gray-400 text-sm md:text-base lg:text-base line-through">{plan.originalPrice}{plan.frequency === '/month' ? '/mo' : plan.frequency}</span>
                          <span className="text-white md:text-lg lg:text-lg text-base font-bold">
                            {plan.price}{plan.frequency}
                          </span>
                        </p>
                      </div>
                      {(plan.disabled || plan.badge) && (
                        <span className="shrink-0 text-xs md:text-sm lg:text-sm text-white font-semibold">
                          {plan.disabled ? "Sold Out" : plan.badge}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="text-white-200 text-sm md:text-sm lg:text-sm mt-12 leading-relaxed pt-1">
                (Please message if you are looking for longer-term plans. Incentivized pricing will be given if spaces are available.)
              </div>

              <div className="pt-3">
                <button
                  id="pricing-cta-btn"
                  onClick={handleCheckout}
                  disabled={isLoading || !selectedPlan}
                  className={`w-full font-bold text-white py-5 px-6 rounded-md text-base ${
                    !selectedPlan || isLoading ? 'bg-gray-700 cursor-not-allowed' : 'bg-[#940909] hover:bg-[#7b0707]'
                  }`}
                >
                  {isLoading ? "Redirecting to Stripe..." : selectedPlan ? "Secure My Place" : "Select an option above"}
                </button>
              </div>
            </div>

            <div ref={rightPanelRef} className={`md:col-span-3 space-y-6 ${!selectedPlan ? 'hidden md:block lg:block' : ''}`}>
              <div className="rounded-lg p-8 border border-[#FFFFFF]/10" style={{ backgroundColor: '#222223' }}>
                <div className="text-xl md:text-lg lg:text-lg font-bold text-white mb-6 tracking-tight">
                  Investment breakdown
              </div>
                <div className="space-y-5">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-sm md:text-lg lg:text-lg">Total investment</span>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-400 text-sm md:text-lg lg:text-lg line-through">{currentPlan?.originalPrice}{currentPlan?.frequency === '/month' ? '/mo' : currentPlan?.frequency}</span>
                      <span className="text-white font-bold text-base md:text-lg lg:text-lg">{currentPlan?.price}{currentPlan?.frequency}</span>
                    </div>
                  </div>
                  <div className="border-t border-[#FFFFFF]/8"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-sm md:text-lg lg:text-lg">Pay today</span>
                    <span className={`text-white font-bold text-base md:text-xl lg:text-xl ${!selectedPlan ? 'invisible' : ''}`}>{currentPlan?.deposit} refundable deposit</span>
                  </div>
                  <div className="border-t border-[#FFFFFF]/8"></div>
                  <div className="pt-2 space-y-1">
                    <div className="text-xl md:text-lg lg:text-lg font-bold text-white tracking-tight">Applied offers</div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-xs md:text-sm lg:text-sm">Early bird discount</span>
                      <span className="text-gray-400 text-xs md:text-sm lg:text-sm">50% discount</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg p-8 border border-[#FFFFFF]/10" style={{ backgroundColor: '#222223' }}>
                <div className="text-xl md:text-lg lg:text-lg font-bold text-white mb-6 tracking-tight">
                  What's Included
                </div>
                <ul className="space-y-4">
                  {currentPlan?.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3 text-gray-300 text-sm md:text-base lg:text-base leading-relaxed">
                      <span className="text-[#940909] mt-0.5 shrink-0 font-bold text-sm md:text-lg lg:text-lg">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Footer */}
      <div className="text-center py-8" style={{ backgroundColor: '#060A0E' }}>
        <div className="text-sm font-medium text-gray-600" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
          © EVLV Fitness LLC {new Date().getFullYear()}
        </div>
      </div>
    </div>
  );
}
