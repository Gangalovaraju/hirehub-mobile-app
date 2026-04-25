import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../api';
import { AuthState, User } from '../types';

// ── Async Thunks ──────────────────────────────────────────────
export const loginThunk = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const { data } = await authAPI.login(credentials);
      await AsyncStorage.setItem('hh_token', data.token);
      await AsyncStorage.setItem('hh_user', JSON.stringify(data));
      return data as User;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || 'Login failed');
    }
  },
);

export const registerThunk = createAsyncThunk(
  'auth/register',
  async (payload: any, { rejectWithValue }) => {
    try {
      const { data } = await authAPI.register(payload);
      await AsyncStorage.setItem('hh_token', data.token);
      await AsyncStorage.setItem('hh_user', JSON.stringify(data));
      return data as User;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || 'Registration failed');
    }
  },
);

export const updateProfileThunk = createAsyncThunk(
  'auth/updateProfile',
  async (payload: any, { rejectWithValue }) => {
    try {
      const { data } = await authAPI.updateProfile(payload);
      await AsyncStorage.setItem('hh_token', data.token);
      await AsyncStorage.setItem('hh_user', JSON.stringify(data));
      return data as User;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || 'Update failed');
    }
  },
);

export const hydrateAuthThunk = createAsyncThunk(
  'auth/hydrate',
  async () => {
    const saved = await AsyncStorage.getItem('hh_user');
    const token = await AsyncStorage.getItem('hh_token');
    if (saved && token) {
      const user = JSON.parse(saved) as User;
      return { user, token };
    }
    return null;
  },
);

// ── Slice ─────────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    loading: false,
    error: null,
  } as AuthState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      AsyncStorage.multiRemove(['hh_token', 'hh_user']);
    },
    clearError(state) {
      state.error = null;
    },
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    const pending   = (s: AuthState) => { s.loading = true;  s.error = null; };
    const fulfilled = (s: AuthState, a: PayloadAction<User>) => {
      s.loading = false; s.user = a.payload; s.token = a.payload.token;
    };
    const rejected  = (s: AuthState, a: any) => { s.loading = false; s.error = a.payload; };

    builder
      .addCase(loginThunk.pending,           pending)
      .addCase(loginThunk.fulfilled,         fulfilled)
      .addCase(loginThunk.rejected,          rejected)
      .addCase(registerThunk.pending,        pending)
      .addCase(registerThunk.fulfilled,      fulfilled)
      .addCase(registerThunk.rejected,       rejected)
      .addCase(updateProfileThunk.pending,   pending)
      .addCase(updateProfileThunk.fulfilled, fulfilled)
      .addCase(updateProfileThunk.rejected,  rejected)
      .addCase(hydrateAuthThunk.fulfilled, (s, a) => {
        if (a.payload) {
          s.user  = a.payload.user;
          s.token = a.payload.token;
        }
      });
  },
});

export const { logout, clearError, setUser } = authSlice.actions;
export default authSlice.reducer;
