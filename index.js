/**
 * @format
 */

import {AppRegistry, LogBox} from 'react-native';
import App from './App';
import {name as appName} from './app.json';

LogBox.ignoreLogs([
  "Passing an object as the argument to 'navigate' is deprecated",
]);

AppRegistry.registerComponent(appName, () => App);
