/**
 * @format
 */

// Import background message handler FIRST (required by React Native Firebase)
import './src/services/backgroundMessageHandler';

// Set RTL from device language before any UI loads
import './src/i18n';

import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
