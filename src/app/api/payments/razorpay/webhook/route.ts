import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getRazorpayConfig } from "@/lib/env";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { processRazorpayWebhookEventAsync } from "@/lib/repo";

export async function POST(req: NextRequest) {
  try {
    const cfg = getRazorpayConfig();
    if (!cfg.webhookSecret) {
      return NextResponse.json(
        { error: "Webhook secret is not configured." },
        { status: 503 }
      );
    }

    const rawBody = await req.text();
    const signatureHeader = req.headers.get("x-razorpay-signature");

    if (!verifyRazorpayWebhookSignature(rawBody, signatureHeader)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const payloadHash = crypto
      .createHash("sha256")
      .update(rawBody, "utf8")
      .digest("hex");
    const eventId =
      req.headers.get("x-razorpay-event-id")?.trim() || `hash:${payloadHash}`;

    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            amount?: number;
            currency?: string;
          };
        };
        order?: {
          entity?: {
            id?: string;
            amount?: number;
            currency?: string;
          };
        };
      };
    };

    const eventType = event.event || "unknown";
    const paymentEntity = event.payload?.payment?.entity;
    const orderEntity = event.payload?.order?.entity;

    const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
    const razorpayPaymentId = paymentEntity?.id;
    const amountPaise = paymentEntity?.amount ?? orderEntity?.amount;
    const currency = paymentEntity?.currency ?? orderEntity?.currency;

    const result = await processRazorpayWebhookEventAsync({
      eventId,
      eventType,
      payloadHash,
      razorpayOrderId,
      razorpayPaymentId,
      amountPaise,
      currency,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Webhook processing failed.",
      },
      { status: 400 }
    );
  }
}
