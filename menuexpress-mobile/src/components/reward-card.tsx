import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RewardsColors as C } from '@/constants/rewards-colors';
import type { Reward } from '@/constants/rewards-data';

type Props = { reward: Reward; onRedeem: (reward: Reward) => void };

export function RewardCard({ reward, onRedeem }: Props) {
  return (
    <View style={s.card}>
      <Image source={{ uri: reward.image }} style={s.photo} contentFit="cover" />
      <View style={s.details}>
        <Text style={s.name}>{reward.name}</Text>
        <Text style={s.cost}>{reward.pointsCost} pts</Text>
        <View style={s.row}>
          <Text style={s.availability}>{reward.availability}</Text>
          <Pressable
            disabled={!reward.canRedeem}
            onPress={() => onRedeem(reward)}
            style={[s.button, !reward.canRedeem && s.buttonDisabled]}>
            <Text style={[s.buttonText, !reward.canRedeem && s.buttonTextDisabled]}>Redeem</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 112,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
  },
  photo: { width: 80, height: 80, borderRadius: 12, backgroundColor: C.track },
  details: { flex: 1, gap: 4 },
  name: { color: C.title, fontSize: 16, lineHeight: 19, fontWeight: '600' },
  cost: { color: C.muted, fontSize: 13, lineHeight: 16, fontWeight: '500' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  availability: { color: C.muted, fontSize: 11, lineHeight: 13 },
  button: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, backgroundColor: C.brand },
  buttonDisabled: { backgroundColor: C.cardBg },
  buttonText: { color: '#FFFFFF', fontSize: 14, lineHeight: 17, fontWeight: '600' },
  buttonTextDisabled: { color: C.muted },
});
