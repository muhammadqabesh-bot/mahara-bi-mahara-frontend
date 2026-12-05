import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Smartphone } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import LoginLogo from "../../assets/icons/logoLogin.svg";
import PurpleLogo from "../../assets/icons/LogoLoginSigne.svg";
import { useLogin } from "../../hooks/useLogin";
import { translateServerMessage } from "../../utils/translateServerMessage";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const { t, i18n } = useTranslation();
  const direction = i18n.dir(i18n.language);

  const [formData, setFormData] = useState({
    PhoneNumber: "",
    Password: "",
  });
  const [errors, setErrors] = useState({});
  const loginMutation = useLogin();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    loginMutation.reset();
  };

  const validate = () => ({
    PhoneNumber: !formData.PhoneNumber.trim()
      ? t("loginPage.phoneRequired")
      : formData.PhoneNumber.trim().length > 20
        ? t("loginPage.phoneTooLong")
        : "",
    Password: !formData.Password
      ? t("loginPage.passwordRequired")
      : formData.Password.length > 72
        ? t("loginPage.passwordTooLong")
        : "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const currentErrors = validate();
    setErrors(currentErrors);

    if (Object.values(currentErrors).every((err) => err === "")) {
      loginMutation.mutate({
        ...formData,
        PhoneNumber: formData.PhoneNumber.trim(),
      });
    }
  };

  return (
    <main
      className="grid min-h-screen min-h-dvh grid-cols-[54%_46%] bg-white [direction:ltr] max-[850px]:grid-cols-[46%_54%] max-[640px]:flex max-[640px]:flex-col"
      dir={direction}
    >
      <section
        className="flex min-h-screen min-h-dvh flex-col items-center overflow-hidden bg-grad-royal px-[7%] text-center text-white [direction:rtl] max-[640px]:hidden"
        aria-label={t("loginPage.promoLabel")}
      >
        <h1 className="mt-[14vh] max-w-[650px] text-[clamp(24px,2.3vw,36px)] font-bold leading-[1.4] text-white max-[850px]:text-[clamp(22px,3vw,30px)]">
          {t("loginPage.promoHeadline")}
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
          {t("loginPage.promoTagline")}
        </p>
      </section>

      <section className="flex justify-center px-8 pb-9 pt-[6.2vh] [direction:rtl] max-[850px]:px-6 max-[640px]:min-h-dvh max-[640px]:items-center max-[640px]:px-6 max-[640px]:py-8">
        <div className="w-[min(92%,460px)] max-[640px]:w-full max-[640px]:max-w-[440px]">
          <div
            className="flex min-h-9 items-center justify-start gap-3 text-[clamp(16px,0.95vw,18px)] font-bold text-primary-600"
            dir={direction}
          >
            <img
              src={PurpleLogo}
              alt=""
              className="block h-[clamp(34px,2.2vw,42px)] w-[clamp(36px,2.35vw,45px)] object-contain max-[640px]:h-7 max-[640px]:w-[30px]"
            />
            <span>{t("app_name")}</span>
          </div>

          <div className="mt-[clamp(37px,2.4vw,46px)] max-[640px]:mt-[27px]">
            <h2 className="m-0 text-[clamp(34px,2.2vw,42px)] font-extrabold leading-[1.4] text-primary-600 max-[640px]:text-[29px]">
              {t("loginPage.title")}
            </h2>
            <p className="mt-2 text-[clamp(13px,0.83vw,16px)] leading-[1.8] text-neutral-500">
              {t("loginPage.description")}
            </p>
          </div>

          <form
            className="mt-[clamp(29px,1.8vw,35px)] flex flex-col gap-[clamp(25px,1.56vw,30px)] max-[640px]:mt-6 max-[640px]:gap-[21px]"
            onSubmit={handleSubmit}
          >
            <Input
              id="login-phone"
              error={errors.PhoneNumber}
              className="flex flex-col gap-[7px]"
            >
              <Input.Label
                spacing={false}
                className="text-[clamp(11px,0.68vw,13px)] font-semibold text-ink"
              >
                {t("loginPage.phoneLabel")}
              </Input.Label>
              <div
                className={`relative flex h-[clamp(43px,2.7vw,52px)] items-center rounded-[13px] border bg-white transition-[border-color,box-shadow] focus-within:ring-[3px] focus-within:ring-primary-500/15 max-[640px]:h-12 ${
                  errors.PhoneNumber
                    ? "border-error focus-within:border-error"
                    : "border-neutral-100 focus-within:border-primary-500"
                }`}
              >
                <Smartphone
                  aria-hidden="true"
                  className="absolute right-[19px] top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-neutral-600"
                  strokeWidth={2.4}
                />
                <Input.Field
                  name="PhoneNumber"
                  value={formData.PhoneNumber}
                  type="tel"
                  autoComplete="tel"
                  maxLength={20}
                  placeholder={t("loginPage.phonePlaceholder")}
                  dir="ltr"
                  required
                  unstyled
                  onChange={handleChange}
                  className="h-full min-h-0 w-full rounded-[inherit] border-0 bg-transparent px-12 py-0 text-right text-[clamp(12px,0.75vw,14px)] leading-normal text-neutral-800 outline-none placeholder:text-neutral-500 focus:border-0 focus:outline-none"
                />
              </div>
              <Input.Error className="mt-1 text-xs" />
            </Input>

            <Input
              id="login-password"
              error={errors.Password}
              className="flex flex-col gap-[7px]"
            >
              <Input.Label
                spacing={false}
                className="text-[clamp(11px,0.68vw,13px)] font-semibold text-ink"
              >
                {t("loginPage.passwordLabel")}
              </Input.Label>
              <div
                className={`relative flex h-[clamp(43px,2.7vw,52px)] items-center rounded-[13px] border bg-white transition-[border-color,box-shadow] focus-within:ring-[3px] focus-within:ring-primary-500/15 max-[640px]:h-12 ${
                  errors.Password
                    ? "border-error focus-within:border-error"
                    : "border-neutral-100 focus-within:border-primary-500"
                }`}
              >
                <LockKeyhole
                  aria-hidden="true"
                  className="absolute right-[19px] top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-neutral-600"
                  strokeWidth={2.4}
                />
                <Input.Field
                  name="Password"
                  value={formData.Password}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  maxLength={72}
                  placeholder={t("loginPage.passwordPlaceholder")}
                  required
                  unstyled
                  onChange={handleChange}
                  className="h-full min-h-0 w-full rounded-[inherit] border-0 bg-transparent px-12 py-0 text-right text-[clamp(12px,0.75vw,14px)] leading-normal text-neutral-800 outline-none placeholder:text-neutral-500 focus:border-0 focus:outline-none"
                />
                <button
                  className="absolute left-[15px] top-1/2 grid h-[30px] w-[26px] -translate-y-1/2 place-items-center rounded-md bg-transparent text-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                  type="button"
                  aria-label={t(
                    showPassword
                      ? "loginPage.hidePassword"
                      : "loginPage.showPassword",
                  )}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? (
                    <EyeOff
                      aria-hidden="true"
                      className="h-4 w-4"
                      strokeWidth={2.4}
                    />
                  ) : (
                    <Eye
                      aria-hidden="true"
                      className="h-4 w-4"
                      strokeWidth={2.4}
                    />
                  )}
                </button>
              </div>
              <Input.Error className="mt-1 text-xs" />
            </Input>

            {loginMutation.isError && (
              <p
                className="-mt-3 text-sm text-error"
                role="alert"
                aria-live="polite"
              >
                {loginMutation.error?.message
                  ? translateServerMessage(
                      loginMutation.error.message,
                      true,
                    )
                  : t("loginPage.loginFailed")}
              </p>
            )}

            <div className="-mt-[14px] flex items-center justify-between text-[clamp(12px,0.75vw,14px)] font-semibold">
              <label className="inline-flex cursor-pointer items-center gap-[9px] text-neutral-700">
                <input
                  className="m-0 h-[18px] w-[18px] cursor-pointer rounded-md accent-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                  type="checkbox"
                  name="remember"
                />
                <span>{t("loginPage.rememberMe")}</span>
              </label>
              <span className="text-primary-600">
                {t("loginPage.forgotPassword")}
              </span>
            </div>

            <div className="mt-1 flex w-1/2 flex-col items-center gap-2 self-center max-[640px]:w-full">
              <Button
                type="submit"
                size="hero"
                isLoading={loginMutation.isPending}
                disabled={loginMutation.isPending}
                className="min-h-[38px] w-full px-4 py-2 text-[clamp(12px,0.75vw,14px)] font-normal"
              >
                <Button.Text>
                  {loginMutation.isPending
                    ? t("loginPage.submitting")
                    : t("loginPage.submit")}
                </Button.Text>
                <Button.Spinner />
              </Button>
              <Link
                className="flex min-h-[36px] w-full items-center justify-center rounded-xl border-[1.5px] border-primary-600 bg-white px-4 py-2 text-center text-[clamp(12px,0.75vw,14px)] text-primary-600 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                to="/register"
              >
                {t("register")}
              </Link>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
