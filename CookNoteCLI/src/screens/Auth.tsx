import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStack } from '@/navigation/types';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '@/store/useAuthStore';
import AppLayout from '@/components/templates/AppLayout';
import { Text, Button, Input, Picture } from '@/components/atoms';
import { emailValid } from '@/utils/validators';
export default function Auth({
  navigation,
  route,
}: NativeStackScreenProps<RootStack, 'Login' | 'Register'>) {
  const register = route.name === 'Register';
  const [name, setName] = useState(''),
    [email, setEmail] = useState(''),
    [pass, setPass] = useState(''),
    [confirm, setConfirm] = useState(''),
    [visible, setVisible] = useState(false),
    [submit, setSubmit] = useState(false);
  const { status, error, authenticate, reset } = useAuthStore(
    useShallow(state => ({
      status: state.status,
      error: state.error,
      authenticate: state.authenticate,
      reset: state.reset,
    })),
  );
  const errors = {
    name: register && !name.trim() ? 'Enter your name.' : '',
    email: !emailValid(email) ? 'Enter a valid email.' : '',
    pass: pass.length < 8 ? 'Use at least 8 characters.' : '',
    confirm: register && pass !== confirm ? 'Passwords do not match.' : '',
  };
  const busy = status === 'loading';
  function save() {
    setSubmit(true);
    if (!Object.values(errors).some(Boolean))
      authenticate(email, pass, register ? name : undefined);
  }
  return (
    <AppLayout auth>
      {!register && <Picture image="gpz67p1560458984.jpg" height={185} />}
      <Text kind="label">CookNote / Your pocket cookbook</Text>
      <Text kind="title">
        {register ? 'Create an account' : 'Welcome back'}
      </Text>
      <Text kind="muted">Your recipes and account stay on this phone.</Text>
      {register && (
        <Input
          label="Name"
          value={name}
          onChangeText={setName}
          error={submit ? errors.name : ''}
        />
      )}
      <Input
        label="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        value={email}
        onChangeText={setEmail}
        error={submit ? errors.email : ''}
      />
      <Input
        label="Password"
        secureTextEntry={!visible}
        value={pass}
        onChangeText={setPass}
        error={submit ? errors.pass : ''}
      />
      {register && (
        <Input
          label="Confirm password"
          secureTextEntry={!visible}
          value={confirm}
          onChangeText={setConfirm}
          error={submit ? errors.confirm : ''}
        />
      )}
      <Button
        soft
        title={visible ? 'Hide password' : 'Show password'}
        icon={visible ? 'eye-off-outline' : 'eye-outline'}
        onPress={() => setVisible(!visible)}
      />
      {!!error && <Text kind="error">{error}</Text>}
      <Button
        disabled={busy}
        title={busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
        onPress={save}
      />
      <Button
        disabled={busy}
        soft
        title={
          register ? 'Already registered? Sign in' : 'Create a local account'
        }
        onPress={() => {
          reset();
          register
            ? navigation.replace('Login')
            : navigation.replace('Register');
        }}
      />
    </AppLayout>
  );
}
