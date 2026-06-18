import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '@/store/authStore';
import { testUsers } from '../test-utils';

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, isAuthenticated: false });
    localStorage.clear();
  });

  it('TC-AS-01: initial state is unauthenticated with no user', () => {
    const { user, isAuthenticated } = useAuthStore.getState();
    expect(user).toBeNull();
    expect(isAuthenticated).toBe(false);
  });

  it('TC-AS-02: setUser sets user and isAuthenticated to true', () => {
    useAuthStore.getState().setUser(testUsers.buyerAgent);
    const { user, isAuthenticated } = useAuthStore.getState();
    expect(user).toEqual(testUsers.buyerAgent);
    expect(isAuthenticated).toBe(true);
  });

  it('TC-AS-03: setUser(null) sets isAuthenticated to false', () => {
    useAuthStore.getState().setUser(testUsers.buyerAgent);
    useAuthStore.getState().setUser(null);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('TC-AS-04: logout clears user and sets isAuthenticated to false', () => {
    useAuthStore.getState().setUser(testUsers.admin);
    useAuthStore.getState().logout();
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('TC-AS-05: setUser updates role on the stored user', () => {
    useAuthStore.getState().setUser(testUsers.buyer);
    expect(useAuthStore.getState().user?.role).toBe('buyer');
  });

  it('TC-AS-06: setUser stores complete user object', () => {
    useAuthStore.getState().setUser(testUsers.sellerAgent);
    const stored = useAuthStore.getState().user;
    expect(stored?.email).toBe('seller.agent@contractsign.com');
    expect(stored?.name).toBe('Carol Williams');
    expect(stored?.role).toBe('seller_agent');
  });

  it('TC-AS-07: multiple setUser calls update to latest user', () => {
    useAuthStore.getState().setUser(testUsers.buyer);
    useAuthStore.getState().setUser(testUsers.seller);
    expect(useAuthStore.getState().user?.role).toBe('seller');
  });

  it('TC-AS-08: logout after no login does not throw', () => {
    expect(() => useAuthStore.getState().logout()).not.toThrow();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
