import { motion } from "framer-motion";
import { Landmark, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useBankAccounts } from "@/hooks/useBankAccounts";
import { detectBank, BANK_THEMES } from "@/lib/cardBranding";
import { formatCurrency } from "@/lib/balanceCalculations";
import type { BankAccount } from "@/types/bankAccount";
import { CASH_ACCOUNT_KEY } from "@/types/bankAccount";
import { BankLogo } from "@/components/BankLogo";
import { useProfile } from "@/hooks/useProfile";
import { Smartphone as PhoneIcon } from "lucide-react";
import { useCashAccount } from "@/hooks/useCashAccount";

// Check if account is the cash account
const isCashAccount = (account: BankAccount) =>
  account.bank_key === CASH_ACCOUNT_KEY ||
  account.bank_key === "cash_account" ||
  account.account_type === "cash";

interface AccountCardProps {
  account: BankAccount;
  isDefault: boolean;
}

function AccountCard({ account, isDefault }: AccountCardProps) {
  const isCash = isCashAccount(account);
  const bankTheme = isCash ? BANK_THEMES.dinheiro : detectBank(account.bank_name, account.bank_key);
  const isNegative = Number(account.current_balance) < 0;

  return (
    <motion.div
      className="w-full rounded-2xl px-4 py-3.5 relative bg-card border border-border shadow-sm group cursor-pointer transition-transform active:scale-[0.99] flex items-center gap-3"
    >
      <BankLogo
        bankName={account.bank_name}
        className="w-10 h-10 shrink-0 border border-border bg-muted/50"
        size="md"
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground truncate tracking-tight flex items-center gap-1.5">
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: bankTheme.color }}
            aria-hidden
          />
          {account.bank_name}
        </p>
        <p className="text-[11px] text-muted-foreground tracking-wide">Saldo atual</p>
      </div>
      <div className="text-right shrink-0">
        <p className={cn(
          "text-base font-bold tracking-tight truncate",
          isNegative ? "text-destructive" : "text-foreground"
        )}>
          {formatCurrency(Number(account.current_balance))}
        </p>
        {isDefault && (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground mt-0.5">
            <PhoneIcon className="w-3 h-3" /> Principal
          </span>
        )}
      </div>
    </motion.div>
  );
};

export function BankAccountsSummary() {
  const navigate = useNavigate();
  const { data: accounts = [] } = useBankAccounts();
  const { data: profile } = useProfile();
  const { cashAccount, ensureCashAccount } = useCashAccount();

  const defaultIncomeId = (profile as { wa_default_income_account_id?: string })?.wa_default_income_account_id;
  const defaultExpenseId = (profile as { wa_default_expense_account_id?: string })?.wa_default_expense_account_id;

  // Create a virtual cash card if the real one doesn't exist yet
  const cashCard = cashAccount ? null : {
    id: "virtual-cash",
    bank_name: "Dinheiro em mãos",
    current_balance: 0,
    bank_key: CASH_ACCOUNT_KEY,
    account_type: "cash" as const,
    color: "#10B981",
    active: true,
    user_id: "",
    initial_balance: 0,
    created_at: "",
    updated_at: "",
  } as BankAccount;

  // Cash always first; if it already exists in accounts list, keep it; otherwise prepend virtual
  const displayAccounts = cashAccount
    ? accounts
    : cashCard
      ? [cashCard, ...accounts]
      : accounts;

  // Sort displayAccounts: Principal first, then Cash, then others
  const sortedAccounts = [...displayAccounts].sort((a, b) => {
    const isAPrincipal = a.id === defaultIncomeId || a.id === defaultExpenseId;
    const isBPrincipal = b.id === defaultIncomeId || b.id === defaultExpenseId;

    if (isAPrincipal && !isBPrincipal) return -1;
    if (!isAPrincipal && isBPrincipal) return 1;

    // Secondary sort: Cash always comes next
    const isACash = isCashAccount(a);
    const isBCash = isCashAccount(b);
    if (isACash && !isBCash) return -1;
    if (!isACash && isBCash) return 1;

    return 0;
  });

  const handleAccountClick = async (account: BankAccount) => {
    if (account.id === "virtual-cash") {
      const newId = await ensureCashAccount();
      navigate(`/banks/${newId}`);
    } else {
      navigate(`/banks/${account.id}`);
    }
  };

  if (sortedAccounts.length === 0) return null;


  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="px-1">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Landmark className="w-4 h-4 text-primary" />
            </div>
            <h3 className="max-w-[100vw] leading-relaxed text-sm leading-relaxed font-semibold text-foreground uppercase tracking-wider">Minhas Contas</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 text-xs text-primary font-medium hover:underline p-0"
            onClick={() => navigate("/banks")}
          >
            Ver todas
          </Button>
        </div>
        <p className="max-w-[100vw] leading-relaxed text-[10px] text-muted-foreground mt-1 ml-10">
          Contas marcadas como <span className="max-w-[100vw] leading-relaxed text-primary font-bold">Principal</span> recebem faturas e entradas do WhatsApp.
        </p>
      </div>

      <div className="w-full pt-1">
        <div className="flex flex-col gap-3 px-1">
          {sortedAccounts.map((account) => (
            <div
              key={account.id}
              onClick={() => handleAccountClick(account)}
              className="w-full"
            >
              <AccountCard
                account={account}
                isDefault={account.id === defaultIncomeId || account.id === defaultExpenseId}
              />
            </div>
          ))}


          {/* Add New Account */}
          <div
            onClick={() => navigate("/banks/add")}
            className="w-full h-[64px] rounded-[1.5rem] border-2 border-dashed border-muted-foreground/20 bg-muted/30 hover:bg-muted/50 flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <Plus className="w-4 h-4 text-muted-foreground" />
            </div>
            <span className="max-w-[100vw] leading-relaxed text-[10px] font-medium text-muted-foreground text-center leading-tight">
              Nova Conta
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
