import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ClerkProvider, useAuth, useUser } from '@clerk/react';
import { configureClerkRuntime, resetClerkRuntime } from '@/lib/fastapi-client';
import { backendConfig } from '@/lib/backend-config';
import LoadingScreen from '@/components/shared/LoadingScreen';
import { Button } from '@/components/ui/Button';

function Runtime({ children }: { children: ReactNode }) {
  const { isLoaded, getToken, signOut, sessionId } = useAuth();
  const { isLoaded: userLoaded, user } = useUser();
  const [bound, setBound] = useState(false);
  // Clerk's subject and session identify this binding; the API returns a
  // different, permanent rebuild UUID for application records.
  const boundIdentity = useRef<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (isLoaded && userLoaded) return;
    const timeout = setTimeout(() => {
      setError('Sign-in took too long to start. Check your connection and reload to try again.');
    }, 15_000);
    return () => clearTimeout(timeout);
  }, [isLoaded, userLoaded]);

  const userId = user?.id;
  const identity = JSON.stringify([userId ?? null, sessionId ?? null]);

  useEffect(() => {
    if (!isLoaded || !userLoaded) return;
    const controller = new AbortController();
    if (boundIdentity.current === identity) return;

    boundIdentity.current = null;
    setBound(false);
    setError(null);
    resetClerkRuntime();

    if (!user) {
      configureClerkRuntime({ loaded: true, user: null, getToken, signOut });
      boundIdentity.current = identity;
      setBound(true);
      return () => controller.abort();
    }

    const timeout = setTimeout(() => {
      controller.abort();
      resetClerkRuntime();
      setError('Loading your account took too long. Check your connection and try again.');
    }, 15_000);

    void (async () => {
      try {
        const token = await getToken();
        if (controller.signal.aborted) return;
        if (!token) throw new Error('The session token is unavailable. Please sign in again.');
        const response = await fetch(`${backendConfig.apiUrl}/v1/me`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
          signal: controller.signal
        });
        const body = await response.json().catch(() => null) as {
          id?: unknown; email?: unknown; username?: unknown; profile?: unknown; detail?: unknown
        } | null;
        if (controller.signal.aborted) return;
        if (!response.ok) {
          const detail = typeof body?.detail === 'string' ? body.detail : `API request failed (${response.status})`;
          throw new Error(detail);
        }
        if (typeof body?.id !== 'string' || !body.id) {
          throw new Error('The API returned an invalid account identity.');
        }
        configureClerkRuntime({
          loaded: true,
          user: {
            id: body.id,
            email: typeof body.email === 'string' ? body.email : user.primaryEmailAddress?.emailAddress,
            username: typeof body.username === 'string' ? body.username : user.username,
            user_metadata: {
              ...(body.profile && typeof body.profile === 'object' ? body.profile : {}),
              first_name: user.firstName,
              last_name: user.lastName
            }
          },
          getToken,
          signOut
        });
        boundIdentity.current = identity;
        setBound(true);
      } catch (cause) {
        if (controller.signal.aborted) return;
        resetClerkRuntime();
        setError(cause instanceof Error ? cause.message : 'Unable to load your account.');
      } finally {
        clearTimeout(timeout);
      }
    })();

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };

  }, [getToken, isLoaded, identity, userLoaded, signOut, retry, user]);

  useEffect(() => () => resetClerkRuntime(), []);

  if (error) return (
    <main role="alert" className="p-8">
      <h1>Unable to load your account</h1>
      <p>{error}</p>
      <div className="mt-4 flex gap-3">
        <Button onClick={() => {
          if (!isLoaded || !userLoaded) window.location.reload();
          else setRetry((value) => value + 1);
        }} disabled={signingOut}>Try again</Button>
        <Button variant="secondary" disabled={signingOut || !isLoaded} onClick={async () => {
          setSigningOut(true);
          try {
            await signOut();
          } catch {
            setError('Sign-out failed. Check your connection and try again.');
          } finally {
            setSigningOut(false);
          }
        }}>{signingOut ? 'Signing out…' : 'Sign out'}</Button>
      </div>
    </main>
  );
  return bound && boundIdentity.current === identity && isLoaded && userLoaded
    ? children : <LoadingScreen />;
}

function LocalRuntime({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    configureClerkRuntime({
      loaded: true,
      user: {
        id: 'local_user',
        email: 'local@rebuild.internal',
        username: 'local_learner',
        user_metadata: {
          first_name: 'Local',
          last_name: 'Learner'
        }
      },
      getToken: async () => 'local_token',
      signOut: async () => {}
    });
    setReady(true);
    return () => resetClerkRuntime();
  }, []);

  return ready ? <>{children}</> : <LoadingScreen />;
}

export default function ClerkRuntime({ children }: { children: ReactNode }) {
  if (backendConfig.isLocal || !backendConfig.clerkKey) {
    return <LocalRuntime>{children}</LocalRuntime>;
  }
  return (
    <ClerkProvider publishableKey={backendConfig.clerkKey}
      proxyUrl={import.meta.env.VITE_CLERK_PROXY_URL || '/__clerk'}>
      <Runtime>{children}</Runtime>
    </ClerkProvider>
  );
}
