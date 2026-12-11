import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { CreditCard, Calendar, Smartphone as PhoneIcon } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/balanceCalculations";
import type { CreditCard as CreditCardType } from "@/types/creditCard";
import { detectBank } from "@/lib/cardBranding";
import { BankLogo } from "@/components/BankLogo";
import { useCardUsedLimit } from "@/hooks/useCreditCards";

interface CreditCardsCarouselProps {
    cards: CreditCardType[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    installments: any[];
    selectedMonth: Date;
}

export function CreditCardsCarousel({ cards, installments, selectedMonth }: CreditCardsCarouselProps) {
    const { data: profile } = useProfile();
    const defaultCardId = (profile as { wa_default_expense_card_id?: string })?.wa_default_expense_card_id;

    if (cards.length === 0) return null;

    // Sort cards: Main first
    const sortedCards = [...cards].sort((a, b) => {
        const isAMain = a.id === defaultCardId;
        const isBMain = b.id === defaultCardId;
        if (isAMain && !isBMain) return -1;
        if (!isAMain && isBMain) return 1;
        return 0;
    });

    return (
        <div className="space-y-4">
            {/* Legend for Main Card */}
            <div className="px-4 pb-2">
                <p className="max-w-[100vw] leading-relaxed text-[10px] text-muted-foreground flex items-center gap-1.5 bg-muted/30 w-fit px-3 py-1 rounded-full border border-muted-foreground/10">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                    Gastos enviados pelo WhatsApp são registrados no cartão <span className="max-w-[100vw] leading-relaxed text-primary font-bold">Principal</span> por padrão.
                </p>
            </div>

            <div
                className="w-full max-w-full pb-6 pt-2 px-1"
                style={{
                    overflowX: 'auto',
                    WebkitOverflowScrolling: 'touch'
                }}
            >
                <div className="flex gap-4 snap-x snap-mandatory min-w-full w-max px-4 sm:px-0">
                    {sortedCards.map((card, index) => (
                        <CreditCardItem
                            key={card.id}
                            card={card}
                            index={index}
                            isMain={card.id === defaultCardId}
                            installments={installments}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

interface CreditCardItemProps {
    card: CreditCardType;
    index: number;
    isMain: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    installments: any[];
}

function CreditCardItem({ card, index, isMain, installments }: CreditCardItemProps) {
    const navigate = useNavigate();
    const { data: globalUsedLimit = 0 } = useCardUsedLimit(card.id);

    // Calculate invoice total for this card for the selected month
    const currentInvoice = installments
        .filter(inst => inst.purchase?.card_id === card.id)
        .reduce((sum, inst) => sum + Number(inst.amount), 0);

    const limit = card.credit_limit || 0;
    const usage = limit > 0 ? (currentInvoice / limit) * 100 : 0;
    const availableLimit = Math.max(0, limit - globalUsedLimit);

    // Detect bank theme for colors
    const bankTheme = detectBank(card.card_name, null);

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => navigate(`/cards/${card.id}`)}
            className="snap-center shrink-0 w-[280px] sm:w-[320px] h-[190px] rounded-3xl p-6 relative overflow-hidden bg-card shadow-sm group cursor-pointer transition-transform active:scale-[0.99] border border-border"
        >
            {/* Content Container */}
            <div className="relative z-10 flex flex-col h-full justify-between text-foreground">
                {/* Top row: Bank Logo & Wireless Icon */}
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-muted/50 border border-border">
                            <BankLogo
                                bankName={card.card_name}
                                className="w-8 h-8"
                                size="md"
                            />
                        </div>
                        <div>
                            <p className="max-w-[100vw] leading-relaxed text-sm leading-relaxed font-semibold tracking-tight flex items-center gap-1.5">
                                <span
                                    className="w-1.5 h-1.5 rounded-full shrink-0"
                                    style={{ backgroundColor: bankTheme.color }}
                                    aria-hidden
                                />
                                {card.card_name}
                            </p>
                            <p className="max-w-[100vw] leading-relaxed text-[9px] uppercase font-semibold tracking-[0.1em] text-muted-foreground">
                                {card.card_brand || "Crédito"}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                        {/* Wireless Icon */}
                        <div className="opacity-40 rotate-90">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 8a10 10 0 0 1 14 0" /><path d="M8.5 11.5a5 5 0 0 1 7 0" /><path d="M12 15a1 1 0 0 1 0 0" />
                            </svg>
                        </div>
                        {isMain && (
                            <div className="flex items-center gap-1 bg-muted rounded-full px-2 py-0.5 border border-border text-muted-foreground">
                                <PhoneIcon className="w-2.5 h-2.5" />
                                <span className="max-w-[100vw] leading-relaxed text-[7px] font-semibold uppercase tracking-widest">Principal</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Middle row: The metallic Chip */}
                <div className="mt-2 flex items-center justify-between">
                    <div className="w-10 h-8 rounded-md bg-muted relative overflow-hidden border border-border">
                        <div className="absolute inset-x-0 top-1/2 h-[1px] bg-foreground/10" />
                        <div className="absolute inset-y-0 left-1/3 w-[1px] bg-foreground/10" />
                        <div className="absolute inset-y-0 right-1/3 w-[1px] bg-foreground/10" />
                    </div>

                    {/* Last 4 digits */}
                    <div className="max-w-[100vw] leading-relaxed text-right text-muted-foreground">
                        <span className="max-w-[100vw] leading-relaxed text-[10px] font-mono tracking-[0.3em] mr-1">••••</span>
                        <span className="max-w-[100vw] leading-relaxed text-sm leading-relaxed font-mono font-semibold tracking-widest text-foreground">{card.last_four_digits || "0000"}</span>
                    </div>
                </div>

                {/* Bottom row: Balance & Usage Bar */}
                <div className="mt-auto pt-3">
                    <div className="flex justify-between items-end mb-2">
                        <div className="flex flex-col">
                            <p className="max-w-[100vw] leading-relaxed text-[8px] uppercase font-semibold tracking-widest text-muted-foreground mb-1">Fatura Atual</p>
                            <p className="max-w-[100vw] leading-relaxed text-2xl font-bold tracking-tight text-foreground">
                                {formatCurrency(currentInvoice)}
                            </p>
                        </div>
                        <div className="max-w-[100vw] leading-relaxed text-right pb-1">
                            <p className="max-w-[100vw] leading-relaxed text-[9px] font-semibold text-foreground mb-0.5">Vence {card.due_day}</p>
                            <p className="max-w-[100vw] leading-relaxed text-[8px] uppercase tracking-tighter font-semibold text-muted-foreground">
                                Disponível: {formatCurrency(availableLimit).split(',')[0]}
                            </p>
                        </div>
                    </div>

                    {/* Visual Usage Bar */}
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(usage, 100)}%` }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                            className={cn(
                                "h-full rounded-full",
                                usage > 90 ? "bg-destructive" : "bg-primary"
                            )}
                        />
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

