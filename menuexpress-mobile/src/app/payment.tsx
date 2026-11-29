import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { useCart, formatPrice } from '@/context/CartContext';
import { CartColors as C } from '@/constants/cart-colors';

export default function PaymentScreen() {
  const router = useRouter();
  const { totals } = useCart();

  return (
    <SafeAreaView style={s.safeArea}>
      <View style={s.content}>
        <Pressable onPress={() => router.back()}>
          <Text style={s.back}>‹ Back to checkout</Text>
        </Pressable>
        <Text style={s.title}>Payment</Text>
        <Text style={s.subheading}>Payment total: {formatPrice(totals.total)}</Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20 },
  back: { color: C.green, fontWeight: '600', fontSize: 16, marginBottom: 24 },
  title: { color: C.green, fontSize: 32, fontWeight: '700', marginBottom: 8 },
  subheading: { color: C.mutedGreen, fontSize: 16 },
});
