import { StyleSheet, Text, View } from 'react-native';

import { RewardsColors as C } from '@/constants/rewards-colors';

type Props = { points: number; nextRewardName: string; nextRewardCost: number };

export function PointsBalanceCard({ points, nextRewardName, nextRewardCost }: Props) {
  const pct = Math.min(100, (points / nextRewardCost) * 100);

  return (
    <View style={s.card}>
      <View style={s.membership}>
        <Text style={s.balanceLabel}>Your balance</Text>
        <Text style={s.brand}>MenuExpress</Text>
      </View>
      <Text style={s.points}>{points} pts</Text>

      <View style={s.progress}>
        <View style={s.labels}>
          <Text style={s.nextReward}>Next reward</Text>
          <Text style={s.progressValue}>
            {points}/{nextRewardCost}
          </Text>
        </View>
        <View style={s.track}>
          <View style={[s.fill, { width: `${pct}%` }]} />
        </View>
        <Text style={s.progressValue}>{nextRewardName}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { padding: 16, gap: 8, backgroundColor: C.cardBg, borderRadius: 16 },
  membership: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balanceLabel: { color: C.muted, fontSize: 13, lineHeight: 16, fontWeight: '500' },
  brand: { color: C.brand, fontSize: 13, lineHeight: 16, fontWeight: '900' },
  points: { color: C.brand, fontSize: 32, lineHeight: 36, fontWeight: '700' },
  progress: { gap: 8 },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  nextReward: { color: C.brand, fontSize: 12, lineHeight: 15, fontWeight: '600' },
  progressValue: { color: C.muted, fontSize: 12, lineHeight: 15 },
  track: { height: 8, borderRadius: 4, backgroundColor: C.track },
  fill: { height: 8, borderRadius: 4, backgroundColor: C.brand },
});
