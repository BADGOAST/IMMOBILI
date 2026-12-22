import React, { useState } from 'react';
import { BedDouble, CheckCircle2 } from 'lucide-react';
import { DEMO_ROLES, DEMO_PASSWORD } from '../data/mockData';
import { api } from '../services/apiClient';
import {
  MotionButton,
  MagneticButton,
  SpotlightSurface,
  MorphThemeIcon,
  MorphEyeIcon,
} from '../components/MotionUI';

// Page 1 / 9 : Connexion split-screen & sélection rapide des rôles démo
export default function LoginPage({ dark, theme, onToggleTheme, onLogin }) {
  const [selectedRole, setSelectedRole] = useState(DEMO_ROLES[0]);
  const [loginEmail, setLoginEmail] = useState(DEMO_ROLES[0].email);
  const [loginPwd, setLoginPwd] = useState(DEMO_PASSWORD);
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotNotice, setForgotNotice] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setForgotNotice('');
    try {
      await onLogin({ role: selectedRole, email: loginEmail, password: loginPwd, rememberMe });
    } catch (err) {
      setForgotNotice(err?.message || 'Connexion impossible.');
    }
  };

  return (
    <div className={`min-h-[100dvh] flex flex-col lg:flex-row transition-colors duration-300 overflow-x-clip ${theme.bgCanvas}`}>
      {/* Panneau gauche éditorial sombre */}
      <div className="lg:w-[45%] bg-[#0C0D0C] text-[#F9FAF8] p-6 sm:p-10 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-7 sm:mb-12">
            <div className="w-10 h-10 rounded-full bg-[#F9FAF8] text-[#0C0D0C] flex items-center justify-center shrink-0">
              <BedDouble className="w-5 h-5" />
            </div>
            <div>
              <div className="font-serif-lux font-medium text-xl leading-none tracking-[-0.02em]">Sommeil</div>
              <div className="text-[10px] uppercase tracking-[0.16em] opacity-60 mt-1">AtelierERP</div>
            </div>
          </div>

          <h1 className="font-serif-lux text-[28px] sm:text-[38px] lg:text-[44px] font-medium tracking-[-0.02em] leading-[1.12] max-w-md">
            Maîtrisez la chaîne de votre atelier de <em className="italic font-normal">chambre à coucher</em>
          </h1>

          <div className="mt-5 sm:mt-8 space-y-2.5 sm:space-y-3 text-xs sm:text-sm opacity-80 max-w-md">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 opacity-75" />
              Variantes produits &amp; stocks en temps réel
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 opacity-75" />
              Calcul automatique des délais OF &amp; livraison
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 opacity-75" />
              Devis, Bons de Commande &amp; Facturation unifiés
            </div>
          </div>
        </div>

        {/* Illustration filaire lit minimaliste */}
        <svg viewBox="0 0 380 120" className="hidden sm:block w-full max-w-sm mt-10 opacity-20" fill="none" stroke="currentColor" strokeWidth="1.2">
          <rect x="20" y="34" width="340" height="62" rx="14" />
          <rect x="38" y="20" width="90" height="32" rx="10" />
          <rect x="142" y="20" width="90" height="32" rx="10" />
          <line x1="20" y1="74" x2="360" y2="74" strokeDasharray="5 5" />
        </svg>
      </div>

      {/* Panneau droit formulaire */}
      <div className="relative flex-1 flex items-center justify-center p-4 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <MotionButton
          onClick={onToggleTheme}
          title="Basculer le thème"
          className={`absolute top-4 right-4 w-10 h-10 rounded-full border flex items-center justify-center ${theme.outlineBtn}`}
        >
          <MorphThemeIcon dark={dark} />
        </MotionButton>

        <SpotlightSurface
          dark={dark}
          className={`w-full max-w-[420px] p-6 sm:p-8 rounded-[24px] border shadow-[0_8px_30px_rgba(0,0,0,0.04)] ${theme.cardCls}`}
        >
          <h2 className="font-serif-lux text-[26px] sm:text-[30px] font-medium tracking-[-0.02em] leading-tight">
            Connexion
          </h2>
          <p className={`text-xs sm:text-sm mt-1 mb-6 ${theme.mutedCls}`}>
            Accédez à votre espace AtelierERP
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5">Adresse email professionnelle</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-full border text-sm focus:outline-none focus:ring-2 focus:ring-current/20 ${theme.inputCls}`}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium">Mot de passe</label>
                <button
                  type="button"
                  onClick={() => api.auth.forgotPassword(loginEmail).then((r) => setForgotNotice(r.data.message)).catch((err) => setForgotNotice(err.message))}
                  className={`text-[11px] underline cursor-pointer ${theme.mutedCls}`}
                >
                  Mot de passe oublié ?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={loginPwd}
                  onChange={(e) => setLoginPwd(e.target.value)}
                  className={`w-full pl-4 pr-11 py-2.5 rounded-full border text-sm focus:outline-none focus:ring-2 focus:ring-current/20 ${theme.inputCls}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label="Afficher ou masquer le mot de passe"
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer p-1"
                >
                  <MorphEyeIcon shown={showPwd} />
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#0C0D0C]"
              />
              Rester connecté
            </label>

            {forgotNotice && (
              <div className="p-2.5 rounded-xl bg-[#16A34A]/10 text-[#15803D] text-[11px] font-medium">
                {forgotNotice}
              </div>
            )}

            <MagneticButton type="submit" className={`w-full py-3 sm:py-2.5 rounded-full text-sm font-semibold ${theme.solidBtn}`}>
              Se connecter
            </MagneticButton>
          </form>

          <div className="mt-6 pt-5 border-t border-current/10">
            <div className={`text-[10px] uppercase tracking-[0.12em] font-semibold mb-2.5 ${theme.mutedCls}`}>
              Connexion rapide démo
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_ROLES.map((r) => (
                <MotionButton
                  key={r.id}
                  onClick={() => {
                    setSelectedRole(r);
                    setLoginEmail(r.email);
                  }}
                  className={`px-3 py-1.5 rounded-full border text-[11px] font-medium ${
                    selectedRole.id === r.id ? theme.solidBtn : theme.outlineBtn
                  }`}
                >
                  {r.label}
                </MotionButton>
              ))}
            </div>
          </div>
        </SpotlightSurface>
      </div>
    </div>
  );
}
