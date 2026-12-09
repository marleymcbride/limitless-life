import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { headers } from 'next/headers';
import { db } from '@/lib/db';
import { users, payments, events, sessions } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { trackEvent } from '@/lib/analytics.server';
import { n8nEvents, syncPaymentToAirtable } from '@/lib/n8nWebhooks';
import { updateUserLeadScore } from '@/lib/scoring';
import { gbpMinorToUsdCents } from '@/lib/fx';

/**
 * Deposit offers that bypass the Access/Plus/Premium/Elite tier logic.
 * Keyed by Stripe metadata.tier (create-checkout-session capitalises the tier key).
 */
type DepositTier = 'Concierge-deposit' | 'Lifestyle-athlete-2027-deposit';
const DEPOSIT_OFFERS: Record<DepositTier, { label: string; eventType: string; n8nWebhookUrl: string }> = {
  'Concierge-deposit': {
    label: 'Concierge',
    eventType: 'concierge_deposit_paid',
    n8nWebhookUrl: 'https://n8n.marleymcbride.com/webhook/limitless-concierge-deposit',
  },
  'Lifestyle-athlete-2027-deposit': {
    label: 'Lifestyle Athlete 2027',
    eventType: 'la2027_deposit_paid',
    n8nWebhookUrl: 'https://n8n.marleymcbride.com/webhook/lifestyle-athlete-2027-deposit',
  },
};

/**
 * POST /api/webhooks/stripe
 * Handle Stripe webhook events with signature verification
 *
 * Important: Configure STRIPE_WEBHOOK_SECRET in your environment variables
 * Get it from: Stripe Dashboard → Developers → Webhooks → Click on webhook → Signing secret
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = (await headers()).get('stripe-signature');

    if (!signature) {
      console.error('No Stripe signature found in headers');
      return NextResponse.json(
        { error: 'No signature provided' },
        { status: 401 }
      );
    }

    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!stripeSecretKey) {
      console.error('STRIPE_SECRET_KEY is not configured');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    if (!webhookSecret) {
      console.error('STRIPE_WEBHOOK_SECRET is not configured');
      return NextResponse.json(
        { error: 'Webhook not configured' },
        { status: 500 }
      );
    }

    // Note: Stripe API version must match your webhook configuration
    // Check: Stripe Dashboard → Developers → Webhooks
    // Update this when upgrading Stripe API versions
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2023-10-16" as any,
    });

    // Verify webhook signature
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        webhookSecret
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Webhook signature verification failed:', errorMessage);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // Handle the event
    console.log(`Received Stripe webhook: ${event.type}`);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log('[STRIPE WEBHOOK] checkout.session.completed received');
        console.log('[STRIPE WEBHOOK] Session ID:', session.id);
        console.log('[STRIPE WEBHOOK] Payment status:', session.payment_status);
        console.log('[STRIPE WEBHOOK] Metadata:', session.metadata);

        const metadata = session.metadata || {};

        // INTERCEPT: deposit offers — separate from Access/Plus/Premium/Elite tier logic
        const depositTier = metadata.tier as DepositTier | undefined;
        const depositOffer = depositTier && Object.prototype.hasOwnProperty.call(DEPOSIT_OFFERS, depositTier) ? DEPOSIT_OFFERS[depositTier] : undefined;
        if (depositTier && depositOffer) {
          console.log(`[STRIPE WEBHOOK] Processing ${depositOffer.label} deposit...`);

          const email = metadata.email || session.customer_details?.email || '';
          const customerName = metadata.customerName || session.customer_details?.name || '';
          const paymentPlan = metadata.paymentPlan; // 'monthly' | '4-month' | '6-month'
          const firstName = customerName.split(' ')[0] || '';
          const lastName = customerName.split(' ').slice(1).join(' ') || '';

          if (!email) {
            console.error(`[STRIPE WEBHOOK] No email for ${depositOffer.label} deposit`);
            break;
          }

          // STEP 1: Upsert user
          let userId: string;
          const existing = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

          if (existing.length > 0) {
            userId = existing[0].id;
            await db.update(users)
              .set({ status: 'customer', updatedAt: new Date() })
              .where(eq(users.id, userId));
            console.log('[STRIPE WEBHOOK] Updated existing user:', userId);
          } else {
            const [newUser] = await db.insert(users)
              .values({ email, firstName, lastName, status: 'customer' })
              .returning();
            userId = newUser.id;
            console.log('[STRIPE WEBHOOK] Created new user:', userId);
          }

          // STEP 2: Insert payment record
          // amount_total is in GBP minor units (pence) — store USD cents in
          // `amount` (live-converted) and keep original GBP pence in `amount_gbp`.
          const gbpPence = session.amount_total || 19700;
          const usdCents = await gbpMinorToUsdCents(gbpPence);
          await db.insert(payments).values({
            userId,
            stripePaymentIntentId: session.payment_intent as string,
            amount: usdCents,
            amountGbp: gbpPence,
            currency: 'USD',
            tier: depositTier,
            paymentPlan,
            status: 'succeeded',
          });
          console.log('[STRIPE WEBHOOK] Payment recorded:', { userId, paymentPlan });

          // STEP 3: Insert analytics event
          await db.insert(events).values({
            id: crypto.randomUUID(),
            sessionId: metadata.sessionId || crypto.randomUUID(),
            userId,
            eventType: depositOffer.eventType,
            eventData: {
              paymentPlan,
              amount: session.amount_total,
              stripeSessionId: session.id,
            },
          });

          // STEP 4: Backfill userId on pre-purchase events and link session
          if (metadata.sessionId) {
            await db.update(events)
              .set({ userId })
              .where(eq(events.sessionId, metadata.sessionId));
            await db.update(sessions)
              .set({ userId })
              .where(eq(sessions.id, metadata.sessionId));
          }

          // Recalculate lead score now that payment event exists
          updateUserLeadScore(userId).catch(err =>
            console.error('[STRIPE WEBHOOK] Score update failed:', err)
          );

          // STEP 5: Fire n8n webhook (fire-and-forget)
          fetch(depositOffer.n8nWebhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email,
              firstName,
              lastName,
              paymentPlan,
              amount: (session.amount_total || 19700) / 100,
              currency: session.currency || 'gbp',
              stripeSessionId: session.id,
              stripeCustomerId: session.customer,
              depositDate: new Date().toISOString().split('T')[0],
            }),
          }).catch(error => {
            console.error(`[n8n] ${depositOffer.label} deposit webhook failed:`, error);
          });

          // Return early — do not fall through to existing tier logic
          return NextResponse.json({ received: true });
        }

        if (session.payment_status === 'paid') {
          console.log('[STRIPE WEBHOOK] Payment is paid, processing...');
          // Try to get userId from metadata first (existing user)
          let userId = session.metadata?.userId;
          const email = session.metadata?.email || session.customer_details?.email;

          if (!email) {
            console.error('No email found in session');
            break;
          }

          // If no userId, find or create user by email (new user flow)
          if (!userId) {
            console.log('[STRIPE WEBHOOK] No userId in metadata, looking up user by email...');
            let user = await db
              .select()
              .from(users)
              .where(eq(users.email, email))
              .limit(1);

            if (user.length === 0) {
              console.log('[STRIPE WEBHOOK] User not found, creating new user in Railway...');
              // Create new user
              const [newUser] = await db
                .insert(users)
                .values({
                  email,
                  status: 'customer',
                  createdAt: new Date(),
                })
                .returning();
              userId = newUser.id;
              console.log('[STRIPE WEBHOOK] Created new user from checkout:', { userId, email });
            } else {
              userId = user[0].id;
              console.log('[STRIPE WEBHOOK] Found existing user from checkout:', { userId, email });
            }
          }

          // Get user details (needed for firstName/lastName in n8n call)
          const user = await db
            .select()
            .from(users)
            .where(eq(users.id, userId))
            .limit(1);

          if (user.length === 0) {
            console.error('User not found after lookup:', userId);
            break;
          }

          // Calculate amount — amount_total is GBP minor units (pence).
          // Store USD cents (live-converted) in `amount`, original pence in `amount_gbp`.
          const gbpPence = session.amount_total || 0;
          const usdCents = await gbpMinorToUsdCents(gbpPence);
          const currency = 'USD';
          const paymentIntentId = session.payment_intent as string;

          // Check if payment already exists (idempotency)
          const existingPayment = await db
            .select()
            .from(payments)
            .where(eq(payments.stripePaymentIntentId, paymentIntentId))
            .limit(1);

          if (existingPayment.length > 0) {
            console.log('Payment already recorded, skipping duplicate:', paymentIntentId);
            return NextResponse.json({ received: true, status: 'duplicate' });
          }

          // Store payment record
          console.log('[STRIPE WEBHOOK] Storing payment in Railway database...');
          await db.insert(payments).values({
            userId,
            stripePaymentIntentId: paymentIntentId,
            amount: usdCents,
            amountGbp: gbpPence,
            currency,
            tier, // Which tier they purchased
            status: 'succeeded',
            paymentDate: new Date(),
            metadata: {
              sessionId: session.id,
              ...session.metadata,
            },
          });
          console.log('[STRIPE WEBHOOK] Payment stored in Railway');

          // Update user status to customer
          console.log('[STRIPE WEBHOOK] Updating user status to customer...');
          await db
            .update(users)
            .set({
              status: 'customer',
              updatedAt: new Date(),
            })
            .where(eq(users.id, userId));
          console.log('[STRIPE WEBHOOK] User status updated');

          // Track payment event
          console.log('[STRIPE WEBHOOK] Tracking payment_complete event...');
          await trackEvent({
            sessionId: session.metadata?.sessionId || '',
            userId,
            eventType: 'payment_complete',
            eventData: {
              email,
              amount,
              currency,
              stripePaymentId: paymentIntentId,
            },
          });
          console.log('[STRIPE WEBHOOK] Event tracked successfully');

          // Backfill userId on pre-purchase events and link session
          const paymentSessionId = session.metadata?.sessionId;
          if (paymentSessionId) {
            await db.update(events)
              .set({ userId })
              .where(eq(events.sessionId, paymentSessionId));
            await db.update(sessions)
              .set({ userId })
              .where(eq(sessions.id, paymentSessionId));
          }

          // Calculate user's current lead score for n8n sync
          const scoreData = await calculateLeadScore(userId);

          // Determine tier from metadata first, then fall back to amount-based
          const amountInCents = session.amount_total || 0;
          let tier = session.metadata?.tier || null;
          
          if (!tier) {
            let mappedTier: 'Access' | 'Plus' | 'Premium' | 'Elite' = 'Access';
            if (amountInCents >= 1499700) mappedTier = 'Elite';
            else if (amountInCents >= 899700) mappedTier = 'Premium';
            else if (amountInCents >= 499700) mappedTier = 'Plus';
            else mappedTier = 'Access';
            tier = mappedTier;
          }

          console.log('[STRIPE WEBHOOK] Using tier:', { tier, fromMetadata: !!session.metadata?.tier });

          // Sync to Airtable via n8n (fire-and-forget, non-blocking)
          syncPaymentToAirtable({
            email,
            firstName: user[0].firstName || undefined,
            lastName: user[0].lastName || undefined,
            tier, // Which tier they purchased
            amount: amountInCents, // in cents
            stripePaymentId: paymentIntentId,
            paymentDate: new Date().toISOString(),
            score: scoreData.score,
            phone: user[0].phone || undefined,
            utmSource: session.metadata?.utm_source,
            utmCampaign: session.metadata?.utm_campaign,
            utmMedium: session.metadata?.utm_medium,
          }).catch(error => {
            console.error('[n8n] Payment sync failed (non-blocking):', error);
            // Don't throw - payment is already saved to Railway
          });

          // Also trigger legacy n8n event for backward compatibility
          await n8nEvents.paymentComplete({
            userId,
            email,
            amount,
            currency,
            stripePaymentId: paymentIntentId,
            productName: session.metadata?.productName || 'Limitless Life Program',
            firstName: user[0].firstName,
            lastName: user[0].lastName,
          });

          console.log(`Payment processed for session: ${session.id}, user: ${email}`);
        }
        break;
      }

      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log(`Checkout session expired: ${session.id}`);

        // Track expired checkout for analytics
        const email = session.customer_details?.email;
        if (email) {
          const user = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

          if (user.length > 0) {
            await trackEvent({
              sessionId: session.metadata?.sessionId || '',
              userId: user[0].id,
              eventType: 'pricing_view',
              eventData: {
                email,
                checkoutExpired: true,
              },
            });
          }
        }
        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`Payment_intent succeeded: ${paymentIntent.id}`);

        // If this wasn't handled by checkout.session.completed, handle it here
        const userId = paymentIntent.metadata.userId;
        const email = paymentIntent.metadata.email;

        if (userId && email) {
          // Get user details
          const user = await db
            .select()
            .from(users)
            .where(eq(users.id, userId))
            .limit(1);

          if (user.length > 0) {
            const gbpPence = paymentIntent.amount; // minor units (pence)
            const usdCents = await gbpMinorToUsdCents(gbpPence);
            const amount = usdCents;
            const currency = 'USD';

            // Store payment record
            await db.insert(payments).values({
              userId,
              stripePaymentIntentId: paymentIntent.id,
              amount,
              amountGbp: gbpPence,
              currency,
              status: 'succeeded',
              paymentDate: new Date(),
              metadata: paymentIntent.metadata,
            });

            // Track payment event
            await trackEvent({
              sessionId: paymentIntent.metadata.sessionId || '',
              userId,
              eventType: 'payment_complete',
              eventData: {
                email,
                amount,
                currency,
                stripePaymentId: paymentIntent.id,
              },
            });

            // Trigger n8n workflow
            await n8nEvents.paymentComplete({
              userId,
              email,
              amount,
              currency,
              stripePaymentId: paymentIntent.id,
              productName: paymentIntent.metadata.productName || 'Limitless Life Program',
              firstName: user[0].firstName,
              lastName: user[0].lastName,
            });
          }
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`Payment_intent failed: ${paymentIntent.id}`);

        const userId = paymentIntent.metadata.userId;
        const email = paymentIntent.metadata.email;

        if (userId && email) {
          // Store failed payment record
          const gbpPence = paymentIntent.amount; // minor units (pence)
          const usdCents = await gbpMinorToUsdCents(gbpPence);
          await db.insert(payments).values({
            userId,
            stripePaymentIntentId: paymentIntent.id,
            amount: usdCents,
            amountGbp: gbpPence,
            currency: 'USD',
            status: 'failed',
            paymentDate: new Date(),
            metadata: {
              ...paymentIntent.metadata,
              lastPaymentError: paymentIntent.last_payment_error?.message,
            },
          });
        }
        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log(`Invoice paid: ${invoice.id}`);
        // TODO: Handle subscription invoice payments if you add subscriptions later
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log(`Invoice payment failed: ${invoice.id}`);
        // TODO: Handle failed invoice payments if you add subscriptions later
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    // Return 200 to acknowledge receipt of the event
    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

/**
 * OPTIONS handler for CORS preflight requests
 * Although webhooks don't need CORS, this helps with testing
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Allow': 'POST, OPTIONS',
    },
  });
}
