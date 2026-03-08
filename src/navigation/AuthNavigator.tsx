import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {AuthStackParamList} from '../types';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import OTPVerificationScreen from '../screens/OTPVerificationScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import PasswordResetOTPScreen from '../screens/PasswordResetOTPScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

const AuthNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        // Smooth transitions: fade + slide, 250ms, ease-out
        animation: 'slide_from_right',
        animationDuration: 250,
        // Prevent unnecessary re-mounts
        freezeOnBlur: false,
      }}>
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{title: 'Login'}}
      />
      <Stack.Screen
        name="Signup"
        component={SignupScreen}
        options={{title: 'Sign Up'}}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={{title: 'Forgot Password'}}
      />
      <Stack.Screen
        name="PasswordResetOTP"
        component={PasswordResetOTPScreen}
        options={{title: 'Verify Reset OTP'}}
      />
      <Stack.Screen
        name="ResetPassword"
        component={ResetPasswordScreen}
        options={{title: 'Reset Password'}}
      />
      <Stack.Screen
        name="OTPVerification"
        component={OTPVerificationScreen}
        options={{title: 'Verify OTP'}}
      />
    </Stack.Navigator>
  );
};

export default AuthNavigator;

