/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, {useEffect} from 'react';

import {
  MetaMaskProvider,
  SDKConfigProvider,
  useSDK,
  useSDKConfig,
} from '@metamask/sdk-react';

import {
  AppState,
  AppStateStatus,
  Linking,
  LogBox,
  Pressable,
  Text,
  View,
} from 'react-native';
import BackgroundTimer from 'react-native-background-timer';
import {connected} from 'process';
import {ServiceStatusView} from './service-status-view';

LogBox.ignoreLogs([
  'Possible Unhandled Promise Rejection',
  'Message ignored because invalid key exchange status',
  "MetaMask: 'ethereum._metamask' exposes",
  '`new NativeEventEmitter()` was called with a non-null',
]); // Ignore log notification by message

// TODO how to properly make sure we only try to open link when the app is active?
// current problem is that sdk declaration is outside of the react scope so I cannot directly verify the state
// hence usage of a global variable.
let canOpenLink = true;

const WithSDKConfig = ({children}: {children: React.ReactNode}) => {
  const {
    socketServer,
    infuraAPIKey,
    useDeeplink,
    debug,
    checkInstallationImmediately,
  } = useSDKConfig();

  console.log('infuraAPIKey', infuraAPIKey);
  console.log('socketServer', socketServer);
  console.log('checkInstallationImmediately', checkInstallationImmediately);

  return (
    <MetaMaskProvider
      debug={debug}
      sdkOptions={{
        communicationServerUrl: socketServer,
        infuraAPIKey,
        readonlyRPCMap: {
          '0x539': '',
        },
        logging: {
          developerMode: true,
          plaintext: true,
        },
        openDeeplink: (link: string, _target?: string) => {
          console.debug(`App::openDeepLink() ${link}`);
          if (canOpenLink) {
            Linking.openURL(link);
          } else {
            console.debug(
              'useBlockchainProiver::openDeepLink app is not active - skip link',
              link,
            );
          }
        },
        timer: BackgroundTimer,
        useDeeplink,
        checkInstallationImmediately,
        storage: {
          enabled: true,
          // storageManager: new StoraManagerAS(),
        },
        dappMetadata: {
          name: 'devreactnative',
          url: 'https://demornativesdk.metamask.io',
        },
        i18nOptions: {
          enabled: true,
        },
      }}>
      {children}
    </MetaMaskProvider>
  );
};

export const SafeApp = () => {
  const handleAppState = (appState: AppStateStatus) => {
    canOpenLink = appState === 'active';
    console.debug(`AppState change: ${appState} canOpenLink=${canOpenLink}`);
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppState);

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <SDKConfigProvider
      initialSocketServer={'https://metamask-sdk.api.cx.metamask.io/'}
      initialInfuraKey={'3f2e826c0d2848bb9fefd45264071de9'}>
      <WithSDKConfig>
        <Login />
      </WithSDKConfig>
    </SDKConfigProvider>
  );
};

export const Login = () => {
  const {
    sdk,
    provider: ethereum,
    status,
    chainId,
    account,
    balance,
    readOnlyCalls,
    connected,
  } = useSDK();
  console.log('status', status);
  const connect = async () => {
    try {
      const accounts = (await sdk?.connect()) as string[];
      console.log('accounts', accounts);
    } catch (e) {
      console.log('ERROR', e);
    }
  };

  if (!sdk) {
    return <Text>SDK loading</Text>;
  }

  return (
    <View>
      <Pressable onPress={connect}>
        <Text>Login</Text>
      </Pressable>
      <Text>
        {sdk?._getDappMetadata()?.name} (
        {connected ? 'connected' : 'disconnected'})
      </Text>
      <ServiceStatusView serviceStatus={status as any} />
      <Text>
        {chainId && `Connected chain: ${chainId}\n`}
        {account && `Connected account: ${account}\n\n`}
        {account && balance && `Balance: ${balance} ETH`}
      </Text>
    </View>
  );
};
