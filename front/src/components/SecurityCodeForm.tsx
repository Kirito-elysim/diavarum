import { useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ApiError } from '../lib/api';

/**
 * Saisie d'un code de sécurité (4 à 6 chiffres) confirmé par le mot de passe du compte.
 * Sert au code personnel de l'IDE comme au code national des administrateurs.
 */
export function SecurityCodeForm({
  submitLabel,
  onSubmit,
}: {
  submitLabel: string;
  onSubmit: (input: { password: string; code: string }) => Promise<void>;
}) {
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [code, setCode] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const digitsOnly = (value: string) => value.replace(/\D/g, '').slice(0, 6);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{4,6}$/.test(code)) return setError('Le code doit comporter 4 à 6 chiffres.');
    if (code !== confirm) return setError('Les deux codes ne correspondent pas.');

    setSubmitting(true);
    try {
      await onSubmit({ password, code });
      setPassword('');
      setCode('');
      setConfirm('');
    } catch (err) {
      setError(err instanceof ApiError ? (err.fieldError('code') ?? err.message) : 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="sc-password">Mot de passe du compte</Label>
        <div className="relative">
          <Input id="sc-password" type={passwordVisible ? 'text' : 'password'} autoComplete="current-password"
            value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 pr-10" required />
          <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0 text-gray-500" title={passwordVisible ? 'Masquer' : 'Afficher'} aria-label={passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} onClick={() => setPasswordVisible(!passwordVisible)}>
            {passwordVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </Button>
        </div>
        <p className="text-xs text-gray-400">Obligatoire pour changer toute information sur votre compte.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="sc-code">Nouveau code</Label>
          <Input id="sc-code" type="password" inputMode="numeric" autoComplete="off" placeholder="4 à 6 chiffres"
            value={code} onChange={(e) => setCode(digitsOnly(e.target.value))} className="h-11 text-lg tracking-[0.4em] placeholder:text-sm placeholder:tracking-normal" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sc-confirm">Confirmation</Label>
          <Input id="sc-confirm" type="password" inputMode="numeric" autoComplete="off"
            value={confirm} onChange={(e) => setConfirm(digitsOnly(e.target.value))} className="h-11 text-lg tracking-[0.4em] placeholder:text-sm placeholder:tracking-normal" required />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" disabled={submitting} className="w-full h-11 bg-orange-500 hover:bg-orange-600 text-white">
        {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        {submitLabel}
      </Button>
    </form>
  );
}
