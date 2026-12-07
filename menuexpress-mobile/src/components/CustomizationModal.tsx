
import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useCart, formatPrice, type CartItem } from '@/context/CartContext';

const API_URL = 'http://127.0.0.1:8000/api/menu/';

type CustomizationOptions = {
  id: string;
  name: string;
  description: string;
  image: string;
  base_price: number;
  ingredients: string[];
  extra_toppings: Record<string, number>;
  removable_ingredients: string[];
  combo_prices: Record<string, number>;
};

type Props = {
  itemId: string | null;
  editingItem?: CartItem | null;
  visible: boolean;
  onClose: () => void;
};

function formatLabel(value: string) {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function CustomizationModal({
  itemId,
  editingItem,
  visible,
  onClose,
}: Props) {
  const { dispatch } = useCart();

  const [options, setOptions] =
    useState<CustomizationOptions | null>(null);

  const [extras, setExtras] = useState<string[]>([]);
  const [removals, setRemovals] = useState<string[]>([]);
  const [combo, setCombo] = useState('none');
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible || !itemId) return;

    let active = true;

    setOptions(null);
    setExtras([]);
    setRemovals([]);
    setCombo('none');
    setQuantity(1);
    setError('');
    setLoading(true);

    async function loadOptions() {
      try {
        const response = await fetch(
          `${API_URL}${encodeURIComponent(itemId!)}/customize/`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || 'Could not load customization options.'
          );
        }

        if (active) {
          setOptions(data);
          if (editingItem) {
            const labels = editingItem.customizations;
            setExtras(Object.keys(data.extra_toppings).filter(
              (extra) => labels.includes(formatLabel(extra))
            ));
            setRemovals((data.removable_ingredients as string[]).filter(
              (ingredient) => labels.includes(`No ${formatLabel(ingredient)}`)
            ));
            setCombo(Object.keys(data.combo_prices).find(
              (size) => size !== 'none' && labels.includes(`${formatLabel(size)} Combo`)
            ) ?? 'none');
            setQuantity(editingItem.quantity);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to connect to the server.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadOptions();

    return () => {
      active = false;
    };
  }, [visible, itemId, editingItem]);

  function toggleExtra(extra: string) {
    setExtras((current) =>
      current.includes(extra)
        ? current.filter((value) => value !== extra)
        : [...current, extra]
    );
  }

  function toggleRemoval(ingredient: string) {
    setRemovals((current) =>
      current.includes(ingredient)
        ? current.filter((value) => value !== ingredient)
        : [...current, ingredient]
    );
  }

  const extrasPrice = extras.reduce(
    (total, extra) =>
      total + (options?.extra_toppings[extra] ?? 0),
    0
  );

  const comboPrice = options?.combo_prices[combo] ?? 0;

  const unitPrice =
    (options?.base_price ?? 0) + extrasPrice + comboPrice;

  const totalPrice = unitPrice * quantity;

  async function addToCart() {
    if (!options || !itemId || saving) return;

    setSaving(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}${encodeURIComponent(itemId)}/customize/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            extras,
            remove_ingredients: removals,
            combo,
            quantity,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Unable to customize this item.'
        );
      }

      const customizations = [
        ...data.removed_ingredients.map(
          (ingredient: string) =>
            `No ${formatLabel(ingredient)}`
        ),
        ...data.extras.map(
          (extra: string) => formatLabel(extra)
        ),
      ];

      if (data.combo !== 'none') {
        customizations.push(
          `${formatLabel(data.combo)} Combo`
        );
      }

      const hasCustomizations =
        data.extras.length > 0 ||
        data.removed_ingredients.length > 0 ||
        data.combo !== 'none';

      const lineId = hasCustomizations
        ? JSON.stringify([
            String(data.id),
            [...data.extras].sort(),
            [...data.removed_ingredients].sort(),
            data.combo,
            data.unit_price,
          ])
        : String(data.id);

      if (editingItem) {
        dispatch({ type: 'REMOVE', lineId: editingItem.lineId });
      }

      dispatch({
  type: 'ADD',
  payload: {
    lineId,
    id: String(data.id),
    name: data.name,
    image: data.image || options.image,
    unitPrice: data.unit_price,
    quantity: data.quantity,
    customizations,
    extras: data.extras,
    removals: data.removed_ingredients,
    combo: data.combo,
  },
});

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!saving) onClose();
      }}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.heading}>
              {editingItem ? 'Edit Your Order' : 'Customize Your Order'}
            </Text>

            <Pressable
              disabled={saving}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close customization"
            >
              <Text style={styles.closeButton}>✕</Text>
            </Pressable>
          </View>

          {loading && (
            <ActivityIndicator
              size="large"
              color="#1E7745"
              style={{ margin: 30 }}
            />
          )}

          {error !== '' && (
            <Text style={styles.error}>{error}</Text>
          )}

          {!loading && options && (
            <>
              <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.product}>
                  <Image
                    source={{ uri: options.image }}
                    style={styles.image}
                    contentFit="cover"
                  />

                  <View style={styles.productDetails}>
                    <Text style={styles.productName}>
                      {options.name}
                    </Text>

                    <Text style={styles.description}>
                      {options.description}
                    </Text>

                    <Text style={styles.price}>
                      {formatPrice(options.base_price)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.disclaimer}>
                  Customizations do not guarantee an
                  allergen-free meal. Ask a staff member
                  about allergies and cross-contact.
                </Text>

                {options.removable_ingredients.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                      Remove Ingredients
                    </Text>

                    <Text style={styles.sectionDescription}>
                      Select ingredients you don't want.
                    </Text>

                    {options.removable_ingredients.map(
                      (ingredient) => (
                        <Pressable
                          key={ingredient}
                          disabled={saving}
                          accessibilityRole="checkbox"
                          accessibilityState={{
                            checked: removals.includes(ingredient),
                          }}
                          onPress={() =>
                            toggleRemoval(ingredient)
                          }
                          style={[
                            styles.option,
                            removals.includes(ingredient) &&
                              styles.selectedOption,
                          ]}
                        >
                          <Text style={styles.optionText}>
                            {removals.includes(ingredient)
                              ? '☑'
                              : '☐'}{' '}
                            No {formatLabel(ingredient)}
                          </Text>

                          <Text style={styles.free}>Free</Text>
                        </Pressable>
                      )
                    )}
                  </View>
                )}

                {Object.keys(options.extra_toppings).length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                      Extra Toppings
                    </Text>

                    <Text style={styles.sectionDescription}>
                      Make your meal your own.
                    </Text>

                    {Object.entries(options.extra_toppings).map(
                      ([extra, price]) => (
                        <Pressable
                          key={extra}
                          disabled={saving}
                          accessibilityRole="checkbox"
                          accessibilityState={{
                            checked: extras.includes(extra),
                          }}
                          onPress={() => toggleExtra(extra)}
                          style={[
                            styles.option,
                            extras.includes(extra) &&
                              styles.selectedOption,
                          ]}
                        >
                          <Text style={styles.optionText}>
                            {extras.includes(extra)
                              ? '☑'
                              : '☐'}{' '}
                            {formatLabel(extra)}
                          </Text>

                          <Text style={styles.price}>
                            +{formatPrice(price)}
                          </Text>
                        </Pressable>
                      )
                    )}
                  </View>
                )}

                {Object.keys(options.combo_prices).length > 1 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                      Make It a Combo
                    </Text>

                    {Object.entries(options.combo_prices).map(
                      ([size, price]) => (
                        <Pressable
                          key={size}
                          disabled={saving}
                          accessibilityRole="radio"
                          accessibilityState={{
                            checked: combo === size,
                          }}
                          onPress={() => setCombo(size)}
                          style={[
                            styles.option,
                            combo === size &&
                              styles.selectedOption,
                          ]}
                        >
                          <Text style={styles.optionText}>
                            {combo === size ? '●' : '○'}{' '}
                            {size === 'none'
                              ? 'Item Only'
                              : `${formatLabel(size)} Combo`}
                          </Text>

                          <Text style={styles.price}>
                            {price === 0
                              ? 'Free'
                              : `+${formatPrice(price)}`}
                          </Text>
                        </Pressable>
                      )
                    )}
                  </View>
                )}

                <View style={styles.quantityRow}>
                  <Text style={styles.sectionTitle}>
                    Quantity
                  </Text>

                  <View style={styles.quantityControls}>
                    <Pressable
                      disabled={quantity <= 1 || saving}
                      onPress={() =>
                        setQuantity((value) =>
                          Math.max(1, value - 1)
                        )
                      }
                      style={styles.quantityButton}
                      accessibilityLabel="Decrease quantity"
                    >
                      <Text style={styles.quantityButtonText}>
                        −
                      </Text>
                    </Pressable>

                    <Text style={styles.quantityText}>
                      {quantity}
                    </Text>

                    <Pressable
                      disabled={quantity >= 99 || saving}
                      onPress={() =>
                        setQuantity((value) =>
                          Math.min(99, value + 1)
                        )
                      }
                      style={styles.quantityButton}
                      accessibilityLabel="Increase quantity"
                    >
                      <Text style={styles.quantityButtonText}>
                        +
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </ScrollView>

              <View style={styles.footer}>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>
                    Total (before tax)
                  </Text>

                  <Text style={styles.totalPrice}>
                    {formatPrice(totalPrice)}
                  </Text>
                </View>

                <Pressable
                  disabled={saving}
                  onPress={addToCart}
                  style={[
                    styles.addButton,
                    saving && { opacity: 0.6 },
                  ]}
                >
                  <Text style={styles.addButtonText}>
                    {saving ? 'Saving...' : editingItem ? 'Update Cart' : 'Add to Cart'}
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modal: {
    width: '100%',
    maxWidth: 650,
    maxHeight: '92%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F5FAF5',
    borderBottomWidth: 1,
    borderBottomColor: '#E6EEE6',
  },
  heading: {
    fontSize: 21,
    fontWeight: '800',
    color: '#193D2A',
    flex: 1,
  },
  closeButton: {
    fontSize: 23,
    color: '#526157',
    paddingHorizontal: 8,
  },
  content: {
    padding: 20,
  },
  product: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  image: {
    width: 110,
    height: 110,
    borderRadius: 10,
    backgroundColor: '#EDF2ED',
  },
  productDetails: {
    flex: 1,
    gap: 6,
  },
  productName: {
    fontSize: 23,
    fontWeight: '800',
    color: '#17241B',
  },
  description: {
    fontSize: 13,
    color: '#66736A',
    lineHeight: 19,
  },
  price: {
    color: '#1E7745',
    fontSize: 15,
    fontWeight: '700',
  },
  disclaimer: {
    fontSize: 12,
    color: '#66736A',
    lineHeight: 18,
    marginBottom: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#193D2A',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 13,
    color: '#66736A',
    marginBottom: 10,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE5DD',
    borderRadius: 8,
    marginBottom: 8,
    gap: 8,
  },
  selectedOption: {
    backgroundColor: '#EAF4EC',
    borderColor: '#1E7745',
  },
  optionText: {
    fontSize: 15,
    color: '#193D2A',
    fontWeight: '500',
    flex: 1,
  },
  free: {
    color: '#66736A',
    fontSize: 13,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  quantityButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#EAF4EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    fontSize: 24,
    color: '#1E7745',
    fontWeight: '700',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#193D2A',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E6EEE6',
    backgroundColor: '#F5FAF5',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#193D2A',
  },
  totalPrice: {
    fontSize: 25,
    fontWeight: '800',
    color: '#1E7745',
  },
  addButton: {
    backgroundColor: '#1E7745',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  error: {
    color: '#B91C1C',
    padding: 16,
    fontSize: 14,
  },
});
