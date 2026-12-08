import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AuthHeader } from '@/components/ui/AuthHeader';
import { CustomTextField } from '@/components/ui/CustomTextField';
import { FormScreen } from '@/components/ui/FormScreen';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { authService } from '@/services/authService';
import { Validators } from '@/utils/validators';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const err = Validators.email(email);
    setError(err);
    if (err) return;

    setLoading(true);
    setServerError('');
    setSuccess('');
    const res = await authService.forgot(email.trim());
    setLoading(false);
    if (!res.success) return setServerError(res.message);

    setSuccess(res.data.message || 'We have e-mailed your password reset link!');
    // The API returns the reset token directly (no mail server in this demo), so continue to the reset form.
    setTimeout(
      () => router.push({ pathname: '/(auth)/reset-password', params: { token: res.data.token, email: email.trim() } }),
      1200,
    );
  };

  return (
    <FormScreen>
      <AuthHeader title="Forgot Password" subtitle="We'll e-mail you instructions on how to reset your password." />
      <StatusBanner kind="success" message={success} />
      <StatusBanner kind="error" message={serverError} />
      <View style={{ gap: 16 }}>
        <CustomTextField
          label="E-Mail Address"
          icon="mail-outline"
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            if (error) setError(Validators.email(v));
          }}
          error={error}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
        <AppButton label={loading ? 'Sending...' : 'Send Password Reset Link'} icon="paper-plane-outline" onPress={submit} loading={loading} />
        <AppButton label="Back To Login" variant="outline" onPress={() => router.back()} disabled={loading} />
      </View>
    </FormScreen>
  );
}
