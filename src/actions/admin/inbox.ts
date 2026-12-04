"use server";

// ============================================================
// إدارة الرسائل والطلبات — للمشرفين فقط
// ============================================================

import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth-guard";
import type { OrderStatus } from "@/lib/types";

export type CrudResult = { ok: true } | { ok: false; error: string };

async function guard(): Promise<CrudResult | null> {
  try {
    await requireAdmin();
    return null;
  } catch {
    return { ok: false, error: "غير مصرح — سجّل الدخول كمشرف" };
  }
}

// ---------- الرسائل ----------

export async function setMessageReadAction(id: string, isRead: boolean): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase
      .from("messages")
      .update({ is_read: isRead })
      .eq("id", id);
    if (error) throw error;
    revalidatePath("/admin/messages");
    return { ok: true };
  } catch {
    return { ok: false, error: "تعذر تحديث الرسالة" };
  }
}

export async function deleteMessageAction(id: string): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("messages").delete().eq("id", id);
    if (error) throw error;
    revalidatePath("/admin/messages");
    return { ok: true };
  } catch {
    return { ok: false, error: "تعذر حذف الرسالة" };
  }
}

// ---------- الطلبات ----------

const VALID_STATUSES: OrderStatus[] = ["new", "contacted", "confirmed", "delivered", "cancelled"];

export async function updateOrderStatusAction(
  id: string,
  status: string
): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;
  if (!VALID_STATUSES.includes(status as OrderStatus)) {
    return { ok: false, error: "حالة غير صالحة" };
  }
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase
      .from("orders")
      .update({ status: status as OrderStatus })
      .eq("id", id);
    if (error) throw error;
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { ok: true };
  } catch {
    return { ok: false, error: "تعذر تحديث الطلب" };
  }
}

export async function deleteOrderAction(id: string): Promise<CrudResult> {
  const denied = await guard();
  if (denied) return denied;
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) throw error;
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { ok: true };
  } catch {
    return { ok: false, error: "تعذر حذف الطلب" };
  }
}
