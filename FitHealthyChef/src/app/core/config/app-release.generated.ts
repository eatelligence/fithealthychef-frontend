export type AppReleaseChannel = 'alpha' | 'beta' | 'release';

export const APP_RELEASE: {
  version: string;
  displayVersion: string;
  channelKey: AppReleaseChannel;
  channelLabel: string;
} = {
  version: '0.0.2-alpha.2',
  displayVersion: 'v0.0.2-alpha.2',
  channelKey: 'alpha',
  channelLabel: 'Alpha'
};
