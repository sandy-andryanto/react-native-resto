import React, { useState } from 'react';
import { View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AuthHeader } from '@/components/ui/AuthHeader';
import { CustomTextField } from '@/components/ui/CustomTextField';
import { FormScreen } from '@/components/ui/FormScreen';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { profileService } from '@/services/profileService';
import { Validators, firstError } from '@/utils/validators';

export default function ChangePasswordScreen() {
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ current?: string; password?: string; confirm?: string }>({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next = {
      current: Validators.required(current, 'Current password'),
      password: Validators.newPassword(password),
      confirm: Validators.confirmPassword(confirm, password),
    };
    setErrors(next);
    if (firstError(next.current, next.password, next.confirm)) return;

    setLoading(true);
    setServerError('');
    setSuccess('');
    const res = await profileService.changePassword({ currentPassword: current, password, confirmPassword: confirm });
    setLoading(false);
    if (!res.success) return setServerError(res.message);

    setSuccess(res.message ?? 'Your current password has been changed!!');
    setCurrent('');
    setPassword('');
    setConfirm('');
  };

  return (
    <FormScreen>
      <AuthHeader title="Change Current Password" subtitle="Enter a new password to replace the password on your account." />
      <StatusBanner kind="success" message={success} />
      <StatusBanner kind="error" message={serverError} />
      <View style={{ gap: 16 }}>
        <CustomTextField label="Current Password" icon="lock-closed-outline" secure value={current} onChangeText={setCurrent} error={errors.current} autoCapitalize="none" editable={!loading} />
        <CustomTextField label="New Password" icon="key-outline" secure value={password} onChangeText={setPassword} error={errors.password} autoCapitalize="none" editable={!loading} />
        <CustomTextField label="Confirm Password" icon="shield-checkmark-outline" secure value={confirm} onChangeText={setConfirm} error={errors.confirm} autoCapitalize="none" editable={!loading} />
        <AppButton label={loading ? 'Saving...' : 'Change Password'} icon="checkmark-circle-outline" onPress={submit} loading={loading} />
      </View>
    </FormScreen>
  );
}
