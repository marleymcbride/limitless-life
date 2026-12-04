import React from 'react';
import { Metadata } from 'next';
import {
  GammaArticle,
  GammaHeader,
  GammaParagraph,
  GammaList,
  GammaBlockquote,
  GammaSectionHeading,
} from '@/components/gamma-article';
import IntakeDocClient from './IntakeDocClient';
import IntakeDocWrapper from './IntakeDocWrapper';
import WhatsAppButton from '@/components/whatsapp-button';
import { isLifestyleAthlete2027Live } from '@/lib/programme-state';

// Read the live flag from the DB on every request so the admin toggle
// takes effect immediately without a redeploy.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'The Lifestyle Athlete 12-Week Reset',
  description: 'Your personal invitation to The Lifestyle Athlete 12-Week Reset.',
};

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function LifestyleAthlete2027Plan({ searchParams }: Props) {
  const params = await searchParams;
  const name = typeof params.name === 'string' ? params.name : '';
  const email = typeof params.email === 'string' ? params.email : '';
  const live = await isLifestyleAthlete2027Live();
  // Always show the current month (UK time), e.g. "November 2026".
  const lastUpdated = new Date().toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/London',
  });

  return (
    <>
      <style>{`
        @media (max-width: 767px) {
          #la2027-body article {
            max-width: 100% !important;
          }
          #la2027-body > div > div {
            background-color: #0B151B !important;
          }
        }
      `}</style>
    <div id="la2027-body">
    <IntakeDocClient name={name} email={email}>
      <GammaArticle>
        {/* Page Title Heading */}
        <div className="mb-4 pb-4 text-center">
          {!live && (
            <div
              className="text-base mb-2"
              style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif', color: '#E1E5E8' }}
            >
              [NOW CLOSED]
            </div>
          )}
          <div
            className="font-bold text-white mb-2 text-[1.9rem] -mr-4 -ml-2 md:text-[2.25rem] lg:text-[2.25rem] text-balance"
          >
            {live && name ? (
              <>
                <div>{name},</div>
                <div>your Lifestyle Athlete 12-Week Reset</div>
              </>
            ) : 'The Lifestyle Athlete 12-Week Reset'}
          </div>
          <div className="w-1/6 mx-auto border-b border-gray-300"></div>
        </div>

        <GammaHeader
          authorName="Marley McBride"
          authorAvatar="/images/Offer doc/F2C9OR3X0AIuRPS copy 2.jpeg"
          lastUpdated={lastUpdated}
          className="pt-4 md:pt-2 lg:pt-2"
        />

        <GammaBlockquote>
          <div className="space-y-4">
          {live ? (
            <>
              <div>
                FYI
              </div>
              <div>
                Have a read through your invitation to The Lifestyle Athlete below. Drop me a message on WhatsApp if you have any questions.
              </div>
              <div>
                — Marley
              </div>
            </>
          ) : (
            <>
              <div>
                Hey{name ? ` ${name}` : ''},
              </div>
              <div>
                This programme is currently closed to new clients. To be the first to hear when we re-open, go through the doc below to find out how to get on the waitlist.
              </div>
              <div>
                Marley
              </div>
            </>
          )}
          </div>
        </GammaBlockquote>

        <IntakeDocWrapper name={name} email={email} live={live}>
          {/* Body content loads dynamically */}
        </IntakeDocWrapper>
      </GammaArticle>
    </IntakeDocClient>
    </div>

      {/* Footer */}
      <div className="text-center py-8" style={{ backgroundColor: '#060A0E' }}>
        <div className="text-sm font-medium text-gray-600" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif' }}>
          © EVLV Fitness LLC {new Date().getFullYear()}
        </div>
      </div>

      {/* Floating WhatsApp button */}
      <WhatsAppButton />

      {/* Spacer to ensure page is always scrollable on mobile */}
      <div style={{ height: '1px' }}></div>
    </>
  );
}