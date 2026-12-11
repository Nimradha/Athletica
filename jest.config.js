module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|@reduxjs/toolkit|immer|react-redux|react-native-vector-icons|react-native-safe-area-context|react-native-screens)/)',
  ],
};
