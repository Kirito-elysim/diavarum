import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Loader2, AlertCircle, Copy, Eye, EyeOff } from 'lucide-react';
import { ApiError } from '../lib/api';
import { useQuadClick } from '../lib/useQuadClick';

/**
 * Comptes des données de démonstration (make fixtures, app:demo:load) : disponibles en développement,
 * et sur une recette en ligne construite avec VITE_DEMO_ACCOUNTS=true (jamais en production réelle).
 * Dans les deux cas, masqués par défaut : 4 clics sur le logo les affichent ou les masquent.
 */
const SHOW_DEMO_ACCOUNTS = import.meta.env.DEV || import.meta.env.VITE_DEMO_ACCOUNTS === 'true';
const DEMO_ACCOUNTS = [
  { label: 'Administrateur national', email: 'admin@diaverum.test' },
  { label: 'Cadre (Paris)', email: 'cadre@diaverum.test' },
  { label: 'IDE (Paris)', email: 'ide@diaverum.test' },
  { label: 'IDE (Lyon)', email: 'ide.lyon@diaverum.test' },
];
const DEMO_PASSWORD = 'Diaverum2026!';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(password);
      toast.success('Mot de passe copié');
    } catch {
      toast.error('Copie impossible : sélectionnez le mot de passe pour le recopier.');
    }
  };
  const { login, user, isLoading, testAccountsRevealed, setTestAccountsRevealed } = useAuth();
  const toggleDemoAccounts = useQuadClick(() => setTestAccountsRevealed((prev) => !prev));
  const navigate = useNavigate();
  const location = useLocation();
  const destination = (location.state as { from?: { pathname: string; search?: string; hash?: string } } | null)?.from;
  const from = destination ? `${destination.pathname}${destination.search ?? ''}${destination.hash ?? ''}` : '/dashboard';

  if (!isLoading && user) return <Navigate to={from} replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Connexion impossible, vérifiez votre réseau.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1><img src="/brand/diaverum-logo-primary.svg" alt="Diaverum" width="510" height="152" className="mx-auto mb-4 h-auto w-64 max-w-full" onClick={toggleDemoAccounts} /></h1>
          <p className="text-gray-500 mt-1">Parcours d'entraînement des patients</p>
        </div>

        <Card className="shadow-xl border-0 ring-1 ring-gray-100">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl text-gray-900">Connexion</CardTitle>
            <CardDescription className="text-gray-500">
              Accédez à votre espace soignant
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <Alert variant="destructive" className="border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700 font-medium">
                  Adresse email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="h-12 text-base border-gray-200 focus:border-orange-500 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-gray-700 font-medium">
                    Mot de passe
                  </Label>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={passwordVisible ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="h-12 pr-20 text-base border-gray-200 focus:border-orange-500 focus:ring-orange-500"
                  />
                  <div className="absolute right-1 top-1/2 -translate-y-1/2 flex">
                    <Button type="button" variant="ghost" size="sm" className="h-9 w-9 p-0 text-gray-500" title={passwordVisible ? 'Masquer' : 'Afficher'} aria-label={passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} onClick={() => setPasswordVisible(!passwordVisible)}>
                      {passwordVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button type="button" variant="ghost" size="sm" className="h-9 w-9 p-0 text-gray-500" title="Copier" aria-label="Copier le mot de passe" disabled={!password} onClick={copyPassword}>
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 text-base font-semibold bg-orange-500 hover:bg-orange-600 text-white shadow-md shadow-orange-200 transition-all"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connexion en cours…
                  </>
                ) : (
                  'Se connecter'
                )}
              </Button>
            </form>

            {SHOW_DEMO_ACCOUNTS && testAccountsRevealed && (
              <div className="mt-6 pt-6 border-t border-gray-100">
                <p className="text-xs text-gray-400 text-center">Comptes de démonstration ({import.meta.env.DEV ? 'développement' : 'recette'})</p>
                <div className="mt-3 space-y-2">
                  {DEMO_ACCOUNTS.map((account) => (
                    <DemoAccount
                      key={account.email}
                      label={account.label}
                      email={account.email}
                      onUse={() => {
                        setEmail(account.email);
                        setPassword(DEMO_PASSWORD);
                      }}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-400 text-center mt-3">Mot de passe : {DEMO_PASSWORD}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-gray-400 mt-6">
          © {new Date().getFullYear()} Diaverum — Accès réservé aux équipes soignantes
        </p>
      </div>
    </div>
  );
}

function DemoAccount({ label, email, onUse }: { label: string; email: string; onUse: () => void }) {
  return (
    <button
      type="button"
      onClick={onUse}
      className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 hover:bg-orange-50 border border-gray-100 hover:border-orange-200 transition-colors text-left"
    >
      <span className="text-xs font-medium text-gray-700">{label}</span>
      <span className="text-xs text-gray-400 font-mono">{email}</span>
    </button>
  );
}
