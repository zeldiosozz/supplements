"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Product } from "@/features/catalog/fixtures";
import styles from "./order-checkout.module.css";

type CartLine = { product: Product; quantity: number };
type OrderReceipt = {
  orderNumber: string;
  status: string;
  currency: string;
  subtotalMinor: number;
};

function isOrderReceipt(value: unknown): value is OrderReceipt {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return typeof record.orderNumber === "string"
    && typeof record.status === "string"
    && typeof record.currency === "string"
    && Number.isInteger(record.subtotalMinor);
}

function productSlug(product: Product): string {
  return product.href.split("/").filter(Boolean).at(-1) ?? "";
}

function formatMoney(minorUnits: number, currency: string, isArabic: boolean): string {
  const amount = new Intl.NumberFormat(isArabic ? "ar-EG" : "en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(minorUnits / 100);
  return `${amount} ${isArabic ? "ج.م" : currency}`;
}

export function OrderCheckout({
  cartLines,
  isArabic,
  onOrderPlaced,
}: {
  cartLines: CartLine[];
  isArabic: boolean;
  onOrderPlaced: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const needsVariant = cartLines.some(({ product }) => product.variable);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    if (needsVariant) {
      setErrorMessage(isArabic
        ? "تحتاج بعض المنتجات إلى اختيار نوع أو سعر محدد قبل إتمام الطلب. أزلها من السلة للمتابعة."
        : "Some products need a selected option and confirmed price before ordering. Remove them from your cart to continue.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const items = cartLines.map(({ product, quantity }) => ({ slug: productSlug(product), quantity }));
    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          customer: {
            name: formData.get("name"),
            email: formData.get("email"),
            phone: formData.get("phone"),
          },
          shippingAddress: {
            line1: formData.get("line1"),
            line2: formData.get("line2"),
            city: formData.get("city"),
            governorate: formData.get("governorate"),
            postalCode: formData.get("postalCode"),
          },
        }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const serverMessage = payload && typeof payload === "object" && typeof (payload as { error?: unknown }).error === "string"
          ? (payload as { error: string }).error
          : "";
        if (isArabic) {
          setErrorMessage(response.status === 503
            ? "خدمة الطلبات غير متاحة الآن. تأكد من تشغيل قاعدة البيانات ثم حاول مرة أخرى."
            : response.status === 409
              ? "تعذر تأكيد أسعار بعض المنتجات. راجع السلة أو تواصل مع خدمة العملاء."
              : "تعذر إرسال الطلب. راجع البيانات وحاول مرة أخرى.");
        } else {
          setErrorMessage(serverMessage || "Your order could not be submitted. Please check the details and try again.");
        }
        return;
      }
      if (!isOrderReceipt(payload)) throw new Error("The order service returned an unexpected response.");
      setReceipt(payload);
      onOrderPlaced();
    } catch {
      setErrorMessage(isArabic
        ? "تعذر الاتصال بخدمة الطلبات. تحقق من الاتصال وحاول مرة أخرى."
        : "Could not reach the order service. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <section aria-live="polite" className={`${styles.panel} ${styles.success}`}>
        <span className={styles.successMark} aria-hidden="true">✓</span>
        <h2>{isArabic ? "تم حفظ طلبك" : "Your order request is saved"}</h2>
        <p>{isArabic ? "رقم الطلب" : "Order number"}: <strong>{receipt.orderNumber}</strong></p>
        <p>{isArabic ? "حالة الطلب: بانتظار التأكيد" : "Status: pending confirmation"}</p>
        <p>{isArabic ? "الإجمالي الفرعي للمنتجات" : "Products subtotal"}: <strong>{formatMoney(receipt.subtotalMinor, receipt.currency, isArabic)}</strong></p>
        <div className={styles.notice}>{isArabic
          ? "الدفع نقدًا عند الاستلام فقط. سيتواصل فريقنا لتأكيد رسوم التوصيل والإجمالي النهائي قبل الشحن."
          : "Cash on delivery only. Our team will confirm delivery charges and your final total before dispatch."}</div>
        <Link className={styles.submitButton} href={isArabic ? "/ar/shop/" : "/shop/"}>{isArabic ? "متابعة التسوق" : "Continue shopping"}</Link>
      </section>
    );
  }

  return (
    <section className={styles.panel}>
      <h2>{isArabic ? "بيانات التوصيل" : "Delivery details"}</h2>
      <form className={styles.form} onSubmit={onSubmit}>
        <label className={styles.fullField}>{isArabic ? "الاسم بالكامل" : "Full name"}<input autoComplete="name" maxLength={160} name="name" required /></label>
        <label>{isArabic ? "البريد الإلكتروني" : "Email address"}<input autoComplete="email" maxLength={254} name="email" required type="email" /></label>
        <label>{isArabic ? "رقم الهاتف" : "Phone number"}<input autoComplete="tel" maxLength={40} name="phone" required type="tel" /></label>
        <label className={styles.fullField}>{isArabic ? "العنوان بالتفصيل" : "Street address and building"}<input autoComplete="address-line1" maxLength={240} name="line1" required /></label>
        <label className={styles.fullField}>{isArabic ? "تفاصيل إضافية (اختياري)" : "Apartment, floor, etc. (optional)"}<input autoComplete="address-line2" maxLength={240} name="line2" /></label>
        <label>{isArabic ? "المدينة" : "City"}<input autoComplete="address-level2" maxLength={100} name="city" required /></label>
        <label>{isArabic ? "المحافظة" : "Governorate"}<input autoComplete="address-level1" maxLength={100} name="governorate" required /></label>
        <label className={styles.fullField}>{isArabic ? "الرمز البريدي (اختياري)" : "Postal code (optional)"}<input autoComplete="postal-code" maxLength={24} name="postalCode" /></label>

        <fieldset className={`${styles.paymentChoice} ${styles.fullField}`}>
          <legend>{isArabic ? "طريقة الدفع" : "Payment method"}</legend>
          <label><input checked disabled name="paymentMethod" type="radio" value="cash_on_delivery" /><span><strong>{isArabic ? "الدفع نقدًا عند الاستلام" : "Cash on delivery"}</strong><small>{isArabic ? "ادفع للمندوب عند وصول طلبك" : "Pay the courier when your order arrives"}</small></span></label>
        </fieldset>

        {needsVariant && <p className={styles.notice}>{isArabic
          ? "تحتوي السلة على منتج يحتاج إلى اختيار نوع وسعر محدد. أزل هذا المنتج للمتابعة؛ خيارات المنتجات غير مربوطة بالطلب بعد."
          : "Your cart includes a product that needs a selected option and confirmed price. Remove it to continue; product options are not connected to orders yet."}</p>}
        <p className={`${styles.notice} ${styles.fullField}`}>{isArabic
          ? "سيتم احتساب سعر المنتجات من قاعدة البيانات. رسوم التوصيل والإجمالي النهائي قيد التأكيد."
          : "Product prices are checked against the database. Delivery charges and the final total are confirmed with you."}</p>
        {errorMessage && <p className={styles.error} role="alert">{errorMessage}</p>}
        <button className={`${styles.submitButton} ${styles.fullField}`} disabled={submitting || needsVariant} type="submit">
          {submitting ? (isArabic ? "جارٍ حفظ الطلب…" : "Saving order…") : (isArabic ? "إرسال الطلب" : "Place order")}
        </button>
      </form>
    </section>
  );
}
