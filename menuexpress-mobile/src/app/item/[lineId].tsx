import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useCart, formatPrice } from '@/context/CartContext';
import { CartColors as C } from '@/constants/cart-colors';

export default function ItemScreen() {
  const router = useRouter();
  const { lineId } = useLocalSearchParams<{ lineId: string }>();
  const { items } = useCart();
  const item = items.find((cartItem) => cartItem.lineId === lineId);

  return (
    <SafeAreaView style={s.safeArea}>
      <View style={s.content}>
        <Pressable onPress={() => router.back()}>
          <Text style={s.back}>‹ Back to checkout</Text>
        </Pressable>
        <Text style={s.title}>{item?.name ?? 'Item'}</Text>
        {item && (
          <>
            <Text style={s.subheading}>Quantity: {item.quantity}</Text>
            <Text style={s.subheading}>Item total: {formatPrice(item.unitPrice * item.quantity)}</Text>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20 },
  back: { color: C.green, fontWeight: '600', fontSize: 16, marginBottom: 24 },
  title: { color: C.green, fontSize: 32, fontWeight: '700', marginBottom: 8 },
  subheading: { color: C.mutedGreen, fontSize: 16, marginBottom: 4 },
});
