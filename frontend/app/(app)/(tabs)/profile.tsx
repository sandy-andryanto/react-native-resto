import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { ChoiceChips } from '@/components/ui/ChoiceChips';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { CustomTextField } from '@/components/ui/CustomTextField';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { useAuth } from '@/context/AuthContext';
import { useFocusLoad } from '@/hooks/useFocusLoad';
import { profileService } from '@/services/profileService';
import { Validators } from '@/utils/validators';

const GENDERS = ['Male', 'Female'] as const;
type Gender = (typeof GENDERS)[number];
const toGender = (v: string): Gender | '' => (v.toLowerCase() === 'male' ? 'Male' : v.toLowerCase() === 'female' ? 'Female' : '');

export default function ProfileScreen() {
  const { user, setUser, logout } = useAuth();
  const { data, refreshing, refresh } = useFocusLoad(profileService.getProfile);

  const [name, setName] = useState(user?.name ?? '');
  const [gender, setGender] = useState<Gender | ''>(toGender(user?.gender ?? ''));
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const filled = useRef(false);

  // Fill the form once from the fresh server copy, without clobbering what the user is typing.
  useEffect(() => {
    if (!data || filled.current) return;
    filled.current = true;
    setName(data.name);
    setGender(toGender(data.gender));
    setEmail(data.email);
    setPhone(data.phone);
    setAddress(data.address);
  }, [data]);

  const save = async () => {
    const next = {
      name: Validators.required(name, 'Full name'),
      gender: gender ? undefined : 'Gender is required.',
      email: Validators.email(email),
      phone: Validators.required(phone, 'Phone number'),
      address: Validators.required(address, 'Street address'),
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSaving(true);
    setServerError('');
    setSuccess('');
    const res = await profileService.update({ name: name.trim(), email: email.trim(), phone: phone.trim(), gender, address: address.trim() });
    setSaving(false);
    if (!res.success) return setServerError(res.message);
    setUser(res.data);
    setSuccess(res.message ?? 'Your profile has been changed');
  };

  const doLogout = async () => {
    setConfirmLogout(false);
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { filled.current = false; refresh(); }} />}
    >
      <StatusBanner kind="success" message={success} />
      <StatusBanner kind="error" message={serverError} />
      <View style={{ gap: 16 }}>
        <CustomTextField label="Full Name" icon="person-outline" value={name} onChangeText={setName} error={errors.name} editable={!saving} />
        <ChoiceChips label="Gender" options={GENDERS} value={gender} onChange={setGender} error={errors.gender} disabled={saving} />
        <CustomTextField label="E-Mail Address" icon="mail-outline" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} editable={!saving} />
        <CustomTextField label="Phone Number" icon="call-outline" value={phone} onChangeText={setPhone} error={errors.phone} keyboardType="phone-pad" editable={!saving} />
        <CustomTextField label="Street Address" icon="location-outline" value={address} onChangeText={setAddress} error={errors.address} multiline editable={!saving} />
        <AppButton label={saving ? 'Updating...' : 'Update Profile'} icon="save-outline" onPress={save} loading={saving} />
        <AppButton label="Change Password" icon="key-outline" variant="warning" onPress={() => router.push('/(app)/change-password')} disabled={saving} />
        <AppButton label="Logout" icon="log-out-outline" variant="danger" onPress={() => setConfirmLogout(true)} disabled={saving} />
      </View>
      <View style={{ height: 80 }} />

      <ConfirmModal
        visible={confirmLogout}
        title="Logout"
        message="Are you sure you want to sign out of this account?"
        confirmLabel="Yes, Logout"
        onConfirm={doLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20 },
});
