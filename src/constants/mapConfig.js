export const MAP_DELTA = 0.02;

export const CLEAN_MAP_STYLE = [
  { featureType: 'poi', elementType: 'all', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', elementType: 'all', stylers: [{ visibility: 'off' }] },
];

export const LIST_PANEL_LAYOUT = {
  topInset: 8,
  maxHeight: 620,
  maxScreenHeightRatio: 0.68,
  handleWidth: 32,
  handleHeight: 4,
  handleRadius: 2,
  cardHeaderHeight: 68,
  cardHeaderContentHeight: 48,
  cardIconSize: 42,
  changeIconButtonSize: 40,
  placeRowHeight: 42,
  placeActionSize: 36,
  cardCountTopGap: 3,
};

export const PANEL_DRAG_LAYOUT = {
  startThreshold: 8,
  dismissHeightRatio: 0.2,
  minimumDismissDistance: 30,
  minimumDismissVelocity: 0.8,
};

export const PANEL_ANIMATION = {
  closeDuration: 240,
  tabSwitchDuration: 150,
};

export const MAP_FILTER_ALL = 'all';
export const PANEL_SPRING_CONFIG = {
  damping: 26,
  stiffness: 220,
  mass: 0.9,
  useNativeDriver: true,
};

export const BOTTOM_BAR_MIN_HEIGHT = 72;
export const LOCATION_NOTICE_INSET = 12;
export const MAP_FILTER_BAR_HEIGHT = 74;

export const TAB_BAR_LAYOUT = {
  buttonWidth: 132,
  buttonHeight: 56,
  iconWidth: 64,
  iconHeight: 32,
};

export const MAP_MARKER_LAYOUT = {
  horizontalPadding: 10,
  verticalPadding: 6,
  iconGap: 4,
  maxTitleWidth: 100,
  shadowOpacity: 0.2,
  shadowRadius: 4,
  elevation: 6,
};
