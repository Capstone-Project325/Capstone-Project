
import { useState, useRef, useEffect } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useCart, formatPrice, type CartItem } from "@/context/CartContext";
import { CartItemCard } from "@/constants/cart-item-card";
import { CartColors as C } from "@/constants/cart-colors";
import CustomizationModal from "@/components/CustomizationModal";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://localhost:8000";
async function getPendingOrderKey() {
  const response = await fetch(
    `${API_URL}/api/auth/profile/`,
    {
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error("Please sign in before placing an order.");
  }

  const profile = await response.json();

  if (typeof profile.id !== "string" || !profile.id) {
    throw new Error("Unable to identify your account.");
  }

  return `mrbig_pending_order_${profile.id}`;
}
export default function CheckoutScreen() {
  const router = useRouter();
  const { items, totals, dispatch } = useCart();
  const isEmpty = items.length === 0;

  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
useEffect(() => {
  if (items.length > 0) {
    setSuccess("");
  }
}, [items]);
  const submitting = useRef(false);
  type PendingOrder = { reference: string; payload: string };
  const [pending, setPending] = useState<PendingOrder | null>(null);
  const [ready, setReady] = useState(false);

  function readPending(raw: string | null): PendingOrder | null {
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (typeof value.reference !== "string" ||
        typeof value.payload !== "string" ||
        !Array.isArray(JSON.parse(value.payload))) {
      throw new Error("Saved order is invalid. Please contact support.");
    }
    return value;
  }

  useEffect(() => {
    let active = true;
    async function loadPending() {
      try {
        const key = await getPendingOrderKey();
        const saved = readPending(await AsyncStorage.getItem(key));
        if (active) {
          setPending(saved);
          setReady(true);
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Unable to load checkout.");
      }
    }
    void loadPending();
    return () => { active = false; };
  }, []);

  function currentPayload() {
    return JSON.stringify(items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      extras: item.extras ?? [],
      removals: item.removals ?? [],
      combo: item.combo ?? "none",
      is_reward: item.isReward ?? false,
      redemption_id: item.redemptionId ?? null,
    })));
  }

  async function placeOrder(retry = false) {
    if (!ready || submitting.current || (!retry && isEmpty)) return;
    submitting.current = true;
    setPlacingOrder(true);
    setError("");
    setSuccess("");
    try {
      const storageKey = await getPendingOrderKey();
      let order = readPending(await AsyncStorage.getItem(storageKey));
      if (order && !retry) {
        setPending(order);
        throw new Error("Retry your saved order before placing a new order.");
      }
      if (retry && !order) {
        setPending(null);
        throw new Error("No saved order was found for this account.");
      }
      if (retry && pending && order?.reference !== pending.reference) {
        setPending(order);
        throw new Error("Saved order changed. Review it before retrying.");
      }
      if (!order) {
        order = { reference: globalThis.crypto.randomUUID(), payload: currentPayload() };
        await AsyncStorage.setItem(storageKey, JSON.stringify(order));
      }
      setPending(order);
      const csrfResponse = await fetch(`${API_URL}/api/auth/csrf/`, {
        credentials: "include",
      });
      if (!csrfResponse.ok) throw new Error("Unable to connect to the server.");
      const csrfData = await csrfResponse.json();
      const csrfToken = csrfData.csrfToken ?? csrfData.csrf_token ?? csrfData.csrf;
      if (!csrfToken) throw new Error("Unable to obtain security token.");
      if (await getPendingOrderKey() !== storageKey) {
        throw new Error("Account changed. Please sign in again.");
      }
      const response = await fetch(`${API_URL}/cart/checkout/`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
        body: JSON.stringify({ order_reference: order.reference, items: JSON.parse(order.payload) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.detail || "Unable to place your order.");
      await AsyncStorage.removeItem(storageKey);
      setPending(null);
      setSuccess(`Order placed successfully!\nTotal: $${data.total}\nYou earned ${data.points_earned} reward points!`);
      if (currentPayload() === order.payload) dispatch({ type: "CLEAR" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      submitting.current = false;
      setPlacingOrder(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content}>
        <Pressable
          disabled={placingOrder}
          onPress={() => router.push("/")}
          style={{ marginBottom: 24 }}
        >
          <Text style={s.backText}>‹ Back to menu</Text>
        </Pressable>

        <Text style={s.title}>Checkout</Text>

        {success !== "" && (
          <View style={s.successCard}>
            <Text style={s.successText}>{success}</Text>

            <Pressable
              style={s.outlineBtn}
              onPress={() => router.push("/rewards")}
            >
              <Text style={s.outlineBtnText}>
                View Rewards
              </Text>
            </Pressable>
          </View>
        )}

        {error !== "" && (
          <View style={s.errorCard}>
            <Text style={s.errorText}>{error}</Text>
          </View>
        )}

        {pending && (
          <View style={s.emptyCard}>
            <Text style={s.emptyTitle}>Interrupted checkout</Text>
            <Text style={s.sub}>Retry the saved order using its original items and reference. Your current cart is not used for this retry.</Text>
            <Pressable disabled={placingOrder || !ready} style={s.outlineBtn} onPress={() => void placeOrder(true)}>
              <Text style={s.outlineBtnText}>{placingOrder ? "Processing..." : "Retry saved order"}</Text>
            </Pressable>
          </View>
        )}

        <Text style={s.sub}>
          {isEmpty
            ? "Your cart is empty."
            : `${totals.count} item${totals.count > 1 ? "s" : ""} in your cart`}
        </Text>

        <Pressable
          disabled={placingOrder}
          style={s.outlineBtn}
          onPress={() => router.push("/")}
        >
          <Text style={s.outlineBtnText}>
            {isEmpty ? "Add items" : "Add more items"}
          </Text>
        </Pressable>

        {isEmpty ? (
          <View style={s.emptyCard}>
            <Text style={s.emptyTitle}>
              Your cart is empty
            </Text>
            <Text style={s.sub}>
              Add a burger, side, or drink to get started.
            </Text>
          </View>
        ) : (
          <>
            {items.map((item, i) => (
              <CartItemCard
                key={item.lineId}
                item={item}
                index={i}
                onEdit={() => {
  if (!placingOrder && !item.isReward) {
    setEditingItem(item);
  }
}}
                onRemove={() => {
                  if (!placingOrder) {
                    dispatch({
                      type: "REMOVE",
                      lineId: item.lineId,
                    });
                  }
                }}
              />
            ))}

            <Text style={s.sectionTitle}>
              Price details
            </Text>

            <View style={s.priceRow}>
              <Text style={s.priceLabel}>Subtotal</Text>
              <Text style={s.priceValue}>
                {formatPrice(totals.subtotal)}
              </Text>
            </View>

            <View style={s.priceRow}>
              <Text style={s.priceLabel}>
                Estimated tax (8%)
              </Text>
              <Text style={s.priceValue}>
                {formatPrice(totals.tax)}
              </Text>
            </View>

            <View style={s.priceRow}>
              <Text style={s.priceLabel}>
                Estimated reward points
              </Text>
              <Text style={s.priceValue}>
                +{Math.floor(totals.subtotal / 10)}
              </Text>
            </View>

            <Text style={s.note}>
              Final prices and reward points are calculated
              by the server. This is a simulated checkout.
            </Text>
          </>
        )}
      </ScrollView>

      <View style={s.footer}>
        <Pressable
          disabled={isEmpty || placingOrder || !ready || pending !== null}
          onPress={() => void placeOrder()}
          style={[
            s.totalBar,
            (isEmpty || placingOrder || !ready || pending !== null) && { opacity: 0.5 },
          ]}
        >
          <Text style={s.totalText}>
            {placingOrder ? "Placing Order..." : "Place Order"}
          </Text>

          <Text style={s.totalText}>
            {formatPrice(totals.total)}
          </Text>
        </Pressable>
      </View>

      <CustomizationModal
        itemId={editingItem?.id ?? null}
        editingItem={editingItem}
        visible={editingItem !== null}
        onClose={() => setEditingItem(null)}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  backText: {
    color: C.green,
    fontWeight: "600",
    fontSize: 16,
  },
  title: {
    color: C.green,
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 8,
  },
  sub: {
    color: C.mutedGreen,
    fontSize: 15,
    marginBottom: 2,
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: C.green,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: "center",
    marginVertical: 16,
  },
  outlineBtnText: {
    color: C.green,
    fontWeight: "700",
    fontSize: 16,
  },
  emptyCard: {
    backgroundColor: C.lightGreen,
    borderRadius: 20,
    padding: 22,
    marginTop: 8,
  },
  emptyTitle: {
    color: C.green,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  sectionTitle: {
    color: C.green,
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  priceLabel: {
    color: C.mutedGreen,
    fontSize: 17,
  },
  priceValue: {
    color: C.green,
    fontSize: 17,
    fontWeight: "700",
  },
  note: {
    color: C.mutedGreen,
    fontSize: 13,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
    backgroundColor: "#fff",
  },
  totalBar: {
    backgroundColor: C.green,
    borderRadius: 14,
    paddingVertical: 20,
    paddingHorizontal: 22,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  successCard: {
    backgroundColor: "#E8F5E9",
    padding: 20,
    borderRadius: 14,
    marginVertical: 16,
  },
  successText: {
    color: C.green,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 28,
  },
  errorCard: {
    backgroundColor: "#FEE2E2",
    padding: 16,
    borderRadius: 10,
    marginVertical: 12,
  },
  errorText: {
    color: "#B91C1C",
    fontSize: 15,
  },
});
