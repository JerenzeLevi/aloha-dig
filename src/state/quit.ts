import { BackHandler, Platform } from 'react-native';

/** Only Android lets an app close itself. Apple rejects apps that do. */
export const CAN_QUIT = Platform.OS === 'android';

export const quitApp = () => BackHandler.exitApp();
