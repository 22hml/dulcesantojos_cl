import OrderWhatsAppPrompt from "@/components/OrderWhatsAppPrompt";
import { buildOrderWhatsAppUrl } from "@/lib/order-whatsapp";
import {
  ebookVerifyOrderIdFromReference,
  resolveSuccessDeliveryMode,
} from "@/lib/order-success-mode";
import { serviceGetOrder } from "@/lib/supabase-service";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: {
    external_reference?: string;
    payment_id?: string;
    status?: string;
  };
};

export default async function PedidoSuccessPage({ searchParams }: Props) {
  const externalRef = searchParams.external_reference?.trim() || "";
  const paymentId = searchParams.payment_id;

  let whatsappUrl: string | null = null;
  let orderItems: unknown = null;

  const numericOrderId = /^\d+$/.test(externalRef)
    ? parseInt(externalRef, 10)
    : NaN;

  if (!Number.isNaN(numericOrderId)) {
    try {
      const order = await serviceGetOrder(numericOrderId);
      if (order) {
        orderItems = order.items;
        const items = Array.isArray(order.items) ? order.items : [];
        whatsappUrl = buildOrderWhatsAppUrl(
          { ...order, id: order.id, items },
          { mercadoPago: true, paymentId }
        );
      }
    } catch (e) {
      console.error("pedido/success:", e);
    }
  }

  const deliveryMode = resolveSuccessDeliveryMode(externalRef, orderItems);
  const ebookVerifyOrderId = ebookVerifyOrderIdFromReference(externalRef);

  const displayOrderId = externalRef || undefined;

  return (
    <OrderWhatsAppPrompt
      variant="success"
      whatsappUrl={deliveryMode === "digital" ? null : whatsappUrl}
      orderId={displayOrderId}
      paymentId={paymentId}
      deliveryMode={deliveryMode}
      ebookVerifyOrderId={ebookVerifyOrderId}
    />
  );
}