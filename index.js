/**
 * @format
 */

import {AppRegistry} from 'react-native';
import {SafeApp} from './App';
import {name as appName} from './app.json';

import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';
import 'node-libs-react-native/globals';

global.Buffer = global.Buffer || require('buffer').Buffer;
global.process = global.process || require('process');

AppRegistry.registerComponent(appName, () => SafeApp);
