import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  sidebarCollapsed: false,
  activeTheme: 'light',
  notificationsUnreadCount: 0,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed: (state, action) => {
      state.sidebarCollapsed = action.payload;
    },
    setUnreadNotificationsCount: (state, action) => {
      state.notificationsUnreadCount = action.payload;
    },
  },
});

export const { toggleSidebar, setSidebarCollapsed, setUnreadNotificationsCount } = uiSlice.actions;
export default uiSlice.reducer;

