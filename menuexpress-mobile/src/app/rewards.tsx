import { useCallback, useState, useRef } from 'react';
import { useRouter, useFocusEffect } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCart } from '@/context/CartContext';
import { PointsBalanceCard } from '@/components/points-balance-card';
import { RewardCard } from '@/components/reward-card';
import { RewardsColors as C } from '@/constants/rewards-colors';
import { rewards, type Reward } from '@/constants/rewards-data';

const API_URL = 'http://localhost:8000';

type RedeemedReward = {
  id: string;
  reward_id: string;
  name: string;
  points_spent: number;
  redeemed_at: string;
  status: string;
};

export default function RewardsScreen() {
  const router = useRouter();
  const { items, dispatch } = useCart();

  const [points, setPoints] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [redeeming, setRedeeming] = useState(false);

  const [redeemedRewards, setRedeemedRewards] =
    useState<RedeemedReward[]>([]);

  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');

  const redeemLock = useRef(false);
  const requestVersion = useRef(0);

  const loadRewards = useCallback(async () => {
    const version = ++requestVersion.current;

    setLoading(true);
    setHistoryLoading(true);
    setError('');
    setHistoryError('');

    await Promise.all([
      (async () => {
        try {
          const response = await fetch(
            `${API_URL}/api/auth/rewards/`,
            { credentials: 'include' }
          );

          if (!response.ok) {
            throw new Error('Unable to load rewards balance.');
          }

          const data = await response.json();

          if (version === requestVersion.current) {
            setPoints(data.points);
          }
        } catch {
          if (version === requestVersion.current) {
            setPoints(null);
            setError('Unable to load rewards balance.');
          }
        } finally {
          if (version === requestVersion.current) {
            setLoading(false);
          }
        }
      })(),

      (async () => {
        try {
          const response = await fetch(
            `${API_URL}/api/auth/rewards/history/`,
            { credentials: 'include' }
          );

          if (!response.ok) {
            throw new Error('Unable to load reward history.');
          }

          const data = await response.json();

          if (!Array.isArray(data.redeemed_rewards)) {
            throw new Error('Invalid reward history.');
          }

          if (version === requestVersion.current) {
            setRedeemedRewards(data.redeemed_rewards);
          }
        } catch {
          if (version === requestVersion.current) {
            setRedeemedRewards([]);
            setHistoryError('Unable to load reward history.');
          }
        } finally {
          if (version === requestVersion.current) {
            setHistoryLoading(false);
          }
        }
      })(),
    ]);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadRewards();

      return () => {
        requestVersion.current += 1;
      };
    }, [loadRewards])
  );

  const updatedRewards = rewards.map((reward) => ({
    ...reward,
    availability:
      points === null
        ? 'Unavailable'
        : points >= reward.pointsCost
          ? 'Available'
          : 'Locked',
    canRedeem:
      !loading &&
      !redeeming &&
      points !== null &&
      points >= reward.pointsCost,
  }));

  const nextReward = [...updatedRewards]
    .sort((a, b) => a.pointsCost - b.pointsCost)
    .find((reward) => reward.pointsCost > (points ?? 0));

  async function confirmRedemption(reward: Reward) {
    if (redeemLock.current) return;

    redeemLock.current = true;
    setRedeeming(true);
    setError('');
    setSuccess('');

    try {
      const csrfResponse = await fetch(
        `${API_URL}/api/auth/csrf/`,
        { credentials: 'include' }
      );

      if (!csrfResponse.ok) {
        throw new Error('Unable to obtain security token.');
      }

      const { csrfToken } = await csrfResponse.json();

      const response = await fetch(
        `${API_URL}/api/auth/rewards/redeem/`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': csrfToken,
          },
          body: JSON.stringify({
            reward_id: reward.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
          data.detail ||
          'Unable to redeem reward.'
        );
      }

      setPoints(data.points);

      setSuccess(
        `Reward redeemed successfully! ${data.reward} — ${data.points_spent} points spent.`
      );

      await loadRewards();

    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to redeem reward.';

      await loadRewards();
      setError(message);

    } finally {
      redeemLock.current = false;
      setRedeeming(false);
    }
  }

  function addRewardToCart(reward: RedeemedReward) {
    if (reward.status !== 'pending') return;
    if (items.some((item) => item.redemptionId === reward.id)) return;

    const catalogReward = rewards.find((item) => item.id === reward.reward_id);

    dispatch({
      type: 'ADD',
      payload: {
        lineId: `reward-${reward.id}`,
        id: reward.reward_id,
        name: reward.name,
        image: catalogReward?.image ?? '',
        unitPrice: 0,
        quantity: 1,
        customizations: [],
        isReward: true,
        redemptionId: reward.id,
      },
    });
  }

  function redeem(reward: Reward) {
    if (!reward.canRedeem || redeemLock.current) return;

    const message =
      `Redeem ${reward.name} for ${reward.pointsCost} points?`;

    if (Platform.OS === 'web') {
      if (window.confirm(message)) {
        void confirmRedemption(reward);
      }
    } else {
      Alert.alert(
        'Confirm redemption',
        message,
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Redeem',
            onPress: () => {
              void confirmRedemption(reward);
            },
          },
        ]
      );
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={() =>
            router.canGoBack()
              ? router.back()
              : router.replace('/')
          }
        >
          <Text style={s.back}>‹ Back to home</Text>
        </Pressable>

        <Text style={s.title}>Rewards</Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={C.brand}
          />
        ) : points !== null ? (
          <PointsBalanceCard
            points={points}
            nextRewardName={
              nextReward?.name ?? 'All rewards unlocked!'
            }
            nextRewardCost={
              nextReward?.pointsCost ?? Math.max(points, 1)
            }
          />
        ) : null}

        {success ? (
          <View style={s.successBox}>
            <Text style={s.successText}>
              {success}
            </Text>
          </View>
        ) : null}

        {error ? (
          <Text style={s.error}>{error}</Text>
        ) : null}

        {redeeming ? (
          <View style={s.processing}>
            <ActivityIndicator color={C.brand} />
            <Text style={s.support}>
              Redeeming your reward...
            </Text>
          </View>
        ) : null}

        <View style={s.section}>
          <View style={s.heading}>
            <Text style={s.sectionTitle}>
              My Redeemed Rewards
            </Text>

            <Text style={s.support}>
              View your claimed rewards and their status.
            </Text>
          </View>

          {historyLoading ? (
            <ActivityIndicator color={C.brand} />
          ) : historyError ? (
            <Text style={s.error}>{historyError}</Text>
          ) : redeemedRewards.length === 0 ? (
            <View style={s.emptyBox}>
              <Text style={s.support}>
                No rewards redeemed yet.
              </Text>
            </View>
          ) : (
            [...redeemedRewards]
              .sort(
                (a, b) =>
                  new Date(b.redeemed_at).getTime() -
                  new Date(a.redeemed_at).getTime()
              )
              .map((reward) => (
                <View
                  key={reward.id}
                  style={s.historyCard}
                >
                  <View style={s.historyHeader}>
                    <Text style={s.rewardName}>
                      {reward.name}
                    </Text>

                    <View style={s.statusBox}>
                      <Text style={s.statusText}>
                        {reward.status === 'pending'
                          ? 'Pending'
                          : reward.status === 'fulfilled'
                            ? 'Fulfilled'
                            : reward.status}
                      </Text>
                    </View>
                  </View>

                  <Text style={s.support}>
                    {reward.points_spent} points spent
                  </Text>

                  <Text style={s.support}>
                    Redeemed on:{' '}
                    {new Date(
                      reward.redeemed_at
                    ).toLocaleDateString()}
                  </Text>

                  <Text
                    style={s.reference}
                    selectable
                  >
                    Reference: {reward.id}
                  </Text>

                  {reward.status === 'pending' ? (
                    <Pressable
                      disabled={items.some((item) => item.redemptionId === reward.id)}
                      onPress={() => addRewardToCart(reward)}
                      style={[
                        s.addRewardButton,
                        items.some((item) => item.redemptionId === reward.id) &&
                          s.addRewardDisabled,
                      ]}
                    >
                      <Text style={s.addRewardText}>
                        {items.some((item) => item.redemptionId === reward.id)
                          ? 'Added to Cart'
                          : 'Add to Cart — FREE'}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              ))
          )}
        </View>

        <View style={s.section}>
          <View style={s.heading}>
            <Text style={s.sectionTitle}>
              Redeem rewards
            </Text>

            <Text style={s.support}>
              Earn 10 points for every $1 spent before tax.
            </Text>
          </View>

          {updatedRewards.map((reward) => (
            <RewardCard
              key={reward.id}
              reward={reward}
              onRedeem={redeem}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 24,
    gap: 24,
    paddingBottom: 120,
  },
  back: {
    color: C.brand,
    fontSize: 15,
    fontWeight: '600',
  },
  title: {
    color: C.title,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
  },
  section: {
    gap: 12,
  },
  heading: {
    gap: 4,
  },
  sectionTitle: {
    color: C.title,
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '700',
  },
  support: {
    color: C.muted,
    fontSize: 13,
    lineHeight: 16,
  },
  error: {
    color: '#DC2626',
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
  },
  successBox: {
    backgroundColor: '#E6F4EA',
    padding: 16,
    borderRadius: 12,
  },
  successText: {
    color: '#166534',
    fontSize: 15,
    fontWeight: '700',
  },
  processing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  emptyBox: {
    backgroundColor: '#F3F8F3',
    padding: 16,
    borderRadius: 12,
  },
  historyCard: {
    backgroundColor: '#F3F8F3',
    borderWidth: 1,
    borderColor: '#D5E7D5',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  rewardName: {
    color: C.title,
    fontSize: 18,
    fontWeight: '700',
  },
  statusBox: {
    backgroundColor: '#E0EDE0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    color: '#166534',
    fontSize: 12,
    fontWeight: '700',
  },
  addRewardButton: {
    backgroundColor: C.brand,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  addRewardDisabled: {
    backgroundColor: '#64748B',
  },
  addRewardText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  reference: {
    color: C.muted,
    fontSize: 11,
  },
});