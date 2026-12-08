import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { Card } from '@/components/ui/Card';
import { ChoiceChips } from '@/components/ui/ChoiceChips';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { CustomTextField } from '@/components/ui/CustomTextField';
import { Rating } from '@/components/ui/Rating';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { MENU_CATEGORIES, ORDER_TYPES } from '@/constants';
import { useToast } from '@/context/ToastContext';
import { orderService } from '@/services/orderService';
import { Colors } from '@/theme/colors';
import { MenuItem } from '@/types/menu';
import { OrderType } from '@/types/order';
import {
  CartLine, addToCart, cartPieces, cartTotal, changeQty, removeFromCart, toPayloadCart,
} from '@/utils/cart';
import { money } from '@/utils/format';
import { Validators } from '@/utils/validators';
import { MenuThumb } from './MenuThumb';

export interface EditorInitial {
  orderNumber: string;
  customerName: string;
  orderType: OrderType;
  /** Pre-selected table (create: first free table; checkout: the order's table). */
  tableNumber: string;
  cart: CartLine[];
}

interface Props {
  /** create = new order (Dine In is saved open, Take Away is paid right away); checkout = pay an open order. */
  mode: 'create' | 'checkout';
  menus: MenuItem[];
  /** Tables that can be picked (create mode only). */
  tables: string[];
  initial: EditorInitial;
  onSaved: () => void;
}

type Tab = 'menu' | 'cart' | 'checkout';
const ALL = 'All Category';

export function OrderEditor({ mode, menus, tables, initial, onSaved }: Props) {
  const toast = useToast();
  const isCheckout = mode === 'checkout';

  const [tab, setTab] = useState<Tab>(isCheckout ? 'cart' : 'menu');
  const [cart, setCart] = useState<CartLine[]>(initial.cart);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>(ALL);
  const [customerName, setCustomerName] = useState(initial.customerName);
  const [orderType, setOrderType] = useState<OrderType>(initial.orderType);
  const [table, setTable] = useState(initial.tableNumber);
  const [errors, setErrors] = useState<{ customer?: string; table?: string; cart?: string }>({});
  const [serverError, setServerError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const maxRating = useMemo(() => Math.max(0, ...menus.map((m) => m.rating)), [menus]);
  const total = cartTotal(cart);
  const pieces = cartPieces(cart);
  const payNow = isCheckout || orderType === 'Take Away';

  // Search and category now combine (the old filters overwrote each other).
  const visibleMenus = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menus.filter(
      (m) =>
        (category === ALL || m.category.toLowerCase() === category.toLowerCase()) &&
        (!q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)),
    );
  }, [menus, search, category]);

  const qtyInCart = (name: string) => cart.find((l) => l.name === name)?.qty ?? 0;

  const validate = () => {
    const next = {
      cart: cart.length === 0 ? 'Your cart is empty. Add at least one menu item.' : undefined,
      customer: Validators.customerName(customerName),
      table: orderType === 'Dine In' && !table ? 'Please select a table.' : undefined,
    };
    setErrors(next);
    return !next.cart && !next.customer && !next.table;
  };

  const openConfirm = () => {
    setServerError('');
    if (validate()) setConfirm(true);
    else setConfirm(false);
  };

  const submit = async () => {
    setSubmitting(true);
    setServerError('');
    const res = await orderService.save({
      order_number: initial.orderNumber,
      customer_name: customerName.trim(),
      order_type: orderType,
      table_number: orderType === 'Dine In' ? table : '',
      status: payNow ? 1 : 0,
      total_paid: total,
      checkout: payNow,
      cart: toPayloadCart(cart),
    });
    setSubmitting(false);
    setConfirm(false);

    if (!res.success) {
      setServerError(res.message);
      setTab('checkout');
      toast.error(res.message);
      return;
    }
    toast.success(res.message ?? (payNow ? 'Your order has been completed.' : 'Your order has been saved as draft.'));
    onSaved();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.tabs}>
        {(
          [
            ['menu', 'Menu', 'restaurant-outline'],
            ['cart', `Cart (${pieces})`, 'cart-outline'],
            ['checkout', 'Order', 'receipt-outline'],
          ] as const
        ).map(([key, label, icon]) => (
          <TouchableOpacity
            key={key}
            style={[styles.tab, tab === key && styles.tabActive]}
            onPress={() => setTab(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === key }}
          >
            <Ionicons name={icon} size={16} color={tab === key ? '#fff' : Colors.textSecondary} />
            <Text style={[styles.tabText, tab === key && { color: '#fff' }]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {tab === 'menu' && (
          <>
            <CustomTextField label="Search Menu" icon="search-outline" value={search} onChangeText={setSearch} placeholder="Please enter your keyword" />
            <View style={{ height: 12 }} />
            <ChoiceChips options={[ALL, ...MENU_CATEGORIES]} value={category} onChange={setCategory} />
            <View style={{ height: 12 }} />
            {visibleMenus.length === 0 ? (
              <Card><Text style={styles.empty}>No menu items found.</Text></Card>
            ) : (
              visibleMenus.map((m) => {
                const inCart = qtyInCart(m.name);
                return (
                  <TouchableOpacity key={m.id} activeOpacity={0.8} onPress={() => setCart((c) => addToCart(c, m))}>
                    <Card>
                      <View style={styles.line}>
                        <MenuThumb uri={m.image} />
                        <View style={styles.info}>
                          <Text style={styles.name}>{m.name}</Text>
                          <Text style={[styles.price, { color: Colors.success }]}>{money(m.price)}</Text>
                          <Rating rating={m.rating} maxRating={maxRating} />
                        </View>
                        {inCart > 0 ? (
                          <View style={styles.badge}><Text style={styles.badgeText}>{inCart}</Text></View>
                        ) : (
                          <Ionicons name="add-circle-outline" size={26} color={Colors.primary} />
                        )}
                      </View>
                    </Card>
                  </TouchableOpacity>
                );
              })
            )}
          </>
        )}

        {tab === 'cart' && (
          <>
            {cart.length === 0 ? (
              <Card><Text style={styles.empty}>Your cart is empty. Tap menu items to add them.</Text></Card>
            ) : (
              cart.map((l) => (
                <Card key={l.name}>
                  <View style={styles.line}>
                    <MenuThumb uri={l.image} />
                    <View style={styles.info}>
                      <Text style={styles.name}>{l.name}</Text>
                      <Text style={[styles.price, { color: Colors.primary }]}>{`${money(l.price)} x ${l.qty}`}</Text>
                      <Text style={[styles.price, { color: Colors.error }]}>{money(l.total)}</Text>
                    </View>
                  </View>
                  <View style={styles.qtyRow}>
                    <AppButton label="Reduce" icon="remove-circle-outline" variant="warning" small style={{ flex: 1 }} onPress={() => setCart((c) => changeQty(c, l.name, -1))} />
                    <AppButton label="Add" icon="add-circle-outline" variant="success" small style={{ flex: 1 }} onPress={() => setCart((c) => changeQty(c, l.name, 1))} />
                    <AppButton label="Remove" icon="trash-outline" variant="danger" small style={{ flex: 1 }} onPress={() => setCart((c) => removeFromCart(c, l.name))} />
                  </View>
                </Card>
              ))
            )}
            <Card>
              <View style={styles.totalRow}>
                <Text style={styles.totalText}>Total Paid</Text>
                <Text style={styles.totalText}>{money(total)}</Text>
              </View>
            </Card>
          </>
        )}

        {tab === 'checkout' && (
          <View style={{ gap: 14 }}>
            <StatusBanner kind="error" message={serverError || errors.cart} />
            <CustomTextField label="Order Number" icon="barcode-outline" value={initial.orderNumber} editable={false} />
            <CustomTextField
              label="Customer Name"
              icon="person-outline"
              value={customerName}
              onChangeText={(v) => {
                setCustomerName(v);
                if (errors.customer) setErrors((e) => ({ ...e, customer: Validators.customerName(v) }));
              }}
              error={errors.customer}
              editable={!submitting}
            />
            {isCheckout ? (
              <>
                <CustomTextField label="Order Type" icon="restaurant-outline" value={orderType} editable={false} />
                {orderType === 'Dine In' && <CustomTextField label="Table" icon="grid-outline" value={table} editable={false} />}
              </>
            ) : (
              <>
                <ChoiceChips label="Order Type" options={ORDER_TYPES} value={orderType} onChange={(v) => { setOrderType(v); setErrors((e) => ({ ...e, table: undefined })); }} disabled={submitting} />
                {orderType === 'Dine In' &&
                  (tables.length === 0 ? (
                    <Text style={styles.empty}>No tables are available right now.</Text>
                  ) : (
                    <ChoiceChips label="Table" options={tables} value={table} onChange={(v) => { setTable(v); setErrors((e) => ({ ...e, table: undefined })); }} error={errors.table} disabled={submitting} />
                  ))}
              </>
            )}
            <CustomTextField label="Total Paid" icon="cash-outline" value={money(total)} editable={false} />
            <AppButton label={payNow ? 'Checkout Order' : 'Save Order'} icon={payNow ? 'card-outline' : 'save-outline'} variant={payNow ? 'success' : 'primary'} onPress={openConfirm} />
          </View>
        )}
      </ScrollView>

      <ConfirmModal
        visible={confirm}
        title={payNow ? 'Checkout this order?' : 'Save this order?'}
        message={
          payNow
            ? `The order will be completed and ${money(total)} recorded as paid.`
            : `The order stays open and ${table || 'the table'} will be reserved until it is checked out.`
        }
        confirmLabel={payNow ? 'Yes, Checkout' : 'Yes, Save'}
        loading={submitting}
        onConfirm={submit}
        onCancel={() => setConfirm(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 8, padding: 12, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tab: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 10, backgroundColor: '#EEF1F8' },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: 12.5, fontWeight: '700', color: Colors.textSecondary },
  content: { padding: 14, paddingBottom: 40 },
  line: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  info: { flex: 1, gap: 4 },
  name: { fontWeight: '700', color: Colors.textPrimary },
  price: { fontWeight: '700', fontSize: 12.5 },
  qtyRow: { flexDirection: 'row', gap: 6, marginTop: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalText: { fontWeight: '700', color: Colors.success, fontSize: 15 },
  empty: { textAlign: 'center', fontWeight: '600', fontSize: 12.5, color: Colors.textSecondary },
  badge: { minWidth: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  badgeText: { color: '#fff', fontWeight: '800', fontSize: 13 },
});
