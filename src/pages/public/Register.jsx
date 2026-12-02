import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Smartphone } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import LoginLogo from "../../assets/icons/logoLogin.svg";
import PurpleLogo from "../../assets/icons/LogoLoginSigne.svg";
import { useRegistration } from "../../hooks/useRegistration";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { t, i18n } = useTranslation();
  const direction = i18n.dir(i18n.language);
  const navigate = useNavigate();
  const { accountData, setAccountData } = useRegistration();
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const updateAccountField = (field, value) => {
    setAccountData((current) => ({ ...current, [field]: value }));
    setPasswordError("");
  };

  const continueRegistration = (event) => {
    event.preventDefault();
    if (accountData.Password !== confirmPassword) {
      setPasswordError(t("registerPage.passwordMismatch"));
      return;
    }

    navigate("/register/profile");
  };

  return (
    <main
      className="grid min-h-screen min-h-dvh grid-cols-[54%_46%] bg-white [direction:ltr] max-[850px]:grid-cols-[46%_54%] max-[640px]:flex max-[640px]:flex-col"
      dir={direction}
    >
      <section
        className="flex min-h-screen min-h-dvh flex-col items-center overflow-hidden bg-grad-royal px-[7%] text-center text-white [direction:rtl] max-[640px]:hidden"
        aria-label={t("registerPage.promoLabel")}
      >
        <h1 className="mt-[14vh] max-w-[650px] text-[clamp(24px,2.3vw,36px)] font-bold leading-[1.4] text-white max-[850px]:text-[clamp(22px,3vw,30px)]">
          {t("registerPage.promoHeadline")}
        </h1>
        <img
          className="mt-[6vh] w-[clamp(180px,30vw,360px)] max-w-[58%] object-contain"
          src={LoginLogo}
          alt={t("app_name")}
        />
        <p className="mt-3 text-[clamp(20px,1.8vw,28px)] font-bold leading-tight">
          {t("app_name")}
        </p>
        <p className="mb-[8vh] mt-2 text-[clamp(15px,1.2vw,20px)] leading-relaxed text-white/90">
          {t("registerPage.promoTagline")}
        </p>
      </section>

      <section className="flex justify-center px-8 pb-9 pt-[6.2vh] [direction:rtl] max-[850px]:px-6 max-[640px]:min-h-dvh max-[640px]:items-center max-[640px]:px-6 max-[640px]:py-8">
        <div className="w-[min(92%,460px)] max-[640px]:w-full max-[640px]:max-w-[440px]">
          <div
            className="flex min-h-9 items-center justify-center gap-3 text-[clamp(16px,0.95vw,18px)] font-bold text-primary-600"
            dir={direction}
          >
            <img
              src={PurpleLogo}
              alt=""
              className="block h-[clamp(34px,2.2vw,42px)] w-[clamp(36px,2.35vw,45px)] object-contain max-[640px]:h-7 max-[640px]:w-[30px]"
            />
            <span>{t("app_name")}</span>
          </div>

          <div className="mt-[clamp(20px,2vw,32px)] text-center">
            <h2 className="m-0 text-[clamp(30px,2vw,38px)] font-extrabold leading-[1.35] text-primary-600 max-[640px]:text-[29px]">
              {t("registerPage.title")}
            </h2>
            <p className="mt-1 text-[clamp(12px,0.78vw,15px)] leading-[1.7] text-neutral-500">
              {t("registerPage.description")}
            </p>
          </div>

          <form
            className="mt-[clamp(20px,2vw,30px)] flex flex-col gap-[clamp(12px,1.3vw,19px)]"
            onSubmit={continueRegistration}
          >
            <Input id="register-name" className="flex flex-col gap-1">
              <Input.Label
                spacing={false}
                className="text-[clamp(11px,0.68vw,13px)] font-semibold text-ink"
              >
                {t("registerPage.nameLabel")}
              </Input.Label>
              <Input.Field
                name="name"
                type="text"
                autoComplete="name"
                placeholder={t("registerPage.namePlaceholder")}
                required
                maxLength={100}
                value={accountData.FullName}
                onChange={(event) =>
                  updateAccountField("FullName", event.target.value)
                }
                unstyled
                className="h-[clamp(38px,2.3vw,46px)] w-full rounded-[11px] border border-[#d9cfe6] bg-white px-4 text-[clamp(12px,0.75vw,14px)] text-neutral-800 outline-none placeholder:text-neutral-500 focus:border-primary-600 focus:ring-2 focus:ring-primary-500/15"
              />
            </Input>

            <Input id="register-phone" className="flex flex-col gap-1">
              <Input.Label
                spacing={false}
                className="text-[clamp(11px,0.68vw,13px)] font-semibold text-ink"
              >
                {t("registerPage.phoneLabel")}
              </Input.Label>
              <div className="relative">
                <Smartphone
                  aria-hidden="true"
                  className="absolute right-4 top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-neutral-600"
                  strokeWidth={2.4}
                />
                <Input.Field
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder={t("registerPage.phonePlaceholder")}
                  dir="ltr"
                  required
                  maxLength={20}
                  value={accountData.PhoneNumber}
                  onChange={(event) =>
                    updateAccountField("PhoneNumber", event.target.value)
                  }
                  unstyled
                  className="h-[clamp(38px,2.3vw,46px)] w-full rounded-[11px] border border-[#d9cfe6] bg-white px-11 text-right text-[clamp(12px,0.75vw,14px)] text-neutral-800 outline-none placeholder:text-neutral-500 focus:border-primary-600 focus:ring-2 focus:ring-primary-500/15"
                />
              </div>
              <p className="m-0 text-[10px] leading-relaxed text-neutral-500">
                {t("registerPage.phoneHint")}
              </p>
            </Input>

            <Input id="register-password" className="flex flex-col gap-1">
              <Input.Label
                spacing={false}
                className="text-[clamp(11px,0.68vw,13px)] font-semibold text-ink"
              >
                {t("registerPage.passwordLabel")}
              </Input.Label>
              <div className="relative">
                <LockKeyhole
                  aria-hidden="true"
                  className="absolute right-4 top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-neutral-600"
                  strokeWidth={2.4}
                />
                <Input.Field
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder={t("registerPage.passwordPlaceholder")}
                  required
                  minLength={8}
                  maxLength={72}
                  value={accountData.Password}
                  onChange={(event) =>
                    updateAccountField("Password", event.target.value)
                  }
                  unstyled
                  className="h-[clamp(38px,2.3vw,46px)] w-full rounded-[11px] border border-[#d9cfe6] bg-white px-11 text-right text-[clamp(12px,0.75vw,14px)] text-neutral-800 outline-none placeholder:text-neutral-500 focus:border-primary-600 focus:ring-2 focus:ring-primary-500/15"
                />
                <button
                  className="absolute left-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md bg-transparent text-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                  type="button"
                  aria-label={t(
                    showPassword
                      ? "registerPage.hidePassword"
                      : "registerPage.showPassword",
                  )}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
              </div>
            </Input>

            <Input
              id="register-confirm-password"
              className="flex flex-col gap-1"
            >
              <Input.Label
                spacing={false}
                className="text-[clamp(11px,0.68vw,13px)] font-semibold text-ink"
              >
                {t("registerPage.confirmPasswordLabel")}
              </Input.Label>
              <div className="relative">
                <LockKeyhole
                  aria-hidden="true"
                  className="absolute right-4 top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-neutral-600"
                  strokeWidth={2.4}
                />
                <Input.Field
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder={t("registerPage.passwordPlaceholder")}
                  required
                  minLength={8}
                  maxLength={72}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setPasswordError("");
                  }}
                  unstyled
                  className="h-[clamp(38px,2.3vw,46px)] w-full rounded-[11px] border border-[#d9cfe6] bg-white px-11 text-right text-[clamp(12px,0.75vw,14px)] text-neutral-800 outline-none placeholder:text-neutral-500 focus:border-primary-600 focus:ring-2 focus:ring-primary-500/15"
                />
                <button
                  className="absolute left-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md bg-transparent text-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                  type="button"
                  aria-label={t(
                    showConfirmPassword
                      ? "registerPage.hidePassword"
                      : "registerPage.showPassword",
                  )}
                  aria-pressed={showConfirmPassword}
                  onClick={() =>
                    setShowConfirmPassword((visible) => !visible)
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
              </div>
              {passwordError && (
                <p className="m-0 text-[10px] text-error" role="alert">
                  {passwordError}
                </p>
              )}
            </Input>

            <div className="mt-1 flex flex-col items-center gap-2">
              <Button
                type="submit"
                size="hero"
                className="min-h-[38px] w-1/2 px-4 py-2 text-[clamp(12px,0.75vw,14px)] font-normal max-[640px]:w-full"
              >
                {t("registerPage.submit")}
              </Button>
              <Link
                className="flex min-h-[36px] w-1/2 items-center justify-center rounded-xl border-[1.5px] border-primary-600 bg-white px-4 py-2 text-center text-[clamp(12px,0.75vw,14px)] text-primary-600 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 max-[640px]:w-full"
                to="/login"
              >
                {t("login")}
              </Link>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
