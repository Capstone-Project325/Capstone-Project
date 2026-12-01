import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PointsBalanceCard } from '@/components/points-balance-card';
import { RewardCard } from '@/components/reward-card';
import { RewardsColors as C } from '@/constants/rewards-colors';
import { rewards, type Reward } from '@/constants/rewards-data';

export default function RewardsScreen() {
  const router = useRouter();

  function redeem(reward: Reward) {
    // TODO: call the backend; the server must check the balance and deduct points
    console.log('Redeem', reward.id);
  }

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
          <Text style={s.back}>‹  Back to home</Text>
        </Pressable>
        <Text style={s.title}>Rewards</Text>

        <PointsBalanceCard points={268} nextRewardName="TODO next reward" nextRewardCost={322} />

        <View style={s.section}>
          <View style={s.heading}>
            <Text style={s.sectionTitle}>Redeem rewards</Text>
            <Text style={s.support}>Use your points on free food.</Text>
          </View>
          {rewards.map((r) => (
            <RewardCard key={r.id} reward={r} onRedeem={redeem} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 24, gap: 24, paddingBottom: 120 },
  back: { color: C.brand, fontSize: 15, fontWeight: '600' },
  title: { color: C.title, fontSize: 28, lineHeight: 34, fontWeight: '700' },
  section: { gap: 12 },
  heading: { gap: 4 },
  sectionTitle: { color: C.title, fontSize: 20, lineHeight: 24, fontWeight: '700' },
  support: { color: C.muted, fontSize: 13, lineHeight: 16 },
});
