import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Modal from "../ui/Modal";
import { formatAmount } from "./walletUtils";

function PurchaseDetails({ selectedPackage, purchaseDate, onConfirm, onBack, t }) {
  return (
    <div className="space-y-4">
      <Card className="border-primary-200 bg-primary-50/60 p-4">
        <p className="mb-1 mt-0 text-xs font-bold text-primary-600">
          {t("wallet.selectedPackage")}
        </p>
        <h3 className="m-0 text-lg font-extrabold text-primary-800">
          {t(selectedPackage.nameKey)}
        </h3>
        <dl className="mb-0 mt-4 space-y-3">
          <div className="flex items-center justify-between gap-3 text-sm">
            <dt className="text-neutral-600">{t("wallet.paymentAmount")}</dt>
            <dd className="m-0 font-bold text-neutral-800">
              {formatAmount(selectedPackage.price)} {t("wallet.currency")}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <dt className="text-neutral-600">{t("wallet.balanceToAdd")}</dt>
            <dd className="m-0 font-extrabold text-primary-700">
              {formatAmount(selectedPackage.balance)} {t("wallet.currency")}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <dt className="text-neutral-600">{t("wallet.purchaseDate")}</dt>
            <dd className="m-0 text-neutral-700">{purchaseDate}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <dt className="text-neutral-600">{t("wallet.paymentStatus")}</dt>
            <dd className="m-0 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
              {t("wallet.paymentStatuses.pending")}
            </dd>
          </div>
        </dl>
      </Card>
      <div className="flex gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-900">
        <ShieldCheck size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p className="m-0">{t("wallet.paymentConfirmationNotice")}</p>
      </div>
      <p className="m-0 text-xs leading-5 text-neutral-500">
        {t("wallet.paymentMethodFlexible")}
      </p>
      <div className="flex flex-wrap justify-between gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          <ArrowRight size={15} aria-hidden="true" />
          {t("wallet.backToPackages")}
        </Button>
        <Button type="button" size="sm" onClick={onConfirm}>
          <Check size={16} aria-hidden="true" />
          {t("wallet.createPaymentRequest")}
        </Button>
      </div>
    </div>
  );
}

export default function BuyBalanceModal({ packages, onClose, onPurchase }) {
  const { t, i18n } = useTranslation();
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [step, setStep] = useState("packages");
  const purchaseDate = new Date().toLocaleString(
    i18n.language === "en" ? "en-US" : "ar-SY",
    { dateStyle: "medium", timeStyle: "short" },
  );

  return (
    <Modal onClose={onClose} size="lg">
      <Modal.Header>
        {step === "packages" ? t("wallet.buyBalance") : t("wallet.purchaseDetails")}
      </Modal.Header>
      <Modal.Body>
        {step === "packages" ? (
          <div className="space-y-4">
            <p className="m-0 text-sm leading-6 text-neutral-600">
              {t("wallet.packageIntro")}
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {packages.filter((item) => item.active).map((item) => {
                const selected = selectedPackage?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedPackage(item)}
                    className={`relative flex min-h-52 flex-col rounded-2xl border p-4 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 ${
                      selected
                        ? "border-primary-600 bg-primary-50"
                        : "border-neutral-200 bg-white hover:border-primary-300 hover:bg-primary-50/40"
                    }`}
                  >
                    {item.featured && (
                      <span className="mb-3 inline-flex w-fit items-center gap-1 rounded-full bg-accent-100 px-2.5 py-1 text-[0.6875rem] font-bold text-primary-800">
                        <Sparkles size={12} aria-hidden="true" />
                        {t("wallet.popularPackage")}
                      </span>
                    )}
                    <span className="text-sm font-bold text-neutral-600">
                      {t(item.nameKey)}
                    </span>
                    <span className="mt-3 text-xl font-extrabold text-primary-800">
                      {formatAmount(item.balance)}
                    </span>
                    <span className="mt-1 text-xs text-neutral-500">
                      {t("wallet.walletCredit")} · {t("wallet.currency")}
                    </span>
                    <span className="mt-auto border-t border-neutral-100 pt-3 text-sm font-bold text-neutral-800">
                      {t("wallet.priceLabel")}: {formatAmount(item.price)} {t("wallet.currency")}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mb-0 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
              {t("wallet.paymentConfirmationNotice")}
            </p>
          </div>
        ) : (
          <PurchaseDetails
            selectedPackage={selectedPackage}
            purchaseDate={purchaseDate}
            onConfirm={() => onPurchase(selectedPackage)}
            onBack={() => setStep("packages")}
            t={t}
          />
        )}
      </Modal.Body>
      {step === "packages" && (
        <Modal.Footer>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!selectedPackage}
            onClick={() => setStep("details")}
          >
            {t("wallet.continueToDetails")}
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  );
}
