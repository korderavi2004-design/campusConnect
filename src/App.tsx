/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AdminConsoleScreen } from './screens/AdminConsoleScreen';
import { ChatScreen } from './screens/ChatScreen';
import { ClassmatesScreen } from './screens/ClassmatesScreen';
import { HousingScreen } from './screens/HousingScreen';
import { LandingScreen } from './screens/LandingScreen';
import { MatchesScreen } from './screens/MatchesScreen';
import { OwnerDashboardScreen } from './screens/OwnerDashboardScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SignUpOtpScreen } from './screens/SignUpOtpScreen';
import { VerificationScreen } from './screens/VerificationScreen';

function ScreenRouter() {
  const { screen } = useApp();

  switch (screen) {
    case 'landing':
      return <LandingScreen />;
    case 'signup':
      return <SignUpOtpScreen />;
    case 'matches':
      return <MatchesScreen />;
    case 'housing':
      return <HousingScreen />;
    case 'verification':
      return <VerificationScreen />;
    case 'classmates':
      return <ClassmatesScreen />;
    case 'chat':
      return <ChatScreen />;
    case 'profile':
      return <ProfileScreen />;
    case 'owner':
      return <OwnerDashboardScreen />;
    case 'admin':
      return <AdminConsoleScreen />;
    default:
      return <LandingScreen />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <ScreenRouter />
    </AppProvider>
  );
}
