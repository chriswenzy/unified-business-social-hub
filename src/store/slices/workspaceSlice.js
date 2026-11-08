import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentWorkspace: null,
  workspaces: [],
  userRole: null,
  isLoading: false,
};

export const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    setCurrentWorkspace: (state, action) => {
      state.currentWorkspace = action.payload;
    },
    setWorkspaces: (state, action) => {
      state.workspaces = action.payload;
      if (!state.currentWorkspace && action.payload?.length > 0) {
        state.currentWorkspace = action.payload[0];
      }
    },
    setUserRole: (state, action) => {
      state.userRole = action.payload;
    },
    setWorkspaceLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const { setCurrentWorkspace, setWorkspaces, setUserRole, setWorkspaceLoading } =
  workspaceSlice.actions;
export default workspaceSlice.reducer;

