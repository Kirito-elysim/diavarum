import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { toast } from 'sonner';
import { Menu, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSetSecurityCode } from '../api/hooks';
import { useQuadClick } from '../lib/useQuadClick';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet';
import Sidebar from './Sidebar';
import { SecurityCodeForm } from './SecurityCodeForm';
import { NationalCodeNotice } from './NationalCodeNotice';
import { ForcedPasswordDialog } from './ForcedPasswordDialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, refreshUser, setTestAccountsRevealed } = useAuth();
  const setSecurityCode = useSetSecurityCode();

  // Geste caché pour une présentation : 4 clics sur le logo affichent ou masquent les comptes test (@diaverum.test)
  const toggleTestAccounts = useQuadClick(() => setTestAccountsRevealed((prev) => {
    toast.success(prev ? 'Comptes test masqués' : 'Comptes test affichés');
    return !prev;
  }));

  // Première connexion : l'IDE doit définir son code personnel (demandé pour quitter une séance).
  // Les administrateurs nationaux utilisent le code national.
  const mustChangePassword = !!user?.mustChangePassword;
  const mustConfigureCode = !!user && !mustChangePassword && user.role !== 'admin_national' && !user.securityCodeConfigured;

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar onLogoClick={toggleTestAccounts} />
      <div className="flex-1 min-w-0 xl:ml-64 flex flex-col min-h-dvh">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-white px-4 py-2 xl:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button className="flex min-h-12 items-center gap-2 rounded-xl border px-3 font-medium" aria-label="Ouvrir le menu de navigation"><Menu className="h-5 w-5" />Menu</button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 max-w-[90vw] p-0" aria-describedby={undefined}>
              <SheetTitle className="sr-only">Navigation Diaverum</SheetTitle>
              <Sidebar drawer onNavigate={() => setMenuOpen(false)} onLogoClick={toggleTestAccounts} />
            </SheetContent>
          </Sheet>
          <img src="/brand/diaverum-logo-primary.svg" alt="Diaverum" width="510" height="152" className="h-auto w-32" onClick={toggleTestAccounts} />
        </header>
        <main className="flex-1 min-w-0 p-4 md:p-6">
          <Outlet />
        </main>
      </div>

      {mustChangePassword && <ForcedPasswordDialog />}
      {user?.role === 'admin_national' && !mustChangePassword && <NationalCodeNotice />}

      <Dialog open={mustConfigureCode}>
        <DialogContent className="sm:max-w-md [&>button]:hidden" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
          <DialogHeader>
            <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center mb-2">
              <ShieldCheck className="w-6 h-6 text-orange-600" />
            </div>
            <DialogTitle>Choisissez votre code de sécurité</DialogTitle>
            <DialogDescription>
              Il vous sera demandé pour quitter une séance d'entraînement en cours et revenir à la gestion.
              Il vous est personnel : ne le communiquez pas au patient.
            </DialogDescription>
          </DialogHeader>
          <SecurityCodeForm
            submitLabel="Enregistrer mon code"
            onSubmit={async (input) => {
              await setSecurityCode.mutateAsync(input);
              await refreshUser();
              toast.success('Code de sécurité enregistré');
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
