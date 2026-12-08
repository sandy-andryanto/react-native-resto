import { router } from 'expo-router';
import React, { useState } from 'react';
import { AppButton } from '@/components/ui/AppButton';
import { AuthHeader } from '@/components/ui/AuthHeader';
import { CustomTextField } from '@/components/ui/CustomTextField';
import { FormScreen } from '@/components/ui/FormScreen';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { useAuth } from '@/context/AuthContext';
import { authService } from '@/services/authService';
import { Validators } from '@/utils/validators';
import { View } from 'react-native';

export default function LoginScreen() {
  const { setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next = { email: Validators.email(email), password: Validators.loginPassword(password) };
    setErrors(next);
    if (next.email || next.password) return;

    setLoading(true);
    setServerError('');
    const res = await authService.login(email.trim(), password);
    setLoading(false);

    if (!res.success) return setServerError(res.message);
    setUser(res.data);
    router.replace('/(app)/(tabs)');
  };

  return (
    <FormScreen>
      <AuthHeader title="Login to your account" subtitle="Please sign in with your e-mail address and correct password." />
      <StatusBanner kind="error" message={serverError} />
      <View style={{ gap: 16 }}>
        <CustomTextField
          label="E-Mail Address"
          icon="mail-outline"
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            if (errors.email) setErrors((e) => ({ ...e, email: Validators.email(v) }));
          }}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
        <CustomTextField
          label="Password"
          icon="lock-closed-outline"
          secure
          value={password}
          onChangeText={(v) => {
            setPassword(v);
            if (errors.password) setErrors((e) => ({ ...e, password: Validators.loginPassword(v) }));
          }}
          error={errors.password}
          autoCapitalize="none"
          editable={!loading}
          onSubmitEditing={submit}
          returnKeyType="go"
        />
        <AppButton label={loading ? 'Signing...' : 'Sign In Now'} icon="log-in-outline" onPress={submit} loading={loading} />
        <AppButton label="Forgot Password ?" variant="warning" onPress={() => router.push('/(auth)/forgot-password')} disabled={loading} />
      </View>
    </FormScreen>
  );
}
