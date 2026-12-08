import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AuthHeader } from '@/components/ui/AuthHeader';
import { CustomTextField } from '@/components/ui/CustomTextField';
import { FormScreen } from '@/components/ui/FormScreen';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { authService } from '@/services/authService';
import { Validators, firstError } from '@/utils/validators';

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ token?: string; email?: string }>();
  const token = Array.isArray(params.token) ? params.token[0] : params.token;
  const [email, setEmail] = useState(Array.isArray(params.email) ? params.email[0] : params.email ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirm?: string }>({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next = {
      email: Validators.email(email),
      password: Validators.newPassword(password),
      confirm: Validators.confirmPassword(confirm, password),
    };
    setErrors(next);
    if (firstError(next.email, next.password, next.confirm)) return;
    if (!token) return setServerError('This reset link is missing its token. Please request a new one.');

    setLoading(true);
    setServerError('');
    setSuccess('');
    const res = await authService.reset(token, { email: email.trim(), password, confirmPassword: confirm });
    setLoading(false);
    if (!res.success) return setServerError(res.message);

    setSuccess(res.message ?? 'Your password has been reset!');
    setTimeout(() => router.replace('/(auth)/login'), 1200);
  };

  return (
    <FormScreen>
      <AuthHeader title="Reset Password" subtitle="Enter a new password for your account. We'll ask for it whenever you log in." />
      <StatusBanner kind="success" message={success} />
      <StatusBanner kind="error" message={serverError} />
      <View style={{ gap: 16 }}>
        <CustomTextField label="E-Mail Address" icon="mail-outline" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} editable={!loading} />
        <CustomTextField label="New Password" icon="lock-closed-outline" secure value={password} onChangeText={setPassword} error={errors.password} autoCapitalize="none" editable={!loading} />
        <CustomTextField label="Confirm Password" icon="shield-checkmark-outline" secure value={confirm} onChangeText={setConfirm} error={errors.confirm} autoCapitalize="none" editable={!loading} />
        <AppButton label={loading ? 'Saving...' : 'Reset Password'} icon="key-outline" onPress={submit} loading={loading} />
        <AppButton label="Back To Login" variant="outline" onPress={() => router.replace('/(auth)/login')} disabled={loading} />
      </View>
    </FormScreen>
  );
}
