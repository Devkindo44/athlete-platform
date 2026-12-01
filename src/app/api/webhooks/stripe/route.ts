import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { db } from "@/prisma/db";
import { getStripe, mapStripePriceToTier } from "@/features/billing/stripe";

function mapStripeSubStatus(
  status: Stripe.Subscription.Status
): "ACTIVE" | "TRIALING" | "PAST_DUE" | "CANCELED" | "INCOMPLETE" {
  switch (status) {
    case "active":
      return "ACTIVE";
    case "trialing":
      return "TRIALING";
    case "past_due":
      return "PAST_DUE";
    case "canceled":
    case "unpaid":
      return "CANCELED";
    default:
      return "INCOMPLETE";
  }
}

async function syncSubscriptionRecord(
  sub: Stripe.Subscription,
  userIdHint?: number,
  tierOverride?: string
) {
  const customerId =
    typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const firstItem = sub.items.data[0];
  const priceId = firstItem?.price?.id ?? null;
  const periodEndUnix = firstItem?.current_period_end ?? null;
  const currentPeriodEnd = periodEndUnix
    ? new Date(periodEndUnix * 1000)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  let userId = userIdHint ?? Number(sub.metadata?.userId);
  if (!Number.isInteger(userId) || userId <= 0) {
    const user = await db.orm.public.User
      .where({ stripeCustomerId: customerId })
      .first();
    if (!user) return;
    userId = Number(user.id);
  }

  const tier =
    sub.status === "canceled"
      ? "FREE"
      : tierOverride || mapStripePriceToTier(priceId);
  const status = mapStripeSubStatus(sub.status);
  const now = new Date();

  const existingSub = await db.orm.public.Subscription
    .where({ userId })
    .first();

  if (existingSub) {
    await db.orm.public.Subscription
      .where({ id: existingSub.id })
      .update({
        tier,
        status,
        stripeSubscriptionId: sub.id,
        stripePriceId: priceId,
        currentPeriodEnd,
        cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
        updatedAt: now,
      });
  } else {
    await db.orm.public.Subscription.create({
      userId,
      tier,
      status,
      stripeSubscriptionId: sub.id,
      stripePriceId: priceId,
      currentPeriodEnd,
      cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
      updatedAt: now,
    });
  }
}

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET manquant" },
      { status: 500 }
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Signature Stripe absente" },
      { status: 400 }
    );
  }

  const rawBody = await req.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Signature invalide" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const kind = session.metadata?.kind?.toLowerCase();

      if (kind === "donation") {
        console.info("Donation checkout completed:", {
          sessionId: session.id,
          amountTotal: session.amount_total,
          currency: session.currency,
          email: session.customer_details?.email ?? null,
        });
      }

      if (session.mode === "subscription" && typeof session.subscription === "string") {
        let sub: Stripe.Subscription;
        if (session.subscription.startsWith("sub_e2e_")) {
          sub = {
            id: session.subscription,
            object: "subscription",
            status: "active",
            customer:
              typeof session.customer === "string"
                ? session.customer
                : session.customer?.id ?? "cus_e2e",
            cancel_at_period_end: false,
            metadata: session.metadata ?? {},
            items: {
              object: "list",
              data: [
                {
                  id: "si_e2e",
                  object: "subscription_item",
                  current_period_end: Math.floor(Date.now() / 1000) + 2592000,
                  price: {
                    id: "price_e2e_pro",
                    object: "price",
                  },
                } as unknown as Stripe.SubscriptionItem,
              ],
              has_more: false,
              url: "",
            },
          } as unknown as Stripe.Subscription;
        } else {
          sub = await stripe.subscriptions.retrieve(session.subscription);
        }

        await syncSubscriptionRecord(
          sub,
          Number(session.metadata?.userId),
          session.metadata?.tier
        );
      }
      break;
    }

    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await syncSubscriptionRecord(sub);
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId =
        typeof invoice.customer === "string"
          ? invoice.customer
          : invoice.customer?.id;

      if (customerId) {
        const user = await db.orm.public.User
          .where({ stripeCustomerId: customerId })
          .first();
        if (user) {
          const existingSub = await db.orm.public.Subscription
            .where({ userId: Number(user.id) })
            .first();
          if (existingSub) {
            await db.orm.public.Subscription
              .where({ id: existingSub.id })
              .update({ status: "PAST_DUE", updatedAt: new Date() });
          }
        }
      }
      break;
    }

    default:
      break;
  }

  return NextResponse.json({ received: true });
}